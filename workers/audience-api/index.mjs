import {fetchAudienceCounts} from "../../scripts/audience-api.mjs";

const ALLOWED_ORIGINS = new Set([
    "https://barmajaa.github.io",
    "http://localhost:8000",
    "http://127.0.0.1:8000"
]);
const CACHE_TTL_SECONDS = 300;
const REQUIRED_COUNT_KEYS = ["github", "telegramChannel", "telegramGroup", "youtube"];

function hasCompleteCounts(counts) {
    return REQUIRED_COUNT_KEYS.every(key => Number.isSafeInteger(counts?.[key]) && counts[key] >= 0);
}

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

function createCacheKey(request) {
    const url = new URL(request.url);
    return new Request(new URL("/counts", url.origin));
}

export function createAudienceHandler({fetchCounts = fetchAudienceCounts, cache} = {}) {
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

        const responseCache = cache ?? globalThis.caches?.default;
        const cacheKey = createCacheKey(request);
        try {
            if (responseCache) {
                try {
                    const cachedResponse = await responseCache.match(cacheKey);
                    if (cachedResponse) {
                        const cachedBody = await cachedResponse.clone().json().catch(() => null);
                        if (hasCompleteCounts(cachedBody?.counts)) return addCorsHeaders(cachedResponse, origin);
                    }
                } catch {
                    // Continue to the platform APIs if the edge cache is unavailable.
                }
            }

            const counts = await fetchCounts(globalThis.fetch, env);
            const complete = hasCompleteCounts(counts);
            const response = jsonResponse(200, {counts}, {
                "Cache-Control": complete ? `public, max-age=${CACHE_TTL_SECONDS}` : "no-store"
            });
            if (complete && responseCache) {
                try {
                    await responseCache.put(cacheKey, response.clone());
                } catch {
                    // Serving counts should not depend on cache availability.
                }
            }
            return addCorsHeaders(response, origin);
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