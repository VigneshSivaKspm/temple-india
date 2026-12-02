import React, { useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Search, ArrowRight } from "lucide-react";
import { useCatalog } from "../context/CatalogContext.tsx";
import { resolveBestDestinationMatch, searchDestinations } from "../lib/search.ts";

interface DestinationSearchProps {
  placeholder?: string;
  variant?: "hero" | "directory";
  value?: string;
  onValueChange?: (next: string) => void;
}

export function DestinationSearch({
  placeholder = "Search temple destination (e.g. Tirupati, Pillayar Patti, Guruvayur, Gujrat)...",
  variant = "hero",
  value,
  onValueChange,
}: DestinationSearchProps) {
  const { catalog } = useCatalog();
  const navigate = useNavigate();
  const inputId = useId();
  const listboxId = useId();

  const [internalQuery, setInternalQuery] = useState("");
  const query = value !== undefined ? value : internalQuery;
  const setQuery = (next: string) => {
    if (onValueChange) onValueChange(next);
    if (value === undefined) setInternalQuery(next);
  };

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const blurTimeout = useRef<number | null>(null);

  const matches = useMemo(() => {
    return searchDestinations(catalog.destinations, query).slice(0, 7);
  }, [catalog.destinations, query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeIndex >= 0 && matches[activeIndex]) {
      navigate(`/best-hotels/${matches[activeIndex].destination.slug}`);
      setIsOpen(false);
      return;
    }

    if (variant === "hero") {
      const best = resolveBestDestinationMatch(catalog.destinations, query);
      if (best) {
        navigate(`/best-hotels/${best.slug}`);
      } else {
        navigate(
          query.trim()
            ? `/best-hotels?q=${encodeURIComponent(query.trim())}`
            : "/best-hotels"
        );
      }
      setIsOpen(false);
    } else {
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      setIsOpen(true);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1 < matches.length ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 >= 0 ? prev - 1 : matches.length - 1));
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative w-full"
      role="search"
      aria-label="Destination Search"
    >
      <label htmlFor={inputId} className="sr-only">
        Search sacred destination
      </label>
      <div
        className={`flex items-center rounded-xl border bg-white transition-shadow ${
          variant === "hero"
            ? "border-[#DFD3BF] shadow-lg focus-within:ring-2 focus-within:ring-[#A8793C]"
            : "border-[#DFD3BF] shadow-sm focus-within:ring-2 focus-within:ring-[#701D2D]"
        }`}
      >
        <span className="pl-4 pr-2 text-[#A8793C]" aria-hidden="true">
          <Search className="h-5 w-5" />
        </span>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (blurTimeout.current) window.clearTimeout(blurTimeout.current);
            setIsOpen(true);
          }}
          onBlur={() => {
            blurTimeout.current = window.setTimeout(() => setIsOpen(false), 180);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={isOpen && query.trim().length > 0 && matches.length > 0}
          aria-controls={listboxId}
          aria-autocomplete="list"
          className="min-h-[48px] w-full bg-transparent py-3 pr-3 text-base text-[#241B18] placeholder:text-[#78685E] focus:outline-none"
        />
        {variant === "hero" ? (
          <button
            type="submit"
            className="mr-1.5 inline-flex min-h-[42px] shrink-0 items-center gap-1.5 rounded-lg bg-[#701D2D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#541421]"
          >
            <span>Go</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {isOpen && query.trim().length > 0 ? (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-2 max-h-80 overflow-y-auto rounded-xl border border-[#DFD3BF] bg-white py-1.5 shadow-xl"
        >
          {matches.length > 0 ? (
            matches.map((match, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={match.destination.slug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    navigate(`/best-hotels/${match.destination.slug}`);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between px-4 py-3 text-left transition-colors ${
                    isSelected
                      ? "bg-[#FBF7EF] text-[#701D2D]"
                      : "hover:bg-[#FBF7EF]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#A8793C]"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-medium text-[#241B18]">
                        {match.destination.name}
                        {match.destination.isRegional ? (
                          <span className="ml-2 rounded-full bg-[#F3EBDD] px-2 py-0.5 text-[11px] font-medium text-[#701D2D]">
                            Regional Circuit
                          </span>
                        ) : null}
                      </div>
                      <div className="text-xs text-[#5A4B44]">
                        {match.destination.stateOrCountry}
                        {match.matchedAlias
                          ? ` · matches "${match.matchedAlias}"`
                          : ""}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className="h-4 w-4 shrink-0 text-[#A8793C]"
                    aria-hidden="true"
                  />
                </button>
              );
            })
          ) : (
            <div className="px-4 py-3 text-sm text-[#5A4B44]">
              No matching destination found.{" "}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  navigate("/contact");
                }}
                className="font-medium text-[#701D2D] underline underline-offset-2"
              >
                Ask Temple India team
              </button>
            </div>
          )}
        </div>
      ) : null}
    </form>
  );
}
