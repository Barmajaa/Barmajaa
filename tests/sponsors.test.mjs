import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {data as siteData} from "../js/data.js";
import {renderSponsors} from "../js/ui.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");
const ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
const componentStyles = await readFile(new URL("../css/components.css", import.meta.url), "utf8");
const responsiveStyles = await readFile(new URL("../css/responsive.css", import.meta.url), "utf8");

test("sponsors section is reachable from navigation and offers a contact route", () => {
    assert.match(html, /<a class="nav-btn" href="#sponsors" data-section="sponsors">الرعاة<\/a>/);
    assert.match(html, /<section id="sponsors" class="page-section"[\s\S]*?الرعاة والداعمون[\s\S]*?mailto:barmajaa\.tech@gmail\.com/);
    assert.ok(html.indexOf('<section id="projects"') < html.indexOf('<section id="sponsors"'));
    assert.ok(html.indexOf('<section id="sponsors"') < html.indexOf('<section id="posts"'));
});

test("sponsor cards are rendered from data and initialized when the section opens", () => {
    assert.deepEqual(siteData.sponsors, []);
    assert.match(ui, /export function renderSponsors\(\)/);
    assert.match(app, /import\s*\{[^}]*renderSponsors[^}]*\}\s*from\s*['"]\.\/ui\.js['"]/);
    assert.match(app, /sponsors:\s*renderSponsors/);
});

test("sponsor section styling includes mobile layout support", () => {
    assert.match(componentStyles, /\.sponsors-grid\s*\{/);
    assert.match(componentStyles, /\.sponsor-card\s*\{/);
    assert.match(responsiveStyles, /@media \(max-width: 700px\)[\s\S]*?\.sponsor-invitation/);
});

test("sponsor renderer handles the empty state and safely renders sponsor details", () => {
    const originalDocument = globalThis.document;
    const originalSponsors = siteData.sponsors;
    const container = {innerHTML: ""};
    globalThis.document = {
        getElementById(id) {
            return id === "sponsorsContainer" ? container : null;
        }
    };

    try {
        siteData.sponsors = [];
        renderSponsors();
        assert.match(container.innerHTML, /لا توجد جهات راعية معلنة حاليًا/);

        siteData.sponsors = [
            {name: "<جهة راعية>", description: "<img src=x onerror=alert(1)>", website: "javascript:alert(1)"},
            {name: "جهة أخرى", website: "https://example.com"}
        ];
        renderSponsors();
        assert.match(container.innerHTML, /&lt;جهة راعية&gt;/);
        assert.match(container.innerHTML, /&lt;img src=x onerror=alert\(1\)&gt;/);
        assert.doesNotMatch(container.innerHTML, /href="javascript:/);
        assert.match(container.innerHTML, /href="https:\/\/example\.com"/);
    } finally {
        siteData.sponsors = originalSponsors;
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
    }
});