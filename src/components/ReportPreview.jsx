import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import VehicleReport from "./VehicleReport";
import {
  sampleBmwMot,
  sampleBmwVehicle,
  sampleMot,
  sampleVehicle,
} from "../data/sampleReport";

export default function ReportPreview() {
  const [variant, setVariant] = useState(() =>
    new URLSearchParams(window.location.search).get("sample") === "bmw"
      ? "bmw"
      : "ford"
  );
  const isBmw = variant === "bmw";
  const vehicle = isBmw ? sampleBmwVehicle : sampleVehicle;
  const mot = isBmw ? sampleBmwMot : sampleMot;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <VehicleReport
        key={variant}
        vehicle={vehicle}
        mot={mot}
        filename={
          isBmw ? "sample-bmw-report.pdf" : "sample-vehicle-report.pdf"
        }
        leftSlot={
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center font-medium text-blue-600 transition hover:text-blue-800"
            >
              <FaArrowLeft className="mr-2" /> Back to Garage
            </Link>
            <div className="flex overflow-hidden rounded-md border border-gray-300 bg-white text-sm">
              <button
                type="button"
                onClick={() => setVariant("ford")}
                className={`px-3 py-1.5 transition-colors ${
                  variant === "ford"
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                Ford sample
              </button>
              <button
                type="button"
                onClick={() => setVariant("bmw")}
                className={`px-3 py-1.5 transition-colors ${
                  variant === "bmw"
                    ? "bg-blue-600 text-white"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                BMW sample
              </button>
            </div>
          </div>
        }
      />
    </div>
  );
}
