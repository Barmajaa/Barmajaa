import {createServer} from "node:http";
import {resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {fetchAudienceCounts} from "./audience-api.mjs";

const HOST = "127.0.0.1";
const PORT = 3001;
const LOCAL_HOSTNAMES = new Set(["localhost", "127.0.0.1"]);

function isLocalOrigin(origin) {
    try {
        const url = new URL(origin);
        return (url.protocol === "http:" || url.protocol === "https:") &&
            LOCAL_HOSTNAMES.has(url.hostname) && url.origin === origin;
    } catch {
        return false;
    }
}

function sendJson(response, statusCode, body) {
    response.writeHead(statusCode, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff"
    });
    response.end(JSON.stringify(body));
}

export function createAudienceServer(fetchCounts = fetchAudienceCounts) {
    return createServer(async (request, response) => {
        const origin = request.headers.origin;
        if (origin && !isLocalOrigin(origin)) {
            sendJson(response, 403, {error: "Forbidden."});
            return;
        }
        if (origin) {
            response.setHeader("Access-Control-Allow-Origin", origin);
            response.setHeader("Vary", "Origin");
        }

        if (request.method === "OPTIONS") {
            response.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
            response.writeHead(204);
            response.end();
            return;
        }

        const pathname = new URL(request.url ?? "/", `http://${HOST}`).pathname;
        if (request.method !== "GET" || pathname !== "/counts") {
            sendJson(response, 404, {error: "Not found."});
            return;
        }

        try {
            sendJson(response, 200, {counts: await fetchCounts()});
        } catch {
            sendJson(response, 502, {error: "Audience counts are unavailable."});
        }
    });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    createAudienceServer().listen(PORT, HOST, () => {
        console.log(`Local audience API listening on http://${HOST}:${PORT}/counts`);
    });
}