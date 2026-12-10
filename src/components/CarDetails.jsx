import React, { useEffect, useRef, useState } from "react";
import { useParams, useHistory } from "react-router-dom";
import useFetchRegistration from "./hooks/useFetchRegistration";
import useFetchMotHistory from "./hooks/useFetchMotHistory";
import {
  FaCar,
  FaGasPump,
  FaWeight,
  FaCalendarAlt,
  FaTachometerAlt,
  FaLeaf,
  FaRoad,
  FaFileAlt,
  FaCheckCircle,
  FaTimesCircle,
  FaArrowLeft,
  FaDownload,
  FaSpinner,
} from "react-icons/fa";
import Error from "./Error";
import Loader from "./Loader";
import MotSection from "./mot/MotSection";
import { downloadPdf } from "../utils/downloadPdf";

function CarDetails() {
  const { registrationNumber } = useParams();
  const { fetchCarDetails, loading, data, error } = useFetchRegistration();
  const {
    fetchMotHistory,
    loading: motLoading,
    data: motData,
    error: motError,
  } = useFetchMotHistory();
  const history = useHistory();
  const reportRef = useRef(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    if (registrationNumber) {
      fetchCarDetails(registrationNumber);
      fetchMotHistory(registrationNumber);
    }
    // The fetch helpers are stable per render of the hook; keying on the
    // registration is the intended trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrationNumber]);

  const pdfDisabled = exporting || motLoading;

  const handleDownloadPdf = async () => {
    if (!reportRef.current || pdfDisabled) return;

    setExporting(true);
    try {
      // Give charts a frame to settle before capturing.
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve))
      );

      const sections = Array.from(
        reportRef.current.querySelectorAll("[data-pdf-section]")
      );

      await downloadPdf({
        sections: sections.length ? sections : [reportRef.current],
        filename: `${registrationNumber}-vehicle-report.pdf`,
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

  if (loading) return <Loader />;

  if (error) {
    return (
      <div className="min-h-screen min-w-screen p-4">
        <div className="mx-auto max-w-4xl">
          <Error error={error} />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto mt-8 max-w-4xl rounded-lg bg-white p-6 text-center shadow-lg">
        <p className="text-gray-500">No vehicle data available</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              history.push("/");
            }}
            className="flex items-center font-medium text-blue-600 transition hover:text-blue-800"
          >
            <FaArrowLeft className="mr-2" /> Back to Home
          </button>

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
          <header
            data-pdf-section
            className="mb-6 border-b border-gray-200 pb-6"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
                  Vehicle report
                </p>
                <h1 className="text-3xl font-bold text-gray-900">
                  {data.make}
                  {motData?.model ? ` ${motData.model}` : ""}
                </h1>
                <p className="text-lg tracking-widest text-gray-600">
                  {data.registrationNumber}
                </p>
              </div>
              <p className="text-xs text-gray-500">
                Generated {new Date().toLocaleString("en-GB")}
              </p>
            </div>
          </header>

          <div
            data-pdf-section
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <DetailCard
              icon={<FaGasPump className="text-green-500" />}
              title="Fuel Type"
              value={data.fuelType}
            />
            <DetailCard
              icon={<FaCalendarAlt className="text-red-500" />}
              title="Year of Manufacture"
              value={data.yearOfManufacture}
            />
            <DetailCard
              icon={<FaTachometerAlt className="text-purple-500" />}
              title="Engine Capacity"
              value={`${data.engineCapacity} cc`}
            />
            <DetailCard
              icon={<FaWeight className="text-yellow-500" />}
              title="Revenue Weight"
              value={data.revenueWeight ? `${data.revenueWeight} kg` : "N/A"}
            />
            <DetailCard
              icon={<FaLeaf className="text-green-600" />}
              title="CO2 Emissions"
              value={`${data.co2Emissions} g/km`}
            />
            <DetailCard
              icon={<FaCar className="text-blue-500" />}
              title="Colour"
              value={data.colour}
            />
          </div>

          <div data-pdf-section className="mt-6 space-y-6">
            <TaxStatusCard data={data} />

            <div className="rounded-lg bg-gray-100 p-4">
              <h3 className="mb-4 text-xl font-semibold text-gray-800">
                Additional Information
              </h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoItem
                  title="Euro Status"
                  value={data.euroStatus || "N/A"}
                />
                <InfoItem
                  title="Real Driving Emissions"
                  value={data.realDrivingEmissions || "N/A"}
                />
                <InfoItem title="Type Approval" value={data.typeApproval} />
                <InfoItem title="Wheel Plan" value={data.wheelplan} />
                <InfoItem
                  title="Marked for Export"
                  value={data.markedForExport ? "Yes" : "No"}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 rounded-lg bg-blue-100 p-4 md:grid-cols-2">
              <div className="flex items-center">
                <FaRoad className="mr-2 text-blue-600" />
                <span className="font-semibold">First Registered:</span>
                <span className="ml-2">{data.monthOfFirstRegistration}</span>
              </div>
              <div className="flex items-center">
                <FaFileAlt className="mr-2 text-blue-600" />
                <span className="font-semibold">Last V5C Issued:</span>
                <span className="ml-2">
                  {data.dateOfLastV5CIssued
                    ? new Date(data.dateOfLastV5CIssued).toLocaleDateString(
                        "en-GB"
                      )
                    : "N/A"}
                </span>
              </div>
            </div>
          </div>

          <MotSection
            raw={motData}
            vehicle={data}
            loading={motLoading}
            error={motError}
          />
        </div>
      </div>
    </div>
  );
}

function TaxStatusCard({ data }) {
  const isTaxed = data.taxStatus?.toLowerCase() === "taxed";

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
          {data.taxStatus}
          {data.taxDueDate
            ? ` (Due: ${new Date(data.taxDueDate).toLocaleDateString("en-GB")})`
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

export default CarDetails;
