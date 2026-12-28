import test from "node:test";
import assert from "node:assert/strict";
import {createAudienceHandler} from "../workers/audience-api/index.mjs";

const endpoint = "https://barmajaa-audience-api.example.workers.dev/counts";
const counts = {github: 4, telegramChannel: 4378, telegramGroup: 347, youtube: 58};

function createMemoryCache() {
    const entries = new Map();
    return {
        async match(request) {
            return entries.get(request.url)?.clone();
        },
        async put(request, response) {
            entries.set(request.url, response.clone());
        }
    };
}

test("fetches fresh counts on every request instead of serving cached counts", async () => {
    const storedCache = createMemoryCache();
    await storedCache.put(new Request(endpoint), new Response(JSON.stringify({counts: {
        github: 3,
        telegramChannel: 4377,
        telegramGroup: 346,
        youtube: 57
    }})));
    let cacheAccessCount = 0;
    const cache = {
        async match(request) {
            cacheAccessCount++;
            return storedCache.match(request);
        },
        async put(request, response) {
            cacheAccessCount++;
            return storedCache.put(request, response);
        }
    };
    let fetchCount = 0;
    const handler = createAudienceHandler({
        cache,
        fetchCounts: async () => {
            fetchCount++;
            return {...counts, github: counts.github + fetchCount};
        }
    });

    const firstResponse = await handler(new Request(endpoint, {
        headers: {Origin: "https://barmajaa.github.io"}
    }));
    const secondResponse = await handler(new Request(`${endpoint}?cache-bust=1`, {
        headers: {Origin: "https://barmajaa.github.io"}
    }));

    assert.equal(firstResponse.status, 200);
    assert.equal(firstResponse.headers.get("access-control-allow-origin"), "https://barmajaa.github.io");
    assert.equal(firstResponse.headers.get("cache-control"), "no-store");
    assert.equal(secondResponse.headers.get("cache-control"), "no-store");
    assert.deepEqual(await firstResponse.json(), {counts: {...counts, github: 5}});
    assert.deepEqual(await secondResponse.json(), {counts: {...counts, github: 6}});
    assert.equal(fetchCount, 2);
    assert.equal(cacheAccessCount, 0);
});

test("does not cache incomplete counts", async () => {
    let fetchCount = 0;
    const handler = createAudienceHandler({
        cache: createMemoryCache(),
        fetchCounts: async () => {
            fetchCount++;
            return {telegramChannel: 4378, telegramGroup: 347, youtube: 58};
        }
    });

    const firstResponse = await handler(new Request(endpoint));
    const secondResponse = await handler(new Request(endpoint));

    assert.equal(firstResponse.headers.get("cache-control"), "no-store");
    assert.equal(secondResponse.headers.get("cache-control"), "no-store");
    assert.equal(fetchCount, 2);
});

test("rejects an unapproved origin without requesting platform data", async () => {
    let fetchCount = 0;
    const handler = createAudienceHandler({
        fetchCounts: async () => {
            fetchCount++;
            return counts;
        }
    });

    const response = await handler(new Request(endpoint, {
        headers: {Origin: "https://example.com"}
    }));

    assert.equal(response.status, 403);
    assert.equal(fetchCount, 0);
});

test("answers preflight requests without fetching counts", async () => {
    let fetchCount = 0;
    const handler = createAudienceHandler({
        fetchCounts: async () => {
            fetchCount++;
            return counts;
        }
    });

    const response = await handler(new Request(endpoint, {
        method: "OPTIONS",
        headers: {Origin: "https://barmajaa.github.io"}
    }));

    assert.equal(response.status, 204);
    assert.equal(response.headers.get("access-control-allow-methods"), "GET, OPTIONS");
    assert.equal(fetchCount, 0);
});

test("does not expose provider errors or cache failed responses", async () => {
    const cache = createMemoryCache();
    const handler = createAudienceHandler({
        cache,
        fetchCounts: async () => {
            throw new Error("sensitive-provider-detail");
        }
    });

    const response = await handler(new Request(endpoint, {
        headers: {Origin: "https://barmajaa.github.io"}
    }));
    const body = await response.text();

    assert.equal(response.status, 502);
    assert.match(body, /Audience counts are unavailable/);
    assert.doesNotMatch(body, /sensitive-provider-detail/);
    assert.equal(response.headers.get("cache-control"), "no-store");
});

test("rejects paths other than the counts endpoint", async () => {
    const handler = createAudienceHandler({fetchCounts: async () => counts});
    const response = await handler(new Request(`${endpoint}/other`, {
        headers: {Origin: "https://barmajaa.github.io"}
    }));

    assert.equal(response.status, 404);
});