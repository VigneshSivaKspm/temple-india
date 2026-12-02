import React, { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import type {
  Astrologer,
  Destination,
  EnquiryRecord,
  EnquiryStatus,
  HomamPoojaService,
  Hotel,
  PilgrimageTour,
  PublishStatus,
  SiteSettings,
} from "../lib/types.ts";

interface AdminData {
  settings: SiteSettings;
  destinations: Destination[];
  tours: PilgrimageTour[];
  astrologers: Astrologer[];
  services: HomamPoojaService[];
  hotels: Hotel[];
  enquiries: EnquiryRecord[];
}

type AdminTab =
  | "enquiries"
  | "destinations"
  | "tours"
  | "astrologers"
  | "services"
  | "hotels"
  | "settings";

function splitCsv(val: string): string[] {
  return val
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function AdminPage() {
  const { refreshCatalog } = useCatalog();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [data, setData] = useState<AdminData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("enquiries");
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Selected entity editors
  const [editingDest, setEditingDest] = useState<Destination | null>(null);
  const [editingTour, setEditingTour] = useState<PilgrimageTour | null>(null);
  const [editingAstro, setEditingAstro] = useState<Astrologer | null>(null);
  const [editingService, setEditingService] = useState<HomamPoojaService | null>(
    null
  );
  const [editingHotel, setEditingHotel] = useState<Hotel | null>(null);
  const [settingsForm, setSettingsForm] = useState<SiteSettings | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const loadAdminData = useCallback(async () => {
    const sessionRes = await fetch("/api/admin/session", {
      credentials: "same-origin",
    });
    const session = (await sessionRes.json()) as { authenticated?: boolean };
    if (!session.authenticated) {
      setAuthenticated(false);
      setAuthChecked(true);
      return;
    }

    const res = await fetch("/api/admin/collections", {
      credentials: "same-origin",
    });
    if (res.status === 401) {
      setAuthenticated(false);
      setAuthChecked(true);
      return;
    }
    if (res.ok) {
      const payload = (await res.json()) as AdminData;
      setData(payload);
      setSettingsForm(payload.settings);
      setAuthenticated(true);
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const body = (await res.json()) as { error?: string };
        setAuthError(body.error || "Invalid credentials");
        return;
      }
      setPassword("");
      await loadAdminData();
    } catch {
      setAuthError("Unable to reach authentication server.");
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", {
      method: "POST",
      credentials: "same-origin",
    });
    setAuthenticated(false);
    setData(null);
  };

  const toggleStatus = async <T extends { slug: string; status: PublishStatus }>(
    collection: "destinations" | "tours" | "astrologers" | "services" | "hotels",
    item: T
  ) => {
    const nextStatus: PublishStatus =
      item.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/${collection}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify({ ...item, status: nextStatus }),
    });
    if (res.ok) {
      await loadAdminData();
      await refreshCatalog();
      notify(`Status updated to ${nextStatus}.`);
    }
  };

  const saveEntity = async (
    collection: "destinations" | "tours" | "astrologers" | "services" | "hotels",
    payload: unknown
  ) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/${collection}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        await loadAdminData();
        await refreshCatalog();
        notify("Changes saved to SQLite CMS.");
        return true;
      }
      const err = (await res.json()) as { error?: string };
      notify(err.error || "Failed to save.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const deleteEntity = async (
    collection: "tours" | "astrologers" | "services" | "hotels" | "enquiries",
    id: string
  ) => {
    const res = await fetch(`/api/admin/${collection}/${id}`, {
      method: "DELETE",
      credentials: "same-origin",
    });
    if (res.ok) {
      await loadAdminData();
      await refreshCatalog();
      notify("Record deleted.");
    }
  };

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-md px-4 py-20 text-center text-sm text-[#5A4B44]">
        Checking CMS session...
      </div>
    );
  }

  if (!authenticated || !data) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="surface-card rounded-2xl p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#701D2D] text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#241B18]">
                Temple India Content Studio
              </h1>
              <p className="text-xs text-[#5A4B44]">
                Protected CMS &amp; Enquiry Desk
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-[#241B18]"
              >
                Editorial Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter ADMIN_PASSWORD"
                className="mt-1.5 min-h-[44px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 text-sm"
              />
            </div>
            {authError ? (
              <p className="text-xs font-medium text-[#701D2D]">{authError}</p>
            ) : null}
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] w-full rounded-lg bg-[#701D2D] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#541421]"
            >
              {busy ? "Signing In..." : "Sign In to Studio"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; count?: number }[] = [
    { id: "enquiries", label: "Enquiries", count: data.enquiries.length },
    { id: "destinations", label: "Destinations", count: data.destinations.length },
    { id: "tours", label: "Tours", count: data.tours.length },
    { id: "astrologers", label: "Astrologers", count: data.astrologers.length },
    { id: "services", label: "Homam & Pooja", count: data.services.length },
    { id: "hotels", label: "Hotels", count: data.hotels.length },
    { id: "settings", label: "Site Settings" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DFD3BF] pb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A8793C]">
            Editable Collections &amp; Draft Governance
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold text-[#241B18] sm:text-4xl">
            Temple India Editorial CMS
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadAdminData()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#DFD3BF] bg-white px-3.5 text-xs font-medium text-[#241B18]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#701D2D] bg-white px-3.5 text-xs font-semibold text-[#701D2D]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {toast ? (
        <div
          role="status"
          className="mt-4 flex items-center gap-2 rounded-xl border border-[#A8793C] bg-white px-4 py-3 text-sm font-medium text-[#701D2D] shadow-sm"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`min-h-[40px] rounded-full border px-4 py-1.5 text-xs font-medium transition-colors ${
              activeTab === tab.id
                ? "border-[#701D2D] bg-[#701D2D] text-white"
                : "border-[#DFD3BF] bg-white text-[#241B18] hover:border-[#A8793C]"
            }`}
          >
            {tab.label}
            {tab.count !== undefined ? ` (${tab.count})` : ""}
          </button>
        ))}
      </div>

      {/* ENQUIRIES INBOX */}
      {activeTab === "enquiries" ? (
        <section className="mt-8 space-y-4">
          {data.enquiries.length === 0 ? (
            <div className="surface-card rounded-2xl p-8 text-center text-sm text-[#5A4B44]">
              No enquiries recorded yet. Submissions from the public website appear
              here immediately.
            </div>
          ) : (
            data.enquiries.map((enq) => (
              <div key={enq.id} className="surface-card rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#701D2D] px-2.5 py-0.5 text-xs font-semibold text-white">
                        {enq.referenceCode}
                      </span>
                      <span className="rounded-full border border-[#DFD3BF] bg-[#FBF7EF] px-2.5 py-0.5 text-xs font-medium text-[#241B18]">
                        {enq.enquiryType}
                      </span>
                      <span className="text-xs text-[#5A4B44]">
                        {new Date(enq.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-[#241B18]">
                      {enq.name} ·{" "}
                      <span className="text-[#701D2D]">{enq.phone}</span>
                      {enq.email ? (
                        <span className="font-normal text-[#5A4B44]">
                          {" "}
                          ({enq.email})
                        </span>
                      ) : null}
                    </h2>
                    {enq.targetLabel || enq.destinationSlug ? (
                      <p className="mt-1 text-xs font-medium text-[#A8793C]">
                        Context: {enq.targetLabel || enq.destinationSlug}
                      </p>
                    ) : null}
                    <p className="mt-2 whitespace-pre-wrap text-sm text-[#5A4B44]">
                      {enq.message}
                    </p>
                    {Object.keys(enq.details).length > 0 ? (
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-[#FBF7EF] p-2.5 text-xs text-[#5A4B44]">
                        {JSON.stringify(enq.details)}
                      </pre>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${enq.referenceCode}`}
                      value={enq.status}
                      onChange={async (e) => {
                        const status = e.target.value as EnquiryStatus;
                        await fetch(`/api/admin/enquiries/${enq.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          credentials: "same-origin",
                          body: JSON.stringify({ status }),
                        });
                        await loadAdminData();
                        notify(`Enquiry ${enq.referenceCode} marked ${status}.`);
                      }}
                      className="min-h-[38px] rounded-lg border border-[#DFD3BF] bg-white px-2.5 text-xs font-medium"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="archived">Archived</option>
                    </select>
                    <button
                      type="button"
                      aria-label={`Delete enquiry ${enq.referenceCode}`}
                      onClick={() => void deleteEntity("enquiries", enq.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DFD3BF] text-[#701D2D] hover:bg-[#FBF7EF]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      ) : null}

      {/* DESTINATIONS */}
      {activeTab === "destinations" ? (
        <section className="mt-8 space-y-6">
          {editingDest ? (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  Editing Destination: {editingDest.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingDest(null)}
                  className="text-xs font-semibold text-[#701D2D]"
                >
                  Close Editor
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Name
                  </label>
                  <input
                    value={editingDest.name}
                    onChange={(e) =>
                      setEditingDest({ ...editingDest, name: e.target.value })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Tamil Name (Noto Sans Tamil)
                  </label>
                  <input
                    value={editingDest.tamilName || ""}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        tamilName: e.target.value || null,
                      })
                    }
                    className="font-tamil mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Search Aliases (comma separated)
                  </label>
                  <input
                    value={editingDest.aliases.join(", ")}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        aliases: splitCsv(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Introduction
                  </label>
                  <textarea
                    rows={3}
                    value={editingDest.introSummary}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        introSummary: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Approved Image URL (optional)
                  </label>
                  <input
                    value={editingDest.approvedImageUrl || ""}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        approvedImageUrl: e.target.value || null,
                      })
                    }
                    placeholder="/images/..."
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    SEO Title
                  </label>
                  <input
                    value={editingDest.seoTitle}
                    onChange={(e) =>
                      setEditingDest({ ...editingDest, seoTitle: e.target.value })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    SEO Description
                  </label>
                  <input
                    value={editingDest.seoDescription}
                    onChange={(e) =>
                      setEditingDest({
                        ...editingDest,
                        seoDescription: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const ok = await saveEntity("destinations", editingDest);
                  if (ok) setEditingDest(null);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Destination</span>
              </button>
            </div>
          ) : null}

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.destinations.map((dest) => (
              <div
                key={dest.slug}
                className="surface-card flex items-center justify-between gap-3 rounded-xl p-4"
              >
                <div>
                  <div className="font-semibold text-[#241B18]">{dest.name}</div>
                  <div className="text-xs text-[#5A4B44]">
                    /best-hotels/{dest.slug} · {dest.aliases.length} aliases
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus("destinations", dest)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      dest.status === "published"
                        ? "bg-[#701D2D] text-white"
                        : "bg-[#EAE0CE] text-[#5A4B44]"
                    }`}
                  >
                    {dest.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingDest(dest)}
                    className="rounded-lg border border-[#DFD3BF] px-3 py-1 text-xs font-medium text-[#241B18]"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* TOURS */}
      {activeTab === "tours" ? (
        <section className="mt-8 space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingTour({
                  id: "",
                  slug: "",
                  title: "",
                  tamilTitle: null,
                  summary: "",
                  destinationSlugs: ["madurai"],
                  departureCities: ["Chennai"],
                  durationLabel: "3 Days / 2 Nights",
                  durationDays: 3,
                  transportType: "AC Coach",
                  availableDates: [],
                  recurringSchedule: null,
                  accommodationDetails: null,
                  mealDetails: null,
                  darshanTerms: null,
                  itinerary: [],
                  inclusions: [],
                  exclusions: [],
                  startingPriceInr: null,
                  pricingTerms: null,
                  cancellationTerms: null,
                  galleryImages: [],
                  featuredOnHome: false,
                  status: "draft",
                  seoTitle: "",
                  seoDescription: "",
                  updatedAt: "",
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#701D2D] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Tour Draft</span>
            </button>
          </div>

          {editingTour ? (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {editingTour.id ? `Edit Tour: ${editingTour.title}` : "New Tour"}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingTour(null)}
                  className="text-xs font-semibold text-[#701D2D]"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Title
                  </label>
                  <input
                    value={editingTour.title}
                    onChange={(e) =>
                      setEditingTour({ ...editingTour, title: e.target.value })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Slug
                  </label>
                  <input
                    value={editingTour.slug}
                    onChange={(e) =>
                      setEditingTour({ ...editingTour, slug: e.target.value })
                    }
                    placeholder="auto-generated if blank"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Duration Label
                  </label>
                  <input
                    value={editingTour.durationLabel}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        durationLabel: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Transport Type
                  </label>
                  <input
                    value={editingTour.transportType}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        transportType: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Departure Cities (comma separated)
                  </label>
                  <input
                    value={editingTour.departureCities.join(", ")}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        departureCities: splitCsv(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Starting Price INR (leave blank if pending)
                  </label>
                  <input
                    type="number"
                    value={editingTour.startingPriceInr ?? ""}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        startingPriceInr: e.target.value
                          ? Number(e.target.value)
                          : null,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Summary
                  </label>
                  <textarea
                    rows={3}
                    value={editingTour.summary}
                    onChange={(e) =>
                      setEditingTour({ ...editingTour, summary: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Status
                  </label>
                  <select
                    value={editingTour.status}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        status: e.target.value as PublishStatus,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  >
                    <option value="draft">Draft (Hidden publicly)</option>
                    <option value="published">Published (Live)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Recurring Schedule Note
                  </label>
                  <input
                    value={editingTour.recurringSchedule || ""}
                    onChange={(e) =>
                      setEditingTour({
                        ...editingTour,
                        recurringSchedule: e.target.value || null,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  const ok = await saveEntity("tours", editingTour);
                  if (ok) setEditingTour(null);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Tour</span>
              </button>
            </div>
          ) : null}

          <div className="space-y-3">
            {data.tours.map((tour) => (
              <div
                key={tour.id}
                className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
              >
                <div>
                  <div className="font-semibold text-[#241B18]">{tour.title}</div>
                  <div className="text-xs text-[#5A4B44]">
                    /pilgrimage-tours/{tour.slug} · {tour.durationLabel}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus("tours", tour)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      tour.status === "published"
                        ? "bg-[#701D2D] text-white"
                        : "bg-[#EAE0CE] text-[#5A4B44]"
                    }`}
                  >
                    {tour.status === "published" ? (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{tour.status}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTour(tour)}
                    className="rounded-lg border border-[#DFD3BF] px-3 py-1.5 text-xs font-medium"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${tour.title}`}
                    onClick={() => void deleteEntity("tours", tour.id)}
                    className="rounded-lg border border-[#DFD3BF] p-1.5 text-[#701D2D]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* ASTROLOGERS */}
      {activeTab === "astrologers" ? (
        <section className="mt-8 space-y-6">
          {editingAstro ? (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  Edit Astrologer: {editingAstro.displayName}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingAstro(null)}
                  className="text-xs font-semibold text-[#701D2D]"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Display Name
                  </label>
                  <input
                    value={editingAstro.displayName}
                    onChange={(e) =>
                      setEditingAstro({
                        ...editingAstro,
                        displayName: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Languages (comma separated)
                  </label>
                  <input
                    value={editingAstro.languages.join(", ")}
                    onChange={(e) =>
                      setEditingAstro({
                        ...editingAstro,
                        languages: splitCsv(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Specialisations (comma separated)
                  </label>
                  <input
                    value={editingAstro.specialisations.join(", ")}
                    onChange={(e) =>
                      setEditingAstro({
                        ...editingAstro,
                        specialisations: splitCsv(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Approved Fee INR (optional)
                  </label>
                  <input
                    type="number"
                    value={editingAstro.feeInr ?? ""}
                    onChange={(e) =>
                      setEditingAstro({
                        ...editingAstro,
                        feeInr: e.target.value ? Number(e.target.value) : null,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Biography
                  </label>
                  <textarea
                    rows={3}
                    value={editingAstro.biography}
                    onChange={(e) =>
                      setEditingAstro({
                        ...editingAstro,
                        biography: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await saveEntity("astrologers", editingAstro);
                  if (ok) setEditingAstro(null);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Astrologer</span>
              </button>
            </div>
          ) : null}

          <div className="space-y-3">
            {data.astrologers.map((astro) => (
              <div
                key={astro.id}
                className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
              >
                <div>
                  <div className="font-semibold text-[#241B18]">
                    {astro.displayName}
                  </div>
                  <div className="text-xs text-[#5A4B44]">
                    /astrologers/{astro.slug} · {astro.languages.join(", ")}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus("astrologers", astro)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      astro.status === "published"
                        ? "bg-[#701D2D] text-white"
                        : "bg-[#EAE0CE] text-[#5A4B44]"
                    }`}
                  >
                    {astro.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingAstro(astro)}
                    className="rounded-lg border border-[#DFD3BF] px-3 py-1.5 text-xs font-medium"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* HOMAM & POOJA SERVICES */}
      {activeTab === "services" ? (
        <section className="mt-8 space-y-6">
          {editingService ? (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  Edit Service: {editingService.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="text-xs font-semibold text-[#701D2D]"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Title
                  </label>
                  <input
                    value={editingService.title}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        title: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Locations (comma separated)
                  </label>
                  <input
                    value={editingService.availableLocations.join(", ")}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        availableLocations: splitCsv(e.target.value),
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Overview
                  </label>
                  <textarea
                    rows={3}
                    value={editingService.overview}
                    onChange={(e) =>
                      setEditingService({
                        ...editingService,
                        overview: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await saveEntity("services", editingService);
                  if (ok) setEditingService(null);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Service</span>
              </button>
            </div>
          ) : null}

          <div className="space-y-3">
            {data.services.map((svc) => (
              <div
                key={svc.id}
                className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
              >
                <div>
                  <div className="font-semibold text-[#241B18]">{svc.title}</div>
                  <div className="text-xs text-[#5A4B44]">
                    /homam-pooja-services/{svc.slug} · {svc.serviceType}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus("services", svc)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      svc.status === "published"
                        ? "bg-[#701D2D] text-white"
                        : "bg-[#EAE0CE] text-[#5A4B44]"
                    }`}
                  >
                    {svc.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingService(svc)}
                    className="rounded-lg border border-[#DFD3BF] px-3 py-1.5 text-xs font-medium"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* HOTELS */}
      {activeTab === "hotels" ? (
        <section className="mt-8 space-y-6">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() =>
                setEditingHotel({
                  id: "",
                  slug: "",
                  destinationSlug: data.destinations[0]?.slug || "tirupati",
                  name: "",
                  cityOrArea: null,
                  propertyType: "Family Hotel",
                  overview: "",
                  roomTypes: [],
                  amenities: [],
                  checkInTime: null,
                  checkOutTime: null,
                  distanceToTemple: null,
                  verifiedTempleName: null,
                  mapUrl: null,
                  startingPriceInr: null,
                  pricingTerms: "Request current rates and availability.",
                  approvedRating: null,
                  approvedImages: [],
                  status: "draft",
                  seoTitle: "",
                  seoDescription: "",
                  updatedAt: "",
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#701D2D] px-4 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>New Hotel Draft</span>
            </button>
          </div>

          {editingHotel ? (
            <div className="surface-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold">
                  {editingHotel.id ? `Edit Hotel: ${editingHotel.name}` : "New Hotel"}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingHotel(null)}
                  className="text-xs font-semibold text-[#701D2D]"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Hotel Name
                  </label>
                  <input
                    value={editingHotel.name}
                    onChange={(e) =>
                      setEditingHotel({ ...editingHotel, name: e.target.value })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Linked Destination
                  </label>
                  <select
                    value={editingHotel.destinationSlug}
                    onChange={(e) =>
                      setEditingHotel({
                        ...editingHotel,
                        destinationSlug: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  >
                    {data.destinations.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    City / Pilgrimage Area (for regional grouping)
                  </label>
                  <input
                    value={editingHotel.cityOrArea || ""}
                    onChange={(e) =>
                      setEditingHotel({
                        ...editingHotel,
                        cityOrArea: e.target.value || null,
                      })
                    }
                    placeholder="e.g. Dwarka, Puri, Kathmandu"
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Property Type
                  </label>
                  <input
                    value={editingHotel.propertyType}
                    onChange={(e) =>
                      setEditingHotel({
                        ...editingHotel,
                        propertyType: e.target.value,
                      })
                    }
                    className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-[#5A4B44]">
                    Overview
                  </label>
                  <textarea
                    rows={3}
                    value={editingHotel.overview}
                    onChange={(e) =>
                      setEditingHotel({ ...editingHotel, overview: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const ok = await saveEntity("hotels", editingHotel);
                  if (ok) setEditingHotel(null);
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-5 text-xs font-semibold text-white"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>Save Hotel</span>
              </button>
            </div>
          ) : null}

          <div className="space-y-3">
            {data.hotels.map((hotel) => (
              <div
                key={hotel.id}
                className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-xl p-4"
              >
                <div>
                  <div className="font-semibold text-[#241B18]">{hotel.name}</div>
                  <div className="text-xs text-[#5A4B44]">
                    /best-hotels/{hotel.destinationSlug}/{hotel.slug}
                    {hotel.cityOrArea ? ` · Area: ${hotel.cityOrArea}` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleStatus("hotels", hotel)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      hotel.status === "published"
                        ? "bg-[#701D2D] text-white"
                        : "bg-[#EAE0CE] text-[#5A4B44]"
                    }`}
                  >
                    {hotel.status}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingHotel(hotel)}
                    className="rounded-lg border border-[#DFD3BF] px-3 py-1.5 text-xs font-medium"
                  >
                    Edit
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {/* SITE SETTINGS */}
      {activeTab === "settings" && settingsForm ? (
        <section className="mt-8 surface-card rounded-2xl p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#241B18]">
            Site Settings, Contact Details &amp; Approved Legal Copy
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#5A4B44]">
                Primary Phone
              </label>
              <input
                value={settingsForm.primaryPhone}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, primaryPhone: e.target.value })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A4B44]">
                Contact Email (shown only when supplied)
              </label>
              <input
                value={settingsForm.contactEmail || ""}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    contactEmail: e.target.value || null,
                  })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A4B44]">
                Office Address (shown only when supplied)
              </label>
              <input
                value={settingsForm.officeAddress || ""}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    officeAddress: e.target.value || null,
                  })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5A4B44]">
                Office Hours (shown only when supplied)
              </label>
              <input
                value={settingsForm.officeHours || ""}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    officeHours: e.target.value || null,
                  })
                }
                className="mt-1 min-h-[42px] w-full rounded-lg border border-[#DFD3BF] px-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2 flex items-center gap-3">
              <input
                id="whatsapp-enabled"
                type="checkbox"
                checked={settingsForm.whatsappEnabled}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    whatsappEnabled: e.target.checked,
                  })
                }
                className="h-4 w-4 accent-[#701D2D]"
              />
              <label htmlFor="whatsapp-enabled" className="text-sm text-[#241B18]">
                Enable WhatsApp link (turn on only after confirming business WhatsApp number)
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5A4B44]">
                Approved Privacy Policy Copy (adds footer link + /privacy-policy route)
              </label>
              <textarea
                rows={3}
                value={settingsForm.privacyPolicyCopy || ""}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    privacyPolicyCopy: e.target.value || null,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5A4B44]">
                Approved Terms Copy (adds footer link + /terms route)
              </label>
              <textarea
                rows={3}
                value={settingsForm.termsCopy || ""}
                onChange={(e) =>
                  setSettingsForm({
                    ...settingsForm,
                    termsCopy: e.target.value || null,
                  })
                }
                className="mt-1 w-full rounded-lg border border-[#DFD3BF] p-3 text-sm"
              />
            </div>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                const res = await fetch("/api/admin/settings", {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  credentials: "same-origin",
                  body: JSON.stringify(settingsForm),
                });
                if (res.ok) {
                  await loadAdminData();
                  await refreshCatalog();
                  notify("Site settings saved.");
                }
              } finally {
                setBusy(false);
              }
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#701D2D] px-6 text-sm font-semibold text-white"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Save Site Settings</span>
          </button>
        </section>
      ) : null}
    </div>
  );
}
