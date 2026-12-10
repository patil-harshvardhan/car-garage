import React, { useMemo } from "react";
import Error from "../Error";
import Loader from "../Loader";
import { normaliseMotHistory } from "../../utils/mot";
import MotSummary from "./MotSummary";
import MileageChart from "./MileageChart";
import PassFailChart from "./PassFailChart";
import DefectBreakdown from "./DefectBreakdown";
import MotHistoryList from "./MotHistoryList";

export default function MotSection({ raw, vehicle, loading, error }) {
  const mot = useMemo(() => (raw ? normaliseMotHistory(raw) : null), [raw]);
  const hasTests = Boolean(mot && mot.totalTests > 0);

  return (
    <section className="mt-10">
      <div data-pdf-section className="mb-4">
        <h3 className="text-2xl font-bold text-gray-800">MOT History</h3>
        <p className="text-sm text-gray-500">
          Source: DVSA MOT History API
        </p>
      </div>

      <MotSummary vehicle={vehicle} mot={mot} loading={loading} />

      {loading && (
        <div className="mt-6 flex justify-center">
          <Loader />
        </div>
      )}

      {error && (
        <div className="mt-6">
          <Error error={error} />
        </div>
      )}

      {!loading && !error && mot && !hasTests && (
        <div
          data-pdf-section
          className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center"
        >
          <p className="font-medium text-gray-700">No MOT tests recorded</p>
          <p className="mt-1 text-sm text-gray-500">
            This vehicle may be too new or has no test history held by DVSA.
          </p>
        </div>
      )}

      {!loading && !error && hasTests && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <MileageChart
              data={mot.mileageSeries}
              anomalies={mot.anomalies}
            />
            <PassFailChart data={mot.yearly} />
          </div>

          <div className="mt-4">
            <DefectBreakdown
              data={mot.defectTypes}
              topDefects={mot.topDefects}
            />
          </div>

          <div className="mt-4">
            <MotHistoryList tests={mot.tests} />
          </div>
        </>
      )}

      {!loading && !error && !mot && (
        <div
          data-pdf-section
          className="mt-4 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-6 text-center"
        >
          <p className="font-medium text-gray-700">MOT data unavailable</p>
          <p className="mt-1 text-sm text-gray-500">
            No MOT history was returned for this vehicle.
          </p>
        </div>
      )}
    </section>
  );
}
