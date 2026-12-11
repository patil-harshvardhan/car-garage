const MOT_BASE_URL = "https://history.mot.api.gov.uk";
const DEFAULT_SCOPE = "https://tapi.dvsa.gov.uk/.default";
const TOKEN_REFRESH_BUFFER_MS = 60 * 1000;

let cachedToken = null;
let cachedTokenExpiresAt = 0;
let tokenRequest = null;

export class MotApiError extends Error {
  constructor(status, title, detail, code = String(status)) {
    super(detail || title);
    this.name = "MotApiError";
    this.status = status;
    this.errors = [
      {
        status: String(status),
        code,
        title,
        detail,
      },
    ];
  }
}

function readConfig() {
  const tokenUrl = process.env.MOT_TOKEN_URL;
  const clientId = process.env.MOT_CLIENT_ID;
  const clientSecret = process.env.MOT_CLIENT_SECRET;
  const scope = process.env.MOT_SCOPE || DEFAULT_SCOPE;
  const apiKey = process.env.MOT_API_KEY;

  const missing = [];
  if (!tokenUrl) missing.push("MOT_TOKEN_URL");
  if (!clientId) missing.push("MOT_CLIENT_ID");
  if (!clientSecret) missing.push("MOT_CLIENT_SECRET");
  if (!apiKey) missing.push("MOT_API_KEY");

  if (missing.length > 0) {
    throw new MotApiError(
      503,
      "MOT API not configured",
      `Missing environment variable(s): ${missing.join(
        ", "
      )}. Add the DVSA MOT History API credentials to enable MOT lookups.`,
      "MOT_CONFIG_MISSING"
    );
  }

  return { tokenUrl, clientId, clientSecret, scope, apiKey };
}

async function requestAccessToken(config) {
  let response;
  try {
    response = await fetch(config.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: config.clientId,
        client_secret: config.clientSecret,
        scope: config.scope,
      }),
    });
  } catch (error) {
    throw new MotApiError(
      502,
      "MOT API unreachable",
      "Could not reach the DVSA authentication service. Please try again.",
      "MOT_TOKEN_NETWORK"
    );
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.access_token) {
    throw new MotApiError(
      502,
      "MOT authentication failed",
      payload.error_description ||
        payload.error ||
        "The DVSA MOT History API rejected the configured credentials.",
      "MOT_AUTH_FAILED"
    );
  }

  cachedToken = payload.access_token;
  const expiresInMs = Number(payload.expires_in || 3599) * 1000;
  cachedTokenExpiresAt =
    Date.now() + Math.max(expiresInMs - TOKEN_REFRESH_BUFFER_MS, 0);

  return cachedToken;
}

async function getAccessToken(config) {
  if (cachedToken && Date.now() < cachedTokenExpiresAt) {
    return cachedToken;
  }

  if (!tokenRequest) {
    tokenRequest = requestAccessToken(config).finally(() => {
      tokenRequest = null;
    });
  }

  return tokenRequest;
}

export async function fetchMotHistory(registrationNumber) {
  const registration = String(registrationNumber || "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "");

  if (!registration) {
    throw new MotApiError(
      400,
      "Registration required",
      "Provide a vehicle registration number.",
      "MOT_REG_MISSING"
    );
  }

  // readConfig throws when credentials are absent, which keeps the secret
  // handling entirely server-side.
  const config = readConfig();
  const token = await getAccessToken(config);

  const url = `${MOT_BASE_URL}/v1/trade/vehicles/registration/${encodeURIComponent(
    registration
  )}`;

  let response;
  try {
    response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-API-Key": config.apiKey,
        Accept: "application/json",
      },
    });
  } catch (error) {
    throw new MotApiError(
      502,
      "MOT API unreachable",
      "Could not reach the DVSA MOT History API. Please try again.",
      "MOT_NETWORK"
    );
  }

  const payload = await response.json().catch(() => null);

  if (response.ok) {
    return payload;
  }

  if (response.status === 401 || response.status === 403) {
    // Drop the cached token so the next request fetches a fresh one.
    cachedToken = null;
    cachedTokenExpiresAt = 0;
    throw new MotApiError(
      502,
      "MOT authentication failed",
      "The DVSA MOT History API rejected the access token or API key.",
      "MOT_UNAUTHORISED"
    );
  }

  if (response.status === 404) {
    throw new MotApiError(
      404,
      "No MOT history found",
      `No MOT history was found for ${registration}.`,
      "MOT_NOT_FOUND"
    );
  }

  if (response.status === 429) {
    throw new MotApiError(
      429,
      "MOT API rate limit reached",
      "Too many MOT lookups. Please try again shortly.",
      "MOT_RATE_LIMITED"
    );
  }

  const detail =
    payload?.errors?.[0]?.detail ||
    payload?.errors?.[0]?.title ||
    payload?.message ||
    "The DVSA MOT History API returned an unexpected response.";

  throw new MotApiError(
    response.status || 502,
    "MOT lookup failed",
    detail,
    "MOT_LOOKUP_FAILED"
  );
}
