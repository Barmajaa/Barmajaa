import test from "node:test";
import assert from "node:assert/strict";
import {fetchAudienceCounts} from "../scripts/audience-api.mjs";

test("fetches audience counts from the official platform APIs", async () => {
    const requests = [];
    const fetchImpl = async value => {
        const url = new URL(value);
        requests.push(url);
        if (url.hostname === "api.github.com") return {ok: true, json: async () => ({followers: 4})};
        if (url.hostname === "api.telegram.org") {
            const count = url.searchParams.get("chat_id") === "@Barmajaa" ? 4378 : 347;
            return {ok: true, json: async () => ({ok: true, result: count})};
        }
        if (url.hostname === "www.googleapis.com") {
            assert.equal(url.searchParams.get("forHandle"), "@Barmajaa");
            assert.equal(url.searchParams.get("part"), "statistics");
            return {ok: true, json: async () => ({items: [{statistics: {subscriberCount: "58"}}]})};
        }
        throw new Error(`Unexpected API host: ${url.hostname}`);
    };

    const counts = await fetchAudienceCounts(fetchImpl, {
        TELEGRAM_BOT_TOKEN: "test-token",
        YOUTUBE_API_KEY: "test-key"
    });

    assert.deepEqual(counts, {github: 4, telegramChannel: 4378, telegramGroup: 347, youtube: 58});
    assert.equal(requests.length, 4);
});

test("requires platform credentials before making requests", async () => {
    let requested = false;
    await assert.rejects(
        fetchAudienceCounts(async () => {
            requested = true;
        }, {}),
        /TELEGRAM_BOT_TOKEN and YOUTUBE_API_KEY are required/
    );
    assert.equal(requested, false);
});

test("rejects counts when Telegram does not authorize the bot", async () => {
    const fetchImpl = async value => {
        const url = new URL(value);
        if (url.hostname === "api.github.com") return {ok: true, json: async () => ({followers: 4})};
        if (url.hostname === "api.telegram.org") return {ok: true, json: async () => ({ok: false})};
        return {ok: true, json: async () => ({items: [{statistics: {subscriberCount: "58"}}]})};
    };

    await assert.rejects(
        fetchAudienceCounts(fetchImpl, {TELEGRAM_BOT_TOKEN: "test-token", YOUTUBE_API_KEY: "test-key"}),
        /Telegram could not read/
    );
});