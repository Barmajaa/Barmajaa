import test from "node:test";
import assert from "node:assert/strict";
import {createAudienceServer} from "../scripts/audience-server.mjs";

async function withAudienceServer(fetchCounts, run) {
    const server = createAudienceServer(fetchCounts);
    await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
    });

    try {
        await run(server.address().port);
    } finally {
        await new Promise((resolve, reject) => {
            server.close(error => error ? reject(error) : resolve());
        });
    }
}

test("serves fresh counts to a localhost page without caching them", async () => {
    const counts = {github: 4, telegramChannel: 4378, telegramGroup: 347, youtube: 58};

    await withAudienceServer(async () => counts, async port => {
        const response = await fetch(`http://127.0.0.1:${port}/counts`, {
            headers: {Origin: "http://localhost:8000"}
        });

        assert.equal(response.status, 200);
        assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:8000");
        assert.equal(response.headers.get("cache-control"), "no-store");
        assert.deepEqual(await response.json(), {counts});
    });
});

test("rejects non-local browser origins without querying platform APIs", async () => {
    let requestedCounts = false;

    await withAudienceServer(async () => {
        requestedCounts = true;
        return {};
    }, async port => {
        const response = await fetch(`http://127.0.0.1:${port}/counts`, {
            headers: {Origin: "https://example.com"}
        });

        assert.equal(response.status, 403);
        assert.equal(requestedCounts, false);
    });
});

test("does not expose provider errors when a platform request fails", async () => {
    await withAudienceServer(async () => {
        throw new Error("sensitive-provider-detail");
    }, async port => {
        const response = await fetch(`http://127.0.0.1:${port}/counts`);
        const body = await response.text();

        assert.equal(response.status, 502);
        assert.match(body, /Audience counts are unavailable/);
        assert.doesNotMatch(body, /sensitive-provider-detail/);
    });
});