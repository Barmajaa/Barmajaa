import {fetchAudienceCounts} from "../../scripts/audience-api.mjs";

const ALLOWED_ORIGINS = new Set([
    "https://barmajaa.github.io",
    "http://localhost:8000",
    "http://127.0.0.1:8000"
]);

function jsonResponse(status, body, headers = {}) {
    return new Response(JSON.stringify(body), {
        status,
        headers: {
            "Cache-Control": "no-store",
            "Content-Type": "application/json; charset=utf-8",
            "X-Content-Type-Options": "nosniff",
            ...headers
        }
    });
}

function addCorsHeaders(response, origin) {
    if (!origin) return response;

    const headers = new Headers(response.headers);
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Vary", "Origin");
    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
    });
}

export function createAudienceHandler({fetchCounts = fetchAudienceCounts} = {}) {
    return async (request, env = {}) => {
        const origin = request.headers.get("Origin");
        if (origin && !ALLOWED_ORIGINS.has(origin)) {
            return jsonResponse(403, {error: "Forbidden."});
        }

        if (request.method === "OPTIONS") {
            const headers = new Headers({
                "Access-Control-Allow-Methods": "GET, OPTIONS",
                "Cache-Control": "no-store"
            });
            if (origin) {
                headers.set("Access-Control-Allow-Origin", origin);
                headers.set("Access-Control-Max-Age", "86400");
                headers.set("Vary", "Origin");
            }
            return new Response(null, {status: 204, headers});
        }

        const url = new URL(request.url);
        if (request.method !== "GET" || url.pathname !== "/counts") {
            return addCorsHeaders(jsonResponse(404, {error: "Not found."}), origin);
        }

        try {
            const counts = await fetchCounts(globalThis.fetch, env);
            return addCorsHeaders(jsonResponse(200, {counts}), origin);
        } catch {
            return addCorsHeaders(jsonResponse(502, {error: "Audience counts are unavailable."}), origin);
        }
    };
}

const handleAudienceRequest = createAudienceHandler();

export default {
    fetch(request, env) {
        return handleAudienceRequest(request, env);
    }
};