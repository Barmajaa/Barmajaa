import test from "node:test";
import assert from "node:assert/strict";
import {renderContacts} from "../js/ui.js";
import {refreshAudienceCounts} from "../js/audience.js";

test("renders live audience-count placeholders beside public social links", () => {
    const container = {innerHTML: ""};
    globalThis.document = {
        getElementById(id) {
            return id === "contactLinks" ? container : null;
        }
    };

    try {
        renderContacts();

        assert.match(container.innerHTML, /data-audience-count="github"/);
        assert.match(container.innerHTML, /data-audience-count="telegramChannel"/);
        assert.match(container.innerHTML, /data-audience-count="telegramGroup"/);
        assert.match(container.innerHTML, /data-audience-count="youtube"/);
        assert.match(container.innerHTML, /جارٍ تحميل العدد/);
        assert.doesNotMatch(container.innerHTML, /٤٬٣٧٨ مشترك|٣٤٧ عضو|٥٨ مشترك/);
        const privateContact = container.innerHTML.match(/<div class="contact-group-item">\s*<div class="contact-label">خاص<\/div>[\s\S]*?<\/div>\s*<\/div>/)?.[0];
        assert.ok(privateContact);
        assert.doesNotMatch(privateContact, /contact-audience/);
    } finally {
        delete globalThis.document;
    }
});

test("renders audience counts fetched from the configured API", async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const elements = [
        {dataset: {audienceCount: "github", audienceLabel: "متابع"}, textContent: "جارٍ تحميل العدد..."},
        {dataset: {audienceCount: "youtube", audienceLabel: "مشترك"}, textContent: "جارٍ تحميل العدد..."}
    ];
    globalThis.document = {querySelectorAll: () => elements};
    globalThis.fetch = async (url, options) => {
        assert.equal(url, "https://audience-api.example.com/counts");
        assert.equal(options, undefined);
        return {ok: true, json: async () => ({counts: {github: 7890}})};
    };

    try {
        await refreshAudienceCounts("https://audience-api.example.com/counts");

        assert.equal(elements[0].textContent, "٧٬٨٩٠ متابع");
        assert.equal(elements[1].textContent, "غير متاح حاليًا");
    } finally {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalFetch === undefined) delete globalThis.fetch;
        else globalThis.fetch = originalFetch;
    }
});

test("uses the configured API endpoint for audience counts", async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const elements = [
        {dataset: {audienceCount: "github", audienceLabel: "متابع"}, textContent: "جارٍ تحميل العدد..."}
    ];
    globalThis.document = {querySelectorAll: () => elements};
    globalThis.fetch = async (url, options) => {
        assert.equal(url, "https://barmajaa-audience-api.barmajaa.workers.dev/counts");
        assert.equal(options, undefined);
        return {ok: true, json: async () => ({counts: {github: 7890}, updatedAt: "2026-12-28T00:00:00.000Z"})};
    };

    try {
        await refreshAudienceCounts();
        assert.equal(elements[0].textContent, "٧٬٨٩٠ متابع");
    } finally {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalFetch === undefined) delete globalThis.fetch;
        else globalThis.fetch = originalFetch;
    }
});

test("uses the local audience API on localhost when explicitly selected", async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const originalLocation = globalThis.location;
    const element = {dataset: {audienceCount: "github", audienceLabel: "متابع"}, textContent: "جارٍ تحميل العدد..."};
    globalThis.document = {querySelectorAll: () => [element]};
    globalThis.location = {hostname: "localhost"};
    globalThis.fetch = async url => {
        assert.equal(url, "http://127.0.0.1:3001/counts");
        return {ok: true, json: async () => ({counts: {github: 7890}})};
    };

    try {
        await refreshAudienceCounts("http://127.0.0.1:3001/counts");
        assert.equal(element.textContent, "٧٬٨٩٠ متابع");
    } finally {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalFetch === undefined) delete globalThis.fetch;
        else globalThis.fetch = originalFetch;
        if (originalLocation === undefined) delete globalThis.location;
        else globalThis.location = originalLocation;
    }
});

test("shows unavailable when the local API fails", async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const originalLocation = globalThis.location;
    const element = {dataset: {audienceCount: "github", audienceLabel: "متابع"}, textContent: "جارٍ تحميل العدد..."};
    const requests = [];
    globalThis.document = {querySelectorAll: () => [element]};
    globalThis.location = {hostname: "localhost"};
    globalThis.fetch = async url => {
        requests.push(url);
        return {ok: false};
    };

    try {
        await refreshAudienceCounts("http://127.0.0.1:3001/counts");
        assert.equal(element.textContent, "تعذر تحديث العدد");
        assert.deepEqual(requests, ["http://127.0.0.1:3001/counts"]);
    } finally {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalFetch === undefined) delete globalThis.fetch;
        else globalThis.fetch = originalFetch;
        if (originalLocation === undefined) delete globalThis.location;
        else globalThis.location = originalLocation;
    }
});

test("shows unavailable without requesting a snapshot when no API URL is supplied", async () => {
    const originalDocument = globalThis.document;
    const originalFetch = globalThis.fetch;
    const element = {dataset: {audienceCount: "github", audienceLabel: "متابع"}, textContent: "جارٍ تحميل العدد..."};
    globalThis.document = {querySelectorAll: () => [element]};
    let requestCount = 0;
    globalThis.fetch = async () => {
        requestCount++;
        return {ok: false};
    };

    try {
        await refreshAudienceCounts("");
        assert.equal(element.textContent, "تعذر تحديث العدد");
        assert.equal(requestCount, 0);
    } finally {
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalFetch === undefined) delete globalThis.fetch;
        else globalThis.fetch = originalFetch;
    }
});