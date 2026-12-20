import React, { useEffect, useState } from "react";
import {
  FaCheckCircle,
  FaExternalLinkAlt,
  FaStickyNote,
  FaTag,
} from "react-icons/fa";
import {
  SHORTLIST_MARKERS,
  listingUrlHref,
  loadVehicleShortlist,
  normaliseListingUrl,
  normaliseShortlist,
  saveVehicleShortlist,
} from "../utils/shortlist";

export default function ShortlistEditor({ vehicle }) {
  const [shortlist, setShortlist] = useState(() =>
    loadVehicleShortlist(vehicle.registrationNumber, vehicle.shortlist)
  );

  useEffect(() => {
    setShortlist(
      loadVehicleShortlist(vehicle.registrationNumber, vehicle.shortlist)
    );
    // Only re-sync when switching to a different vehicle.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vehicle.registrationNumber]);

  const persist = (next) => {
    const normalised = normaliseShortlist(next);
    setShortlist(normalised);
    saveVehicleShortlist(vehicle, normalised);
  };

  const updateField = (field, value) => {
    persist({ ...shortlist, [field]: value });
  };

  const toggleMarker = (id) => {
    const checks = { ...shortlist.checks };
    if (checks[id]) {
      delete checks[id];
    } else {
      checks[id] = true;
    }
    persist({ ...shortlist, checks });
  };

  const listingHref = listingUrlHref(shortlist.listingUrl);
  const hasInvalidUrl =
    Boolean(shortlist.listingUrl.trim()) && !listingHref;
  const checkedCount = SHORTLIST_MARKERS.filter(
    (marker) => shortlist.checks[marker.id]
  ).length;

  return (
    <section
      className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm sm:p-6"
      aria-label="Shortlist notes and checks"
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="flex items-center text-2xl font-bold text-gray-800">
            <FaStickyNote className="mr-2 text-blue-600" />
            Shortlist notes &amp; checks
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Keep the listing link, comparison notes and checks with this car.
            Saved on this device.
          </p>
        </div>
        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-semibold text-gray-600">
          {checkedCount}/{SHORTLIST_MARKERS.length} markers
        </span>
      </div>

      <div>
        <label
          htmlFor="listing-url"
          className="block text-sm font-medium text-gray-700"
        >
          Auto Trader listing link
        </label>
        <div className="mt-1 flex flex-col gap-2 sm:flex-row">
          <input
            id="listing-url"
            type="url"
            value={shortlist.listingUrl}
            onChange={(event) =>
              updateField("listingUrl", event.target.value)
            }
            onBlur={() => {
              if (shortlist.listingUrl.trim()) {
                updateField(
                  "listingUrl",
                  normaliseListingUrl(shortlist.listingUrl)
                );
              }
            }}
            placeholder="https://www.autotrader.co.uk/car-details/..."
            className="w-full rounded-md border border-gray-300 p-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
          />
          {listingHref ? (
            <a
              href={listingHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center justify-center rounded-md bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Open listing
              <FaExternalLinkAlt className="ml-2" size={11} />
            </a>
          ) : null}
        </div>
        {hasInvalidUrl ? (
          <p className="mt-1 text-xs text-amber-700">
            Enter a full http(s) link so it can be opened.
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        <label
          htmlFor="shortlist-notes"
          className="block text-sm font-medium text-gray-700"
        >
          Notes
        </label>
        <textarea
          id="shortlist-notes"
          rows={3}
          value={shortlist.notes}
          onChange={(event) => updateField("notes", event.target.value)}
          placeholder="Seller says FSH, 2 owners, viewing Saturday, price to negotiate..."
          className="mt-1 w-full rounded-md border border-gray-300 p-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <fieldset className="mt-5">
        <legend className="flex items-center text-sm font-medium text-gray-700">
          <FaTag className="mr-1.5 text-blue-600" size={12} />
          Markers
        </legend>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SHORTLIST_MARKERS.map((marker) => {
            const checked = Boolean(shortlist.checks[marker.id]);
            return (
              <label
                key={marker.id}
                className={`flex cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors ${
                  checked
                    ? "border-green-300 bg-green-50 text-green-900"
                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleMarker(marker.id)}
                  className="h-4 w-4 accent-green-600"
                />
                {checked ? (
                  <FaCheckCircle className="shrink-0 text-green-600" size={14} />
                ) : null}
                <span>{marker.label}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
    </section>
  );
}
