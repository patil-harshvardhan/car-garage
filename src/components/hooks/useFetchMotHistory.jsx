import { useState } from "react";

export default function useFetchMotHistory() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchMotHistory = async (registrationNumber) => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/mot-history", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ registrationNumber }),
      });

      const payload = await res.json().catch(() => ({}));

      if (res.ok) {
        setData(payload);
        setLoading(false);
        return payload;
      }

      setData(null);
      setError(
        payload.errors || [
          {
            status: String(res.status),
            code: String(res.status),
            title: "MOT lookup failed",
            detail: "Unable to fetch MOT history for this vehicle.",
          },
        ]
      );
      setLoading(false);
      return null;
    } catch (err) {
      console.error("Error fetching MOT history:", err);
      setData(null);
      setError([
        {
          status: "NETWORK",
          code: "NETWORK",
          title: "Network error",
          detail: err.message,
        },
      ]);
      setLoading(false);
      return null;
    }
  };

  return {
    data,
    loading,
    error,
    fetchMotHistory,
  };
}
