import type { ArchitecturalMotif } from "../lib/types.ts";

interface ArchitecturalPlateProps {
  imageUrl?: string | null;
  alt?: string | null;
  title: string;
  subtitle?: string | null;
  motif?: ArchitecturalMotif;
  aspectClass?: string;
  priority?: boolean;
  badge?: string | null;
}

function MotifArtwork({ motif }: { motif: ArchitecturalMotif }) {
  if (motif === "ghat") {
    return (
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="h-full w-full opacity-35"
        aria-hidden="true"
      >
        {/* Sacred temple ghat arch & water steps */}
        <path
          d="M60 154V92C60 66 104 42 160 28C216 42 260 66 260 92V154"
          stroke="#A8793C"
          strokeWidth="1.2"
        />
        <path
          d="M115 148V88L142 52L160 36L178 52L205 88V148"
          stroke="#701D2D"
          strokeWidth="1.3"
        />
        <path d="M160 22V36" stroke="#A8793C" strokeWidth="1.4" />
        <path
          d="M36 156H284M48 166H272M60 176H260"
          stroke="#A8793C"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M90 184C115 180 135 186 160 183C185 180 205 186 230 183"
          stroke="#701D2D"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
      </svg>
    );
  }

  if (motif === "shikhara") {
    return (
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="h-full w-full opacity-35"
        aria-hidden="true"
      >
        <path
          d="M64 162H256"
          stroke="#701D2D"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Nagara curved shikhara */}
        <path
          d="M126 162C128 112 140 68 160 34C180 68 192 112 194 162"
          stroke="#701D2D"
          strokeWidth="1.3"
        />
        <path
          d="M140 162C142 120 148 82 160 52C172 82 178 120 180 162"
          stroke="#A8793C"
          strokeWidth="1.1"
        />
        <circle cx="160" cy="30" r="5" stroke="#A8793C" strokeWidth="1.2" />
        <path d="M160 18V25" stroke="#A8793C" strokeWidth="1.4" />
        {/* Mandapa flanks */}
        <path
          d="M92 162V120L109 102L126 120"
          stroke="#A8793C"
          strokeWidth="1.2"
        />
        <path
          d="M194 162V120L211 102L228 120V162"
          stroke="#A8793C"
          strokeWidth="1.2"
        />
        <path
          d="M148 162V132C148 125.373 153.373 120 160 120C166.627 120 172 125.373 172 132V162"
          stroke="#701D2D"
          strokeWidth="1.2"
        />
      </svg>
    );
  }

  if (motif === "himalayan") {
    return (
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="h-full w-full opacity-35"
        aria-hidden="true"
      >
        <path
          d="M24 156L84 96L124 132L180 66L238 124L296 156"
          stroke="#A8793C"
          strokeWidth="1.2"
        />
        <path
          d="M126 164V116L160 88L194 116V164"
          stroke="#701D2D"
          strokeWidth="1.3"
        />
        <path d="M138 106H182M146 97H174" stroke="#A8793C" strokeWidth="1.2" />
        <path d="M160 72V88" stroke="#A8793C" strokeWidth="1.3" />
        <path
          d="M54 164H266"
          stroke="#701D2D"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (motif === "mandapam") {
    return (
      <svg
        viewBox="0 0 320 200"
        fill="none"
        className="h-full w-full opacity-35"
        aria-hidden="true"
      >
        {/* Traditional Kerala / coastal tiered roof mandapam */}
        <path d="M74 96L160 44L246 96H74Z" stroke="#701D2D" strokeWidth="1.3" />
        <path d="M92 114L160 72L228 114" stroke="#A8793C" strokeWidth="1.1" />
        <path
          d="M98 114V162M130 114V162M190 114V162M222 114V162"
          stroke="#701D2D"
          strokeWidth="1.3"
        />
        <path d="M160 32V44" stroke="#A8793C" strokeWidth="1.3" />
        <path
          d="M58 162H262"
          stroke="#A8793C"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Default: Dravidian Gopuram architectural elevation
  return (
    <svg
      viewBox="0 0 320 200"
      fill="none"
      className="h-full w-full opacity-35"
      aria-hidden="true"
    >
      <path
        d="M46 164V94C46 58 96 28 160 18C224 28 274 58 274 94V164"
        stroke="#A8793C"
        strokeWidth="1.1"
      />
      <path
        d="M110 164L120 118L128 84L138 56L160 44L182 56L192 84L200 118L210 164"
        stroke="#701D2D"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path
        d="M128 84H192M120 118H200M136 62H184"
        stroke="#A8793C"
        strokeWidth="1.1"
      />
      <path
        d="M146 164V136C146 128.268 152.268 122 160 122C167.732 122 174 128.268 174 136V164"
        stroke="#701D2D"
        strokeWidth="1.3"
      />
      <path d="M160 32V44" stroke="#A8793C" strokeWidth="1.4" />
      <path
        d="M64 164H256"
        stroke="#701D2D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ArchitecturalPlate({
  imageUrl,
  alt,
  title,
  subtitle,
  motif = "gopuram",
  aspectClass = "aspect-[16/10]",
  priority = false,
  badge,
}: ArchitecturalPlateProps) {
  if (imageUrl) {
    return (
      <div
        className={`relative w-full overflow-hidden bg-[#EAE0CE] ${aspectClass}`}
      >
        <img
          src={imageUrl}
          alt={alt || title}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#241B18]/45 via-transparent to-transparent"
          aria-hidden="true"
        />
        {badge ? (
          <span className="absolute left-3.5 top-3.5 rounded-full bg-[#FBF7EF]/95 px-3 py-1 text-xs font-medium tracking-wide text-[#701D2D] border border-[#DFD3BF]">
            {badge}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#F7EFE1] via-[#F1E6D2] to-[#E6D7BE] p-5 ${aspectClass}`}
    >
      {/* Subtle architectural frame lines */}
      <div
        className="pointer-events-none absolute inset-2.5 border border-[#A8793C]/25 rounded-sm"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <MotifArtwork motif={motif} />
      </div>

      <div className="relative z-10 flex items-start justify-between gap-2">
        {badge ? (
          <span className="inline-flex items-center rounded-full border border-[#A8793C]/40 bg-[#FBF7EF]/90 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-[#701D2D]">
            {badge}
          </span>
        ) : (
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A8793C]">
            Sacred Destination
          </span>
        )}
      </div>

      <div className="relative z-10 mt-auto pt-4">
        <p className="font-display text-2xl font-semibold leading-tight text-[#241B18]">
          {title}
        </p>
        {subtitle ? (
          <p className="mt-1 text-xs font-medium tracking-wide text-[#5A4B44]">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}
