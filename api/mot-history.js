import { fetchMotHistory, MotApiError } from "../server/motHistory.js";

const JSON_HEADERS = { "Content-Type": "application/json" };

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: JSON_HEADERS,
  });
}

export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const data = await fetchMotHistory(body.registrationNumber);
    return jsonResponse(data, 200);
  } catch (error) {
    if (error instanceof MotApiError) {
      return jsonResponse({ errors: error.errors }, error.status);
    }

    console.error("Error fetching MOT history:", error);
    return jsonResponse(
      {
        errors: [
          {
            status: "500",
            code: "500",
            title: "Internal Server Error",
            detail: "Something went wrong while fetching MOT history.",
          },
        ],
      },
      500
    );
  }
}
