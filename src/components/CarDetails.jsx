import React, { useEffect } from "react";
import { useParams, useHistory } from "react-router-dom";
import useFetchRegistration from "./hooks/useFetchRegistration";
import useFetchMotHistory from "./hooks/useFetchMotHistory";
import { FaArrowLeft } from "react-icons/fa";
import Error from "./Error";
import Loader from "./Loader";
import VehicleReport from "./VehicleReport";
import ShortlistEditor from "./ShortlistEditor";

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

  useEffect(() => {
    if (registrationNumber) {
      fetchCarDetails(registrationNumber);
      fetchMotHistory(registrationNumber);
    }
    // The fetch helpers are stable per render of the hook; keying on the
    // registration is the intended trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registrationNumber]);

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
      <VehicleReport
        vehicle={data}
        mot={motData}
        motLoading={motLoading}
        motError={motError}
        filename={`${registrationNumber}-vehicle-report.pdf`}
        leftSlot={
          <button
            onClick={() => {
              history.push("/");
            }}
            className="flex items-center font-medium text-blue-600 transition hover:text-blue-800"
          >
            <FaArrowLeft className="mr-2" /> Back to Home
          </button>
        }
      />
      <div className="mx-auto mt-6 max-w-5xl">
        <ShortlistEditor vehicle={data} />
      </div>
    </div>
  );
}

export default CarDetails;
