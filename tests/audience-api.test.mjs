import test from "node:test";
import assert from "node:assert/strict";
import {fetchAudienceCounts} from "../scripts/audience-api.mjs";

test("fetches audience counts from the official platform APIs", async () => {
    const requests = [];
    let githubOptions;
    const fetchImpl = async (value, options) => {
        const url = new URL(value);
        requests.push(url);
        if (url.hostname === "api.github.com") {
            githubOptions = options;
            return {ok: true, json: async () => ({followers: 4})};
        }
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
    assert.equal(githubOptions.headers["User-Agent"], "Barmajaa-Audience-Counts");
    assert.equal(githubOptions.headers.Accept, "application/vnd.github+json");
    assert.equal(githubOptions.headers["X-GitHub-Api-Version"], "2022-11-28");
});

test("keeps counts from available platforms when GitHub is unavailable", async () => {
    const fetchImpl = async value => {
        const url = new URL(value);
        if (url.hostname === "api.github.com") return {ok: false, status: 403};
        if (url.hostname === "api.telegram.org") {
            const count = url.searchParams.get("chat_id") === "@Barmajaa" ? 4378 : 347;
            return {ok: true, json: async () => ({ok: true, result: count})};
        }
        if (url.hostname === "www.googleapis.com") {
            return {ok: true, json: async () => ({items: [{statistics: {subscriberCount: "58"}}]})};
        }
        throw new Error(`Unexpected API host: ${url.hostname}`);
    };

    const counts = await fetchAudienceCounts(fetchImpl, {
        TELEGRAM_BOT_TOKEN: "test-token",
        YOUTUBE_API_KEY: "test-key"
    });

    assert.deepEqual(counts, {telegramChannel: 4378, telegramGroup: 347, youtube: 58});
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

test("keeps counts from available platforms when Telegram does not authorize the bot", async () => {
    const fetchImpl = async value => {
        const url = new URL(value);
        if (url.hostname === "api.github.com") return {ok: true, json: async () => ({followers: 4})};
        if (url.hostname === "api.telegram.org") return {ok: true, json: async () => ({ok: false})};
        return {ok: true, json: async () => ({items: [{statistics: {subscriberCount: "58"}}]})};
    };

    const counts = await fetchAudienceCounts(fetchImpl, {
        TELEGRAM_BOT_TOKEN: "test-token",
        YOUTUBE_API_KEY: "test-key"
    });

    assert.deepEqual(counts, {github: 4, youtube: 58});
});

test("rejects when all audience platforms are unavailable", async () => {
    await assert.rejects(
        fetchAudienceCounts(async () => ({ok: false, status: 503}), {
            TELEGRAM_BOT_TOKEN: "test-token",
            YOUTUBE_API_KEY: "test-key"
        }),
        /No audience counts are available/
    );
});