import React from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import VehicleReport from "./VehicleReport";
import { sampleMot, sampleVehicle } from "../data/sampleReport";

export default function ReportPreview() {
  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <VehicleReport
        vehicle={sampleVehicle}
        mot={sampleMot}
        filename="sample-vehicle-report.pdf"
        leftSlot={
          <Link
            to="/"
            className="flex items-center font-medium text-blue-600 transition hover:text-blue-800"
          >
            <FaArrowLeft className="mr-2" /> Back to Garage
          </Link>
        }
      />
    </div>
  );
}
