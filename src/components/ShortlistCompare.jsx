import React from "react";
import { Link } from "react-router-dom";
import { FaCheck, FaExternalLinkAlt } from "react-icons/fa";
import {
  SHORTLIST_MARKERS,
  listingUrlHref,
  normaliseShortlist,
} from "../utils/shortlist";

export default function ShortlistCompare({ vehicles }) {
  if (!vehicles || vehicles.length < 2) return null;

  const rows = vehicles.map((vehicle) => ({
    vehicle,
    shortlist: normaliseShortlist(vehicle.shortlist),
  }));

  return (
    <section className="mt-8">
      <div className="mb-3">
        <h3 className="text-xl font-semibold text-gray-700">
          Compare shortlist
        </h3>
        <p className="text-sm text-gray-500">
          Side-by-side listing links, notes and checks for your saved cars.
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50 align-top">
              <th className="sticky left-0 z-10 min-w-[150px] border-r border-gray-200 bg-gray-50 p-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Criteria
              </th>
              {rows.map(({ vehicle }) => (
                <th
                  key={vehicle.registrationNumber}
                  className="min-w-[220px] max-w-[280px] p-3 align-top"
                >
                  <div className="font-semibold text-gray-900">
                    {vehicle.make} {vehicle.model || ""}
                  </div>
                  <div className="text-xs font-normal text-gray-500">
                    {vehicle.registrationNumber}
                    {vehicle.yearOfManufacture
                      ? ` · ${vehicle.yearOfManufacture}`
                      : ""}
                  </div>
                  <Link
                    to={`/car/${vehicle.registrationNumber}`}
                    className="mt-1 inline-block text-xs font-medium text-blue-600 hover:text-blue-800"
                  >
                    Open report &amp; shortlist
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            <tr>
              <th
                scope="row"
                className="sticky left-0 z-10 border-r border-gray-200 bg-white p-3 font-medium text-gray-600"
              >
                Auto Trader
              </th>
              {rows.map(({ vehicle, shortlist }) => {
                const href = listingUrlHref(shortlist.listingUrl);
                return (
                  <td key={vehicle.registrationNumber} className="p-3 align-top">
                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-blue-600 hover:text-blue-800"
                      >
                        View listing
                        <FaExternalLinkAlt className="ml-1.5" size={10} />
                      </a>
                    ) : (
                      <span className="text-gray-400">No link</span>
                    )}
                  </td>
                );
              })}
            </tr>
            <tr>
              <th
                scope="row"
                className="sticky left-0 z-10 border-r border-gray-200 bg-white p-3 align-top font-medium text-gray-600"
              >
                Notes
              </th>
              {rows.map(({ vehicle, shortlist }) => (
                <td key={vehicle.registrationNumber} className="p-3 align-top">
                  {shortlist.notes.trim() ? (
                    <p className="whitespace-pre-wrap break-words text-gray-700">
                      {shortlist.notes}
                    </p>
                  ) : (
                    <span className="text-gray-400">No notes yet</span>
                  )}
                </td>
              ))}
            </tr>
            {SHORTLIST_MARKERS.map((marker) => (
              <tr key={marker.id}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 border-r border-gray-200 bg-white p-3 font-medium text-gray-600"
                >
                  {marker.label}
                </th>
                {rows.map(({ vehicle, shortlist }) => (
                  <td key={vehicle.registrationNumber} className="p-3">
                    {shortlist.checks[marker.id] ? (
                      <FaCheck
                        className="text-green-600"
                        size={14}
                        aria-label="Checked"
                      />
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
