import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import express from "express";
import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import { getEnv } from "./src/lib/env.ts";
import { getDb } from "./src/lib/db/index.ts";
import {
  createEnquiry,
  deleteRecordById,
  findRecentDuplicateEnquiry,
  getAllAdminCollections,
  getPublicCatalog,
  updateEnquiryStatus,
  updateSiteSettings,
  upsertAstrologer,
  upsertDestination,
  upsertHotel,
  upsertService,
  upsertTour,
} from "./src/lib/cms/queries.ts";
import {
  ADMIN_COOKIE_NAME,
  createSessionToken,
  isRequestAdmin,
  verifyAdminPassword,
} from "./src/lib/auth.ts";
import {
  generateRobotsTxt,
  generateSitemapXml,
  renderHeadTags,
  resolveRouteSeo,
} from "./src/lib/seo.ts";

const isProd = process.argv.includes("--prod") || process.env.NODE_ENV === "production";
const env = getEnv();

// Ensure SQLite schema & 27 destinations are seeded at startup
getDb();

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "1mb" }));

// Sliding-window IP rate limiter for enquiries & auth
const rateBuckets = new Map<string, number[]>();
function checkRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateBuckets.get(key) || [];
  const valid = prev.filter((ts) => now - ts < windowMs);
  if (valid.length >= maxRequests) {
    rateBuckets.set(key, valid);
    return false;
  }
  valid.push(now);
  rateBuckets.set(key, valid);
  return true;
}

function getClientIp(req: Request): string {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.trim()) {
    return fwd.split(",")[0].trim();
  }
  return req.socket.remoteAddress || "unknown";
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isRequestAdmin(req)) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }
  next();
}

const enquirySchema = z.object({
  enquiryType: z.enum([
    "general",
    "pilgrimage-tour",
    "astrology",
    "homam-pooja",
    "hotel-stay",
  ]),
  name: z.string().trim().min(2, "Please provide your full name.").max(120),
  phone: z
    .string()
    .trim()
    .refine(
      (v) => {
        const digits = v.replace(/[^\d]/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Please provide a valid phone number with at least 10 digits." }
    ),
  email: z
    .string()
    .trim()
    .email("Invalid email format.")
    .nullable()
    .optional(),
  targetSlug: z.string().trim().max(160).nullable().optional(),
  targetLabel: z.string().trim().max(240).nullable().optional(),
  destinationSlug: z.string().trim().max(120).nullable().optional(),
  details: z
    .record(z.string(), z.union([z.string(), z.number(), z.boolean(), z.undefined()]))
    .optional()
    .default({}),
  message: z
    .string()
    .trim()
    .min(5, "Please share a short message about your requirements.")
    .max(3000),
  companyFax: z.string().max(100).optional(),
  renderedAt: z.number().optional(),
});

// Public API
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, site: env.siteUrl });
});

app.get("/api/public/catalog", (_req, res) => {
  res.json(getPublicCatalog());
});

app.post("/api/enquiries", async (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`enquiry:${ip}`, 15, 10 * 60 * 1000)) {
    res.status(429).json({
      ok: false,
      error: "Too many submissions in a short period. Please wait a few minutes or call +91 96550 30405.",
    });
    return;
  }

  const parsed = enquirySchema.safeParse(req.body);
  if (!parsed.success) {
    const firstMsg = parsed.error.issues[0]?.message || "Invalid form fields.";
    res.status(400).json({ ok: false, error: firstMsg });
    return;
  }

  const body = parsed.data;
  // Honeypot trap
  if (body.companyFax && body.companyFax.trim().length > 0) {
    res.status(400).json({ ok: false, error: "Submission rejected." });
    return;
  }
  // Sub-350ms bot timing trap
  if (typeof body.renderedAt === "number" && Date.now() - body.renderedAt < 350) {
    res.status(400).json({
      ok: false,
      error: "Please take a moment to review your details before submitting.",
    });
    return;
  }

  try {
    const normalizedPhone = body.phone.replace(/[^\d+]/g, "");
    const dedupHash = crypto
      .createHash("sha256")
      .update(
        JSON.stringify({
          enquiryType: body.enquiryType,
          phone: normalizedPhone,
          targetSlug: body.targetSlug ?? "",
          destinationSlug: body.destinationSlug ?? "",
          message: body.message.trim().toLowerCase(),
        })
      )
      .digest("hex");

    const existingDup = findRecentDuplicateEnquiry(dedupHash);
    if (existingDup) {
      res.status(409).json({
        ok: false,
        existingReferenceCode: existingDup.referenceCode,
        error: `A matching enquiry (${existingDup.referenceCode}) was already submitted recently.`,
      });
      return;
    }

    let deliveryStatus: "stored_pending_notification" | "forwarded_webhook" =
      "stored_pending_notification";
    if (env.enquiryWebhookUrl) {
      try {
        const hookRes = await fetch(env.enquiryWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(4000),
        });
        if (hookRes.ok) {
          deliveryStatus = "forwarded_webhook";
        }
      } catch {
        deliveryStatus = "stored_pending_notification";
      }
    }

    const record = createEnquiry({
      enquiryType: body.enquiryType,
      name: body.name,
      phone: body.phone,
      email: body.email ?? null,
      targetSlug: body.targetSlug ?? null,
      targetLabel: body.targetLabel ?? null,
      destinationSlug: body.destinationSlug ?? null,
      details: body.details,
      message: body.message,
      dedupHash,
      deliveryStatus,
    });

    res.status(201).json({
      ok: true,
      referenceCode: record.referenceCode,
      deliveryStatus: record.deliveryStatus,
    });
  } catch (err) {
    console.error("Failed to store enquiry:", err);
    res.status(500).json({
      ok: false,
      error: "Server error saving your enquiry. Please call +91 96550 30405.",
    });
  }
});

// Admin Auth & CMS API
app.post("/api/admin/login", (req, res) => {
  const ip = getClientIp(req);
  if (!checkRateLimit(`login:${ip}`, 10, 15 * 60 * 1000)) {
    res.status(429).json({ ok: false, error: "Too many login attempts. Wait 15 minutes." });
    return;
  }
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  if (!verifyAdminPassword(password)) {
    res.status(401).json({ ok: false, error: "Incorrect Studio password." });
    return;
  }

  const token = createSessionToken();
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd && req.protocol === "https",
    maxAge: 1000 * 60 * 60 * 12,
    path: "/",
  });
  res.json({ ok: true });
});

app.post("/api/admin/logout", (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: "/" });
  res.json({ ok: true });
});

app.get("/api/admin/session", (req, res) => {
  res.json({ authenticated: isRequestAdmin(req) });
});

app.get("/api/admin/collections", requireAdmin, (_req, res) => {
  res.json(getAllAdminCollections());
});

app.post("/api/admin/destinations", requireAdmin, (req, res) => {
  try {
    const saved = upsertDestination(req.body);
    res.json({ ok: true, item: saved });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

app.post("/api/admin/tours", requireAdmin, (req, res) => {
  try {
    const saved = upsertTour(req.body);
    res.json({ ok: true, item: saved });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

app.delete("/api/admin/tours/:id", requireAdmin, (req, res) => {
  const deleted = deleteRecordById("pilgrimage_tours", String(req.params.id));
  res.json({ ok: deleted });
});

app.post("/api/admin/astrologers", requireAdmin, (req, res) => {
  try {
    const saved = upsertAstrologer(req.body);
    res.json({ ok: true, item: saved });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

app.delete("/api/admin/astrologers/:id", requireAdmin, (req, res) => {
  const deleted = deleteRecordById("astrologers", String(req.params.id));
  res.json({ ok: deleted });
});

app.post("/api/admin/services", requireAdmin, (req, res) => {
  try {
    const saved = upsertService(req.body);
    res.json({ ok: true, item: saved });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

app.delete("/api/admin/services/:id", requireAdmin, (req, res) => {
  const deleted = deleteRecordById("homam_pooja_services", String(req.params.id));
  res.json({ ok: deleted });
});

app.post("/api/admin/hotels", requireAdmin, (req, res) => {
  try {
    const saved = upsertHotel(req.body);
    res.json({ ok: true, item: saved });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

app.delete("/api/admin/hotels/:id", requireAdmin, (req, res) => {
  const deleted = deleteRecordById("hotels", String(req.params.id));
  res.json({ ok: deleted });
});

app.patch("/api/admin/enquiries/:id", requireAdmin, (req, res) => {
  const statusSchema = z.enum(["new", "contacted", "confirmed", "archived"]);
  const parsed = statusSchema.safeParse(req.body?.status);
  if (!parsed.success) {
    res.status(400).json({ ok: false, error: "Invalid enquiry status." });
    return;
  }
  const updated = updateEnquiryStatus(String(req.params.id), parsed.data);
  if (!updated) {
    res.status(404).json({ ok: false, error: "Enquiry not found." });
    return;
  }
  res.json({ ok: true, item: updated });
});

app.delete("/api/admin/enquiries/:id", requireAdmin, (req, res) => {
  const deleted = deleteRecordById("enquiries", String(req.params.id));
  res.json({ ok: deleted });
});

app.put("/api/admin/settings", requireAdmin, (req, res) => {
  try {
    const updated = updateSiteSettings(req.body);
    res.json({ ok: true, item: updated });
  } catch (err) {
    res.status(400).json({ ok: false, error: (err as Error).message });
  }
});

// Dynamic SEO sitemap.xml and robots.txt
app.get("/sitemap.xml", (_req, res) => {
  const catalog = getPublicCatalog();
  const xml = generateSitemapXml(catalog, env.siteUrl);
  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.send(xml);
});

app.get("/robots.txt", (_req, res) => {
  const txt = generateRobotsTxt(env.siteUrl);
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.send(txt);
});

async function startServer() {
  const rootDir = process.cwd();

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "custom",
    });

    app.use(vite.middlewares);

    app.use(async (req, res, next) => {
      if (req.method !== "GET") {
        next();
        return;
      }

      try {
        const url = req.originalUrl;
        const catalog = getPublicCatalog();
        const seo = resolveRouteSeo(req.path, catalog, env.siteUrl);

        let template = fs.readFileSync(path.resolve(rootDir, "index.html"), "utf8");
        template = await vite.transformIndexHtml(url, template);

        const ssrModule = (await vite.ssrLoadModule("/src/entry-server.tsx")) as {
          render: (u: string, data: typeof catalog) => string;
        };
        const appHtml = ssrModule.render(url, catalog);

        const headTags = renderHeadTags(seo, env.siteUrl);
        const serializedData = `<script>window.__INITIAL_DATA__=${JSON.stringify(
          catalog
        ).replace(/</g, "\\u003c")}</script>`;

        const html = template
          .replace("<!--app-head-->", headTags)
          .replace("<!--app-html-->", appHtml)
          .replace("<!--app-data-->", serializedData);

        res
          .status(seo.statusCode)
          .setHeader("Content-Type", "text/html; charset=utf-8")
          .end(html);
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const clientDist = path.resolve(rootDir, "dist/client");
    const templateHtml = fs.readFileSync(
      path.resolve(clientDist, "index.html"),
      "utf8"
    );
    const serverEntryPath = path.resolve(rootDir, "dist/server/entry-server.js");
    const ssrModule = (await import(`file://${serverEntryPath.replace(/\\/g, "/")}`)) as {
      render: (u: string, data: ReturnType<typeof getPublicCatalog>) => string;
    };

    app.use(
      express.static(clientDist, {
        index: false,
        maxAge: "7d",
      })
    );

    app.use((req, res, next) => {
      if (req.method !== "GET") {
        next();
        return;
      }

      const url = req.originalUrl;
      const catalog = getPublicCatalog();
      const seo = resolveRouteSeo(req.path, catalog, env.siteUrl);
      const appHtml = ssrModule.render(url, catalog);
      const headTags = renderHeadTags(seo, env.siteUrl);
      const serializedData = `<script>window.__INITIAL_DATA__=${JSON.stringify(
        catalog
      ).replace(/</g, "\\u003c")}</script>`;

      const html = templateHtml
        .replace("<!--app-head-->", headTags)
        .replace("<!--app-html-->", appHtml)
        .replace("<!--app-data-->", serializedData);

      res
        .status(seo.statusCode)
        .setHeader("Content-Type", "text/html; charset=utf-8")
        .end(html);
    });
  }

  app.listen(env.port, () => {
    console.log(
      `Temple India (${isProd ? "production" : "dev"}) running at http://localhost:${env.port}`
    );
  });
}

void startServer();
