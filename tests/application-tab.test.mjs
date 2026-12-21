import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");

test("team application tab is marked as coming soon and unavailable", () => {
    const applicationTab = html.match(/<button\b[^>]*id="teamApplicationTab"[^>]*>[\s\S]*?<\/button>/)?.[0];

    assert.ok(applicationTab);
    assert.match(applicationTab, /\sdisabled(?:\s|>)/);
    assert.match(applicationTab, /قريبًا/);
    assert.match(app, /querySelectorAll\("\.contact-tab:not\(:disabled\)"\)/);
});