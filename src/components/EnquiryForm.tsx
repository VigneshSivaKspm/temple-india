import React, { useEffect, useId, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import type { EnquiryType } from "../lib/types.ts";
import { formatTelHref } from "./Layout.tsx";

export interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryType;
  lockEnquiryType?: boolean;
  prefilledTargetSlug?: string | null;
  prefilledTargetLabel?: string | null;
  prefilledDestinationSlug?: string | null;
  title?: string;
  heading?: string;
  subtitle?: string;
  subheading?: string;
  ctaLabel?: string;
  compact?: boolean;
  birthDetailsRequired?: boolean;
  birthDetailsPurpose?: string | null;
  availableConsultationModes?: string[];
  defaultConsultationModes?: string[];
  availableLocations?: string[];
  defaultServiceLocations?: string[];
  availableDeliveryModes?: string[];
}

const ENQUIRY_TYPE_LABELS: Record<EnquiryType, string> = {
  general: "General Pilgrimage Planning",
  "pilgrimage-tour": "Pilgrimage Tour Enquiry",
  "hotel-stay": "Temple Stay / Hotel Request",
  astrology: "Astrologer Consultation",
  "homam-pooja": "Homam & Pooja Availability",
};

export function EnquiryForm({
  defaultEnquiryType = "general",
  lockEnquiryType = false,
  prefilledTargetSlug = "",
  prefilledTargetLabel = "",
  prefilledDestinationSlug = "",
  title,
  heading,
  subtitle,
  subheading,
  ctaLabel = "Review Enquiry",
  compact = false,
  birthDetailsRequired = false,
  birthDetailsPurpose,
  availableConsultationModes,
  defaultConsultationModes,
  availableLocations,
  defaultServiceLocations,
  availableDeliveryModes,
}: EnquiryFormProps) {
  const resolvedTitle = heading ?? title ?? "Send an Enquiry";
  const resolvedSubtitle =
    subheading ??
    subtitle ??
    "Share your travel dates and requirements. Our team will review availability and confirm directly with you.";
  const resolvedModes = defaultConsultationModes ?? availableConsultationModes;
  const resolvedLocations = defaultServiceLocations ?? availableLocations;
  const { catalog } = useCatalog();
  const formId = useId();
  const [renderedAt] = useState(() => Date.now());

  const [step, setStep] = useState<"edit" | "review" | "submitted">("edit");
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(defaultEnquiryType);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [destinationSlug, setDestinationSlug] = useState(prefilledDestinationSlug ?? "");
  const [targetSlug, setTargetSlug] = useState(prefilledTargetSlug ?? "");
  const [targetLabel, setTargetLabel] = useState(prefilledTargetLabel ?? "");

  // Context-specific fields
  const [departureCity, setDepartureCity] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [checkInDate, setCheckInDate] = useState("");
  const [checkOutDate, setCheckOutDate] = useState("");
  const [guestCount, setGuestCount] = useState("2");
  const [roomCount, setRoomCount] = useState("1");
  const [seniorTravellers, setSeniorTravellers] = useState(false);

  const [consultationMode, setConsultationMode] = useState(
    resolvedModes?.[0] || "Online Video"
  );
  const [consultationTopic, setConsultationTopic] = useState("General Guidance");
  const [includeBirthDetails, setIncludeBirthDetails] = useState(
    Boolean(birthDetailsRequired)
  );
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");

  const [ritualVenue, setRitualVenue] = useState(
    availableDeliveryModes?.[0] || "At Temple"
  );
  const [ritualCity, setRitualCity] = useState(resolvedLocations?.[0] || "");
  const [participantCount, setParticipantCount] = useState("2");

  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");

  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedReference, setSubmittedReference] = useState<string | null>(null);

  // Sync incoming prefill props when route changes
  useEffect(() => {
    setEnquiryType(defaultEnquiryType);
    setTargetSlug(prefilledTargetSlug ?? "");
    setTargetLabel(prefilledTargetLabel ?? "");
    setDestinationSlug(prefilledDestinationSlug ?? "");
  }, [
    defaultEnquiryType,
    prefilledTargetSlug,
    prefilledTargetLabel,
    prefilledDestinationSlug,
  ]);

  const selectedDestinationName = useMemo(() => {
    if (!destinationSlug) return "";
    return (
      catalog.destinations.find((d) => d.slug === destinationSlug)?.name ||
      destinationSlug
    );
  }, [catalog.destinations, destinationSlug]);

  const buildDetailsPayload = (): Record<string, string | number | boolean | undefined> => {
    if (enquiryType === "pilgrimage-tour") {
      return {
        departureCity: departureCity || undefined,
        preferredDate: preferredDate || undefined,
        travellers: guestCount || undefined,
        seniorAssistanceNeeded: seniorTravellers || undefined,
      };
    }
    if (enquiryType === "hotel-stay") {
      return {
        destination: selectedDestinationName || undefined,
        checkInDate: checkInDate || undefined,
        checkOutDate: checkOutDate || undefined,
        guests: guestCount || undefined,
        rooms: roomCount || undefined,
        seniorAssistanceNeeded: seniorTravellers || undefined,
      };
    }
    if (enquiryType === "astrology") {
      return {
        consultationMode,
        preferredDate: preferredDate || undefined,
        consultationTopic,
        ...(includeBirthDetails
          ? {
              birthDate: birthDate || undefined,
              birthTime: birthTime || undefined,
              birthPlace: birthPlace || undefined,
            }
          : {}),
      };
    }
    if (enquiryType === "homam-pooja") {
      return {
        deliveryMode: ritualVenue,
        cityOrTemple: ritualCity || undefined,
        preferredDate: preferredDate || undefined,
        participants: participantCount || undefined,
      };
    }
    return {
      destination: selectedDestinationName || undefined,
      preferredDate: preferredDate || undefined,
      travellers: guestCount || undefined,
    };
  };

  const validateClient = (): string | null => {
    if (name.trim().length < 2) {
      return "Please enter your full name (at least 2 characters).";
    }
    const digits = phone.replace(/[^\d]/g, "");
    if (digits.length < 8 || digits.length > 15) {
      return "Please enter a valid contact phone number (including area or country code).";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Please enter a valid email address or leave it blank.";
    }
    if (enquiryType === "hotel-stay" && !destinationSlug) {
      return "Please choose the sacred destination for your stay request.";
    }
    if (message.trim().length < 5) {
      return "Please share a brief note about your pilgrimage dates, family requirements, or questions.";
    }
    return null;
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const err = validateClient();
    if (err) {
      setFieldError(err);
      return;
    }
    setFieldError(null);
    setStep("review");
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiryType,
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || null,
          targetSlug: targetSlug || null,
          targetLabel: targetLabel || null,
          destinationSlug: destinationSlug || null,
          details: buildDetailsPayload(),
          message: message.trim(),
          companyFax: honeypot,
          renderedAt,
        }),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        referenceCode?: string;
        existingReferenceCode?: string;
        error?: string;
      };

      if (response.status === 409) {
        setSubmitError(
          `A matching enquiry was already received recently (Reference: ${
            data.existingReferenceCode || "recorded"
          }). You may edit your message or call ${catalog.settings.primaryPhone}.`
        );
        return;
      }

      if (!response.ok || !data.ok || !data.referenceCode) {
        setSubmitError(
          data.error ||
            `We could not record your enquiry right now. Your inputs have been preserved — please retry or call ${catalog.settings.primaryPhone}.`
        );
        return;
      }

      setSubmittedReference(data.referenceCode);
      setStep("submitted");
    } catch {
      setSubmitError(
        `Network error while sending your enquiry. Your details are still here — please check your connection and try again, or call ${catalog.settings.primaryPhone}.`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForAnother = () => {
    setStep("edit");
    setSubmittedReference(null);
    setSubmitError(null);
    setFieldError(null);
    setMessage("");
  };

  if (step === "submitted" && submittedReference) {
    return (
      <div
        className="surface-card rounded-2xl p-6 sm:p-8"
        role="status"
        aria-live="polite"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-6 w-6 shrink-0 text-[#2E6B42]"
            aria-hidden="true"
          />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#A8793C]">
              Enquiry Recorded
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#241B18]">
              Thank you, {name}. Your request has been received.
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#5A4B44]">
              Reference Code:{" "}
              <strong className="font-semibold text-[#701D2D]">
                {submittedReference}
              </strong>
              . Arrangements, room tariffs, or ritual dates are confirmed only after
              the Temple India team reviews availability and contacts you directly.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] p-4">
          <a
            href={formatTelHref(catalog.settings.primaryPhone)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white hover:bg-[#541421]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>Call {catalog.settings.primaryPhone}</span>
          </a>
          <button
            type="button"
            onClick={resetForAnother}
            className="inline-flex min-h-[42px] items-center rounded-lg border border-[#DFD3BF] bg-white px-4 py-2 text-sm font-medium text-[#241B18] hover:border-[#A8793C]"
          >
            Submit another enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="surface-card rounded-2xl p-6 sm:p-8">
      <div className="mb-6 border-b border-[#DFD3BF] pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#A8793C]">
          Temple India Desk
        </p>
        <h3 className="mt-1 font-display text-2xl font-semibold text-[#241B18] sm:text-3xl">
          {resolvedTitle}
        </h3>
        <p className="mt-1.5 text-sm text-[#5A4B44]">{resolvedSubtitle}</p>
      </div>

      {/* Selected prefill badge */}
      {targetLabel || selectedDestinationName ? (
        <div className="mb-5 rounded-xl border border-[#A8793C]/35 bg-[#FBF7EF] px-4 py-3 text-sm">
          <span className="font-medium text-[#5A4B44]">Selected context: </span>
          <strong className="font-semibold text-[#701D2D]">
            {targetLabel || selectedDestinationName}
          </strong>
          {targetLabel && selectedDestinationName && targetLabel !== selectedDestinationName ? (
            <span className="text-[#5A4B44]"> · {selectedDestinationName}</span>
          ) : null}
        </div>
      ) : null}

      {step === "review" ? (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] p-5">
            <h4 className="font-display text-xl font-semibold text-[#241B18]">
              Please review your enquiry details
            </h4>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                  Enquiry Type
                </dt>
                <dd className="mt-0.5 font-medium text-[#241B18]">
                  {ENQUIRY_TYPE_LABELS[enquiryType]}
                </dd>
              </div>
              {targetLabel || selectedDestinationName ? (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                    Selected Destination / Listing
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#701D2D]">
                    {targetLabel || selectedDestinationName}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                  Full Name
                </dt>
                <dd className="mt-0.5 font-medium text-[#241B18]">{name}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                  Phone Number
                </dt>
                <dd className="mt-0.5 font-medium text-[#241B18]">{phone}</dd>
              </div>
              {email.trim() ? (
                <div>
                  <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                    Email
                  </dt>
                  <dd className="mt-0.5 font-medium text-[#241B18]">{email}</dd>
                </div>
              ) : null}
              {Object.entries(buildDetailsPayload()).map(([k, v]) =>
                v !== undefined && v !== "" ? (
                  <div key={k}>
                    <dt className="text-xs uppercase tracking-wider text-[#5A4B44]">
                      {k.replace(/([A-Z])/g, " $1").trim()}
                    </dt>
                    <dd className="mt-0.5 font-medium text-[#241B18]">
                      {typeof v === "boolean" ? (v ? "Yes" : "No") : String(v)}
                    </dd>
                  </div>
                ) : null
              )}
            </dl>
            <div className="mt-4 border-t border-[#DFD3BF] pt-3">
              <p className="text-xs uppercase tracking-wider text-[#5A4B44]">
                Message
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-[#241B18]">
                {message}
              </p>
            </div>
          </div>

          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#701D2D]/30 bg-[#701D2D]/8 p-4 text-sm text-[#701D2D]"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{submitError}</p>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setSubmitError(null);
                setStep("edit");
              }}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-lg border border-[#DFD3BF] bg-white px-5 py-2.5 text-sm font-medium text-[#241B18] hover:border-[#A8793C] disabled:opacity-50"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Edit Details</span>
            </button>
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleConfirmSubmit}
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#701D2D] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#541421] disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting Enquiry...</span>
                </>
              ) : (
                <span>Confirm &amp; Submit Enquiry</span>
              )}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleReview} noValidate className="space-y-4">
          {/* Honeypot anti-spam trap */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor={`${formId}-fax`}>Company Fax</label>
            <input
              id={`${formId}-fax`}
              name="companyFax"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div className={`grid gap-4 ${compact ? "sm:grid-cols-2" : "sm:grid-cols-2"}`}>
            <div>
              <label
                htmlFor={`${formId}-name`}
                className="mb-1.5 block text-sm font-medium text-[#241B18]"
              >
                Full Name <span className="text-[#701D2D]">*</span>
              </label>
              <input
                id={`${formId}-name`}
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rajeshwari Subramanian"
                className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18] placeholder:text-[#8A7A70] focus:border-[#701D2D]"
              />
            </div>

            <div>
              <label
                htmlFor={`${formId}-phone`}
                className="mb-1.5 block text-sm font-medium text-[#241B18]"
              >
                Phone Number <span className="text-[#701D2D]">*</span>
              </label>
              <input
                id={`${formId}-phone`}
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98400 12345"
                className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18] placeholder:text-[#8A7A70] focus:border-[#701D2D]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={`${formId}-email`}
                className="mb-1.5 block text-sm font-medium text-[#241B18]"
              >
                Email Address <span className="text-xs font-normal text-[#5A4B44]">(optional)</span>
              </label>
              <input
                id={`${formId}-email`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18] placeholder:text-[#8A7A70] focus:border-[#701D2D]"
              />
            </div>

            <div>
              <label
                htmlFor={`${formId}-type`}
                className="mb-1.5 block text-sm font-medium text-[#241B18]"
              >
                Enquiry Type
              </label>
              <select
                id={`${formId}-type`}
                value={enquiryType}
                disabled={lockEnquiryType}
                onChange={(e) => setEnquiryType(e.target.value as EnquiryType)}
                className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18] disabled:bg-[#F3EBDD]/70"
              >
                {Object.entries(ENQUIRY_TYPE_LABELS).map(([val, label]) => (
                  <option key={val} value={val}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Dynamic enquiry-type specific fields */}
          {(enquiryType === "hotel-stay" || enquiryType === "general") && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${formId}-dest`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Temple Destination{" "}
                  {enquiryType === "hotel-stay" ? (
                    <span className="text-[#701D2D]">*</span>
                  ) : null}
                </label>
                <select
                  id={`${formId}-dest`}
                  value={destinationSlug}
                  onChange={(e) => setDestinationSlug(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                >
                  <option value="">Select destination (27 available)</option>
                  {catalog.destinations.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {d.name} ({d.stateOrCountry})
                    </option>
                  ))}
                </select>
              </div>

              {enquiryType === "general" ? (
                <div>
                  <label
                    htmlFor={`${formId}-gen-date`}
                    className="mb-1.5 block text-sm font-medium text-[#241B18]"
                  >
                    Preferred Travel Month / Date
                  </label>
                  <input
                    id={`${formId}-gen-date`}
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                  />
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor={`${formId}-guests`}
                      className="mb-1.5 block text-sm font-medium text-[#241B18]"
                    >
                      Guests
                    </label>
                    <input
                      id={`${formId}-guests`}
                      type="number"
                      min={1}
                      max={60}
                      value={guestCount}
                      onChange={(e) => setGuestCount(e.target.value)}
                      className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2.5 text-base text-[#241B18]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor={`${formId}-rooms`}
                      className="mb-1.5 block text-sm font-medium text-[#241B18]"
                    >
                      Rooms
                    </label>
                    <input
                      id={`${formId}-rooms`}
                      type="number"
                      min={1}
                      max={30}
                      value={roomCount}
                      onChange={(e) => setRoomCount(e.target.value)}
                      className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2.5 text-base text-[#241B18]"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {enquiryType === "hotel-stay" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${formId}-checkin`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Preferred Check-in Date
                </label>
                <input
                  id={`${formId}-checkin`}
                  type="date"
                  value={checkInDate}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-checkout`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Preferred Check-out Date
                </label>
                <input
                  id={`${formId}-checkout`}
                  type="date"
                  value={checkOutDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
            </div>
          )}

          {enquiryType === "pilgrimage-tour" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`${formId}-dep`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Departure City
                </label>
                <input
                  id={`${formId}-dep`}
                  type="text"
                  value={departureCity}
                  onChange={(e) => setDepartureCity(e.target.value)}
                  placeholder="e.g. Chennai"
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-tourdate`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Preferred Start Date
                </label>
                <input
                  id={`${formId}-tourdate`}
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-travellers`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Travellers
                </label>
                <input
                  id={`${formId}-travellers`}
                  type="number"
                  min={1}
                  max={100}
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
            </div>
          )}

          {enquiryType === "astrology" && (
            <div className="space-y-4 rounded-xl border border-[#DFD3BF] bg-[#FBF7EF] p-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor={`${formId}-mode`}
                    className="mb-1.5 block text-sm font-medium text-[#241B18]"
                  >
                    Consultation Mode
                  </label>
                  <select
                    id={`${formId}-mode`}
                    value={consultationMode}
                    onChange={(e) => setConsultationMode(e.target.value)}
                    className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-base text-[#241B18]"
                  >
                    {(resolvedModes?.length
                      ? resolvedModes
                      : ["Online Video", "Phone", "In-Person"]
                    ).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-astrodate`}
                    className="mb-1.5 block text-sm font-medium text-[#241B18]"
                  >
                    Preferred Date
                  </label>
                  <input
                    id={`${formId}-astrodate`}
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-base text-[#241B18]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${formId}-topic`}
                    className="mb-1.5 block text-sm font-medium text-[#241B18]"
                  >
                    Consultation Topic
                  </label>
                  <select
                    id={`${formId}-topic`}
                    value={consultationTopic}
                    onChange={(e) => setConsultationTopic(e.target.value)}
                    className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-base text-[#241B18]"
                  >
                    <option value="General Guidance">General Life Guidance</option>
                    <option value="Vedic Horoscope">Vedic Horoscope Reading</option>
                    <option value="Muhurtham Timing">Muhurtham / Auspicious Timing</option>
                    <option value="Parihara & Temple Guidance">
                      Parihara &amp; Temple Guidance
                    </option>
                  </select>
                </div>
              </div>

              <div className="border-t border-[#DFD3BF] pt-3">
                <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#241B18]">
                  <input
                    type="checkbox"
                    checked={includeBirthDetails}
                    onChange={(e) => setIncludeBirthDetails(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#701D2D]"
                  />
                  <span>
                    <strong>Include birth details (optional)</strong>
                    <span className="mt-0.5 block text-xs text-[#5A4B44]">
                      {birthDetailsPurpose ||
                        "Birth date, time, and birthplace are used solely by the astrologer to prepare your natal chart when needed for your chosen topic."}
                    </span>
                  </span>
                </label>

                {includeBirthDetails ? (
                  <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div>
                      <label
                        htmlFor={`${formId}-bdate`}
                        className="mb-1 block text-xs font-medium text-[#241B18]"
                      >
                        Date of Birth
                      </label>
                      <input
                        id={`${formId}-bdate`}
                        type="date"
                        value={birthDate}
                        onChange={(e) => setBirthDate(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`${formId}-btime`}
                        className="mb-1 block text-xs font-medium text-[#241B18]"
                      >
                        Time of Birth
                      </label>
                      <input
                        id={`${formId}-btime`}
                        type="time"
                        value={birthTime}
                        onChange={(e) => setBirthTime(e.target.value)}
                        className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`${formId}-bplace`}
                        className="mb-1 block text-xs font-medium text-[#241B18]"
                      >
                        Place of Birth
                      </label>
                      <input
                        id={`${formId}-bplace`}
                        type="text"
                        value={birthPlace}
                        onChange={(e) => setBirthPlace(e.target.value)}
                        placeholder="City, State"
                        className="min-h-[42px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {enquiryType === "homam-pooja" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor={`${formId}-rdate`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Preferred Ritual Date
                </label>
                <input
                  id={`${formId}-rdate`}
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-rcity`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  City or Preferred Temple
                </label>
                <input
                  id={`${formId}-rcity`}
                  type="text"
                  value={ritualCity}
                  onChange={(e) => setRitualCity(e.target.value)}
                  placeholder="e.g. Thirukadaiyur, Chennai, Home"
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-rmode`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Venue / Arrangement Mode
                </label>
                <select
                  id={`${formId}-rmode`}
                  value={ritualVenue}
                  onChange={(e) => setRitualVenue(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                >
                  {(availableDeliveryModes?.length
                    ? availableDeliveryModes
                    : ["At Temple", "At Residence", "Online Sankalpam"]
                  ).map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`${formId}-rcount`}
                  className="mb-1.5 block text-sm font-medium text-[#241B18]"
                >
                  Approximate Participants
                </label>
                <input
                  id={`${formId}-rcount`}
                  type="number"
                  min={1}
                  max={200}
                  value={participantCount}
                  onChange={(e) => setParticipantCount(e.target.value)}
                  className="min-h-[46px] w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18]"
                />
              </div>
            </div>
          )}

          {(enquiryType === "pilgrimage-tour" || enquiryType === "hotel-stay") && (
            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#5A4B44]">
              <input
                type="checkbox"
                checked={seniorTravellers}
                onChange={(e) => setSeniorTravellers(e.target.checked)}
                className="h-4 w-4 accent-[#701D2D]"
              />
              <span>
                Include senior-friendly preferences (lift access, minimal stairs, gentler pace)
              </span>
            </label>
          )}

          <div>
            <label
              htmlFor={`${formId}-message`}
              className="mb-1.5 block text-sm font-medium text-[#241B18]"
            >
              Requirements &amp; Notes <span className="text-[#701D2D]">*</span>
            </label>
            <textarea
              id={`${formId}-message`}
              required
              rows={compact ? 3 : 4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share preferred travel window, family/senior needs, room preferences, or questions..."
              className="w-full rounded-lg border border-[#DFD3BF] bg-white px-3.5 py-2.5 text-base text-[#241B18] placeholder:text-[#8A7A70] focus:border-[#701D2D]"
            />
          </div>

          {fieldError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-[#701D2D]/30 bg-[#701D2D]/8 px-4 py-3 text-sm text-[#701D2D]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>{fieldError}</p>
            </div>
          ) : null}

          <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className="inline-flex min-h-[48px] items-center justify-center rounded-lg bg-[#701D2D] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#541421]"
            >
              {ctaLabel}
            </button>
            <p className="inline-flex items-center gap-1.5 text-xs text-[#5A4B44]">
              <ShieldCheck className="h-4 w-4 text-[#A8793C]" aria-hidden="true" />
              <span>You can review everything before sending</span>
            </p>
          </div>
        </form>
      )}
    </div>
  );
}
