import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  FaCar,
  FaCheckCircle,
  FaDownload,
  FaFileAlt,
  FaGasPump,
  FaLeaf,
  FaRoad,
  FaSpinner,
  FaTachometerAlt,
  FaTimesCircle,
  FaWeight,
  FaCalendarAlt,
} from "react-icons/fa";
import MotSection from "./mot/MotSection";
import BmwModelSection from "./BmwModelSection";
import BrandLogo from "./BrandLogo";
import { downloadPdf } from "../utils/downloadPdf";
import { normaliseMotHistory } from "../utils/mot";

export default function VehicleReport({
  vehicle,
  mot,
  motLoading = false,
  motError = null,
  filename = "vehicle-report.pdf",
  leftSlot = null,
}) {
  const reportRef = useRef(null);
  const [exporting, setExporting] = useState(false);
  const pdfDisabled = exporting || motLoading;

  const normalisedMot = useMemo(
    () => (mot ? normaliseMotHistory(mot) : null),
    [mot]
  );

  const bmwInput = useMemo(() => {
    const isBmw =
      String(vehicle?.make || "").trim().toUpperCase() === "BMW";
    if (!isBmw) return null;

    return {
      make: vehicle.make,
      model: [
        ...new Set(
          [vehicle.model, normalisedMot?.vehicle?.model]
            .map((value) => String(value || "").trim())
            .filter(Boolean)
        ),
      ].join(" "),
      year: vehicle.yearOfManufacture,
      manufactureDate: normalisedMot?.vehicle?.manufactureDate,
      fuelType: vehicle.fuelType || normalisedMot?.vehicle?.fuelType,
      engineCapacity:
        vehicle.engineCapacity ??
        (Number(normalisedMot?.vehicle?.engineSize) || undefined),
    };
  }, [vehicle, normalisedMot]);

  const [bmwInfo, setBmwInfo] = useState(null);

  useEffect(() => {
    if (!bmwInput) {
      setBmwInfo(null);
      return;
    }

    let cancelled = false;
    import("../utils/bmwSpec")
      .then(({ getBmwInfo }) => {
        if (!cancelled) setBmwInfo(getBmwInfo(bmwInput));
      })
      .catch((err) => {
        console.warn("BMW model info unavailable:", err);
        if (!cancelled) setBmwInfo(null);
      });

    return () => {
      cancelled = true;
    };
  }, [bmwInput]);

  const handleDownloadPdf = async () => {
    if (!reportRef.current || pdfDisabled) return;

    setExporting(true);
    try {
      // Give charts a frame to settle before capturing them.
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      let resolvedBmwInfo = bmwInfo;
      if (bmwInput && !resolvedBmwInfo) {
        try {
          const { getBmwInfo } = await import("../utils/bmwSpec");
          resolvedBmwInfo = getBmwInfo(bmwInput);
        } catch (err) {
          console.warn("BMW model info unavailable:", err);
        }
      }

      await downloadPdf({
        vehicle,
        mot: normalisedMot,
        motError,
        bmwInfo: resolvedBmwInfo,
        root: reportRef.current,
        filename,
      });
    } catch (err) {
      console.error("PDF generation failed:", err);
      window.alert(
        "Sorry, the report could not be generated. Please try again."
      );
    } finally {
      setExporting(false);
    }
  };

  if (!vehicle) return null;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {leftSlot}
        <button
          onClick={handleDownloadPdf}
          disabled={pdfDisabled}
          className={`flex items-center rounded-md px-4 py-2 text-sm font-medium text-white transition-colors ${
            pdfDisabled
              ? "cursor-not-allowed bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {exporting ? (
            <FaSpinner className="mr-2 animate-spin" />
          ) : (
            <FaDownload className="mr-2" />
          )}
          {exporting ? "Preparing PDF…" : "Download PDF"}
        </button>
      </div>

      <div
        ref={reportRef}
        className="mt-4 rounded-lg bg-white p-4 shadow-lg sm:p-6"
      >
        <header className="mb-6 border-b border-gray-200 pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <BrandLogo make={vehicle.make} />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                  Vehicle report
                </p>
                <h1 className="text-3xl font-bold text-gray-900">
                  {vehicle.make}
                  {normalisedMot?.vehicle?.model
                    ? ` ${normalisedMot.vehicle.model}`
                    : ""}
                </h1>
                <p className="text-lg tracking-widest text-gray-600">
                  {vehicle.registrationNumber}
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Generated {new Date().toLocaleString("en-GB")}
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <DetailCard
            icon={<FaGasPump className="text-green-500" />}
            title="Fuel Type"
            value={vehicle.fuelType}
          />
          <DetailCard
            icon={<FaCalendarAlt className="text-red-500" />}
            title="Year of Manufacture"
            value={vehicle.yearOfManufacture}
          />
          <DetailCard
            icon={<FaTachometerAlt className="text-purple-500" />}
            title="Engine Capacity"
            value={`${vehicle.engineCapacity} cc`}
          />
          <DetailCard
            icon={<FaWeight className="text-yellow-500" />}
            title="Revenue Weight"
            value={
              vehicle.revenueWeight ? `${vehicle.revenueWeight} kg` : "N/A"
            }
          />
          <DetailCard
            icon={<FaLeaf className="text-green-600" />}
            title="CO2 Emissions"
            value={`${vehicle.co2Emissions} g/km`}
          />
          <DetailCard
            icon={<FaCar className="text-blue-500" />}
            title="Colour"
            value={vehicle.colour}
          />
        </div>

        <div className="mt-6 space-y-6">
          <TaxStatusCard vehicle={vehicle} />

          <div className="rounded-lg bg-gray-100 p-4">
            <h3 className="mb-4 text-xl font-semibold text-gray-800">
              Additional Information
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InfoItem
                title="Euro Status"
                value={vehicle.euroStatus || "N/A"}
              />
              <InfoItem
                title="Real Driving Emissions"
                value={vehicle.realDrivingEmissions || "N/A"}
              />
              <InfoItem title="Type Approval" value={vehicle.typeApproval} />
              <InfoItem title="Wheel Plan" value={vehicle.wheelplan} />
              <InfoItem
                title="Marked for Export"
                value={vehicle.markedForExport ? "Yes" : "No"}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 rounded-lg bg-blue-100 p-4 md:grid-cols-2">
            <div className="flex items-center">
              <FaRoad className="mr-2 text-blue-600" />
              <span className="font-semibold">First Registered:</span>
              <span className="ml-2">{vehicle.monthOfFirstRegistration}</span>
            </div>
            <div className="flex items-center">
              <FaFileAlt className="mr-2 text-blue-600" />
              <span className="font-semibold">Last V5C Issued:</span>
              <span className="ml-2">
                {vehicle.dateOfLastV5CIssued
                  ? new Date(vehicle.dateOfLastV5CIssued).toLocaleDateString(
                      "en-GB"
                    )
                  : "N/A"}
              </span>
            </div>
          </div>
        </div>

        <BmwModelSection bmwInfo={bmwInfo} />

        <MotSection
          mot={normalisedMot}
          vehicle={vehicle}
          loading={motLoading}
          error={motError}
        />
      </div>
    </div>
  );
}

function TaxStatusCard({ vehicle }) {
  const isTaxed = vehicle.taxStatus?.toLowerCase() === "taxed";

  return (
    <div className="flex items-center rounded-lg bg-gray-50 p-4 shadow">
      {isTaxed ? (
        <FaCheckCircle className="mr-4 text-3xl text-green-600" />
      ) : (
        <FaTimesCircle className="mr-4 text-3xl text-red-600" />
      )}
      <div>
        <h3 className="text-sm font-medium text-gray-500">Tax Status</h3>
        <p className="text-lg font-semibold">
          {vehicle.taxStatus}
          {vehicle.taxDueDate
            ? ` (Due: ${new Date(vehicle.taxDueDate).toLocaleDateString(
                "en-GB"
              )})`
            : ""}
        </p>
      </div>
    </div>
  );
}

function DetailCard({ icon, title, value }) {
  return (
    <div className="flex items-center rounded-lg bg-gray-50 p-4 shadow">
      <div className="mr-4 text-2xl">{icon}</div>
      <div>
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}

function InfoItem({ title, value }) {
  return (
    <div>
      <span className="font-medium">{title}:</span> {value}
    </div>
  );
}
