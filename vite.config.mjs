import { defineConfig } from "vite";
import dotenv from "dotenv";
import { fetchMotHistory, MotApiError } from "./server/motHistory.js";

dotenv.config();

function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

// Mirrors the Vercel function in api/mot-history.js so `npm run dev` can use the
// MOT History API without exposing credentials to the browser bundle.
function motHistoryDevApi() {
  return {
    name: "mot-history-dev-api",
    configureServer(server) {
      server.middlewares.use("/api/mot-history", async (req, res) => {
        res.setHeader("Content-Type", "application/json");

        if (req.method !== "POST") {
          res.statusCode = 405;
          res.end(
            JSON.stringify({
              errors: [
                {
                  status: "405",
                  code: "405",
                  title: "Method not allowed",
                  detail: "Use POST to look up MOT history.",
                },
              ],
            })
          );
          return;
        }

        try {
          const raw = await readRequestBody(req);
          const body = raw ? JSON.parse(raw) : {};
          const data = await fetchMotHistory(body.registrationNumber);
          res.statusCode = 200;
          res.end(JSON.stringify(data));
        } catch (error) {
          const isMotError = error instanceof MotApiError;
          const status = isMotError ? error.status : 500;
          const errors = isMotError
            ? error.errors
            : [
                {
                  status: "500",
                  code: "500",
                  title: "Internal Server Error",
                  detail: "Something went wrong while fetching MOT history.",
                },
              ];

          if (!isMotError) {
            console.error("MOT dev API error:", error);
          }

          res.statusCode = status;
          res.end(JSON.stringify({ errors }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [motHistoryDevApi()],
  server: {
    proxy: {
      "/api": {
        target: process.env.VITE_API_URL,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
        configure: (proxy) => {
          proxy.on("proxyReq", (proxyReq, req, res) => {
            console.log(`[Request]\t ${req.method}\t ${req.url}`);
            proxyReq.setHeader("x-api-key", process.env.VITE_API_KEY);
            proxyReq.setHeader("Content-Type", "application/json");
          });
          proxy.on("proxyRes", (proxyRes, req, res) => {
            proxyRes.on("end", () => {
              console.log(
                `[Response]\t ${req.method}\t ${req.url} - Status: ${proxyRes.statusCode}`
              );
            });
          });
        },
      },
    },
  },
});
