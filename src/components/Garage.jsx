import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import useFetchRegistration from "./hooks/useFetchRegistration";
import Error from "./Error";
import {
  FaPlus,
  FaTrash,
  FaCheck,
  FaInfoCircle,
  FaCar,
  FaExternalLinkAlt,
} from "react-icons/fa";
import Loader from "./Loader";
import ShortlistCompare from "./ShortlistCompare";
import {
  SHORTLIST_MARKERS,
  checkedMarkerCount,
  listingUrlHref,
  loadGarageVehicles,
  normaliseListingUrl,
  normaliseShortlist,
  saveGarageVehicles,
} from "../utils/shortlist";

function Garage() {
  const [vehicles, setVehicles] = useState(loadGarageVehicles);
  const [newRegistration, setNewRegistration] = useState("");
  const [newListingUrl, setNewListingUrl] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const { error, fetchCarDetails, loading } = useFetchRegistration();

  // Save vehicles to localStorage whenever they change
  useEffect(() => {
    saveGarageVehicles(vehicles);
  }, [vehicles]);

  // Add new car to the garage
  const addCar = async () => {
    if (!newRegistration.trim() || loading) return;

    const registration = newRegistration.trim().toUpperCase();
    const carDetails = await fetchCarDetails(registration);
    const existingVehicle = vehicles.find(
      (vehicle) => vehicle.registrationNumber === registration
    );
    if (carDetails && !existingVehicle) {
      const listingUrl = newListingUrl.trim()
        ? normaliseListingUrl(newListingUrl)
        : "";
      const nextVehicles = [
        ...vehicles,
        {
          ...carDetails,
          shortlist: normaliseShortlist({ listingUrl }),
        },
      ];
      saveGarageVehicles(nextVehicles);
      setVehicles(nextVehicles);
      setNewRegistration("");
      setNewListingUrl("");
    }
  };

  // Remove car from the garage
  const removeVehicle = (registrationNumber) => {
    const updatedList = vehicles.filter(
      (vehicle) => vehicle.registrationNumber !== registrationNumber
    );
    setVehicles(updatedList);

    if (
      selectedVehicle &&
      selectedVehicle.registrationNumber === registrationNumber
    ) {
      setSelectedVehicle(null);
    }
  };

  const handleSelectVehicle = (registrationNumber) => {
    const foundVehicle = vehicles.find(
      (vehicle) => vehicle.registrationNumber === registrationNumber
    );
    setSelectedVehicle(foundVehicle);
  };

  // Handle Enter key press in the input field
  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      addCar();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 md:p-4">
      <div className="max-w-4xl mx-auto bg-white rounded-lg md:shadow-md p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center">
            <FaCar className="text-blue-600 text-3xl mr-3" />
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Your Garage
            </h2>
          </div>
          {import.meta.env.DEV && (
            <Link
              to="/preview"
              className="rounded-md bg-gray-900 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-gray-800"
            >
              Preview sample report
            </Link>
          )}
        </div>

        <div className="bg-blue-50 p-4 rounded-lg mb-6">
          <p className="text-blue-700 mb-2 font-medium">
            Add a vehicle to your garage
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-grow">
              <input
                type="text"
                placeholder="Enter Registration Number (e.g., AB12CDE)"
                value={newRegistration}
                onChange={(e) =>
                  setNewRegistration(e.target.value.toUpperCase())
                }
                onKeyDown={handleKeyPress}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                disabled={loading}
              />
            </div>
            <div className="relative flex-grow">
              <input
                type="url"
                placeholder="Auto Trader listing link (optional)"
                value={newListingUrl}
                onChange={(e) => setNewListingUrl(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                disabled={loading}
              />
            </div>
            <button
              onClick={addCar}
              disabled={!newRegistration.trim() || loading}
              className={`flex items-center justify-center rounded-md px-4 py-3 font-medium text-white transition-colors sm:shrink-0 ${
                !newRegistration.trim() || loading
                  ? "cursor-not-allowed bg-gray-400"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              <FaPlus className="mr-2" />
              Add Vehicle
            </button>
          </div>
        </div>

        {loading && (
          <Loader/>
        )}

        {error && <Error error={error} />}

        {vehicles.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-lg">
            <FaCar className="mx-auto text-gray-300 text-5xl mb-3" />
            <p className="text-gray-500 text-lg">Your garage is empty</p>
            <p className="text-gray-400">Add a vehicle using the form above</p>
          </div>
        ) : (
          <div className="mt-6">
            <h3 className="text-xl font-semibold text-gray-700 mb-3">
              Your Vehicles
            </h3>
            <div className="bg-gray-50 rounded-lg overflow-hidden">
              <ul className="divide-y divide-gray-200">
                {vehicles.map((vehicle) => {
                  const shortlist = normaliseShortlist(vehicle.shortlist);
                  const listingHref = listingUrlHref(shortlist.listingUrl);
                  const markerCount = checkedMarkerCount(shortlist);
                  const notePreview = shortlist.notes.trim().replace(/\s+/g, " ");

                  return (
                    <li
                      key={vehicle.registrationNumber}
                      className={`transition-colors ${
                        selectedVehicle?.registrationNumber ===
                        vehicle.registrationNumber
                          ? "bg-blue-50"
                          : "hover:bg-gray-100"
                      }`}
                    >
                      <div className="flex flex-col justify-between p-4 sm:flex-row sm:items-center">
                        <div className="mb-2 flex-grow sm:mb-0">
                          <div className="font-medium">
                            {vehicle.make} {vehicle.model || ""}
                          </div>
                          <div className="text-sm text-gray-500">
                            {vehicle.registrationNumber} •{" "}
                            {vehicle.yearOfManufacture || "N/A"}
                          </div>
                          {(listingHref || markerCount > 0 || notePreview) && (
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-gray-500">
                              {listingHref ? (
                                <a
                                  href={listingHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center font-medium text-blue-600 hover:text-blue-800"
                                >
                                  Auto Trader
                                  <FaExternalLinkAlt className="ml-1" size={9} />
                                </a>
                              ) : null}
                              {markerCount > 0 ? (
                                <span className="rounded bg-green-100 px-1.5 py-0.5 font-medium text-green-700">
                                  {markerCount}/{SHORTLIST_MARKERS.length} markers
                                </span>
                              ) : null}
                              {notePreview ? (
                                <span
                                  className="inline-block max-w-[260px] truncate"
                                  title={shortlist.notes}
                                >
                                  {notePreview}
                                </span>
                              ) : null}
                            </div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <button
                            onClick={() =>
                              handleSelectVehicle(vehicle.registrationNumber)
                            }
                            className={`flex items-center rounded px-3 py-1 text-sm ${
                              selectedVehicle?.registrationNumber ===
                              vehicle.registrationNumber
                                ? "bg-blue-600 text-white"
                                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                            }`}
                          >
                            <FaCheck className="mr-1" size={12} />
                            Select
                          </button>
                          <Link
                            to={`/car/${vehicle.registrationNumber}`}
                            className="flex items-center rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                          >
                            <FaInfoCircle className="mr-1" size={12} />
                            Report &amp; shortlist
                          </Link>
                          <button
                            onClick={() =>
                              removeVehicle(vehicle.registrationNumber)
                            }
                            className="flex items-center rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
                          >
                            <FaTrash className="mr-1" size={12} />
                            Remove
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        )}

        {selectedVehicle && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h3 className="text-xl font-semibold text-blue-800 mb-3">
              Selected Vehicle
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Registration</p>
                <p className="font-medium">
                  {selectedVehicle.registrationNumber}
                </p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Make</p>
                <p className="font-medium">{selectedVehicle.make}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Color</p>
                <p className="font-medium">{selectedVehicle.colour}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Fuel Type</p>
                <p className="font-medium">{selectedVehicle.fuelType}</p>
              </div>
            </div>
            <div className="mt-3">
              <Link
                to={`/car/${selectedVehicle.registrationNumber}`}
                className="inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                View Full Details
              </Link>
            </div>
          </div>
        )}

        <ShortlistCompare vehicles={vehicles} />
      </div>
    </div>
  );
}

export default Garage;
