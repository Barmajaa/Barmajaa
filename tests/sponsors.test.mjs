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

test("sponsor list is empty by default and initializes when the section opens", () => {
    assert.deepEqual(siteData.sponsors, []);
    assert.doesNotMatch(html, /نماذج تجريبية|مساهم فردي \(نموذج\)|شركة تقنية \(نموذج\)|مبادرة مجتمعية \(نموذج\)/);
    assert.match(ui, /export function renderSponsors\(\)/);
    assert.match(app, /import\s*\{[^}]*renderSponsors[^}]*\}\s*from\s*['"]\.\/ui\.js['"]/);
    assert.match(app, /sponsors:\s*renderSponsors/);
});

test("sponsor section styling includes mobile layout support", () => {
    assert.match(componentStyles, /\.sponsors-grid\s*\{/);
    assert.match(componentStyles, /\.sponsor-card\s*\{/);
    assert.match(responsiveStyles, /@media \(max-width: 700px\)[\s\S]*?\.sponsor-invitation/);
});

test("sponsor section has a branded partnership introduction without a fake sponsor mark", () => {
    assert.match(html, /class="sponsors-hero"[\s\S]*?class="sponsors-art" aria-hidden="true"/);
    assert.match(html, /class="sponsors-art-exhibit"[\s\S]*?class="sponsors-art-exhibit-header"[\s\S]*?برمجة · شراكات[\s\S]*?مساحة تتسع للأثر[\s\S]*?ملف ٠١[\s\S]*?class="sponsors-art-bridge-scene"[\s\S]*?الطرف الأول[\s\S]*?فريق برمجة[\s\S]*?class="sponsors-art-bridge-joint">معًا[\s\S]*?الطرف الثاني[\s\S]*?شريك الرؤية[\s\S]*?class="sponsors-art-exhibit-footer"[\s\S]*?ثقة متبادلة[\s\S]*?أثر يتجاوز الفكرة/);
    assert.doesNotMatch(html, /sponsors-art-map|sponsors-art-brief|sponsors-art-editorial|sponsors-art-profile|sponsors-art-console|sponsors-art-progress|sponsors-art-pass|sponsors-art-barcode|sponsors-art-poster|sponsors-art-message|sponsors-art-word|sponsors-art-footer-rule|sponsors-art-bridge-heading|sponsors-art-bridge-outcome/);
    assert.match(html, /لا نعلن عن أي جهة إلا بعد اعتماد الشراكة/);
    assert.match(html, /class="sponsors-impact-heading"[\s\S]*?الشراكة تصنع فرقًا ملموسًا[\s\S]*?class="sponsors-impact-summary"/);
    assert.match(html, /أفكار تنطلق[\s\S]*?خبرات تتكامل[\s\S]*?أثر يصل أبعد/);
    assert.match(html, /class="sponsors-board"[\s\S]*?id="sponsorsContainer"/);
    assert.match(componentStyles, /\.sponsors-art\s*\{[\s\S]*?linear-gradient\(145deg, var\(--bg3\), var\(--bg2\) 58%, var\(--bg3\)\)[\s\S]*?box-shadow:\s*5px 5px 0 var\(--accent-dim\)/);
    assert.match(componentStyles, /\.sponsors-art-exhibit\s*\{[\s\S]*?grid-template-rows:\s*auto minmax\(0, 1fr\) auto/);
    assert.match(componentStyles, /\.sponsors-art-exhibit-header\s*\{[\s\S]*?border-block-end:\s*1px solid var\(--border\)/);
    assert.match(componentStyles, /\.sponsors-art-exhibit-footer\s*\{[\s\S]*?grid-template-columns:\s*1fr 24px 1fr[\s\S]*?border-block-start:\s*1px solid var\(--border\)/);
    assert.match(componentStyles, /\.sponsors-art-bridge-scene\s*\{[^}]*border:\s*1px solid var\(--border\)[^}]*border-block-start:\s*3px solid var\(--accent\)[^}]*background:\s*linear-gradient\(135deg, var\(--bg3\), var\(--bg2\) 60%\)[^}]*box-shadow:\s*5px 5px 0 var\(--accent-dim\)/);
    assert.match(componentStyles, /\.sponsors-art-bridge-scene::before\s*\{[\s\S]*?background:\s*var\(--accent\)[\s\S]*?box-shadow:\s*0 4px 0 var\(--accent-dim\)/);
    assert.match(componentStyles, /\.sponsors-art-bridge-joint\s*\{[\s\S]*?box-shadow:\s*4px 4px 0 var\(--accent-dim\)/);
    assert.doesNotMatch(componentStyles, /sponsors-art-diagram|sponsors-art-pillar|sponsors-art-panel|sponsors-art-orbit|sponsors-art-node|sponsors-art-core|sponsors-art-breathe|sponsors-art-console|sponsors-art-progress|sponsors-art-pass|sponsors-art-barcode|@keyframes\s+sponsors-art-/);
    assert.doesNotMatch(componentStyles, /\.sponsors-art-[\w-]+\s*\{[^}]*animation\s*:/);
    assert.match(responsiveStyles, /\.sponsors-art\s*\{[\s\S]*?min-height:\s*205px/);
    assert.match(responsiveStyles, /\.sponsors-art-exhibit\s*\{[\s\S]*?min-height:\s*180px/);
    assert.match(responsiveStyles, /\.sponsors-art-exhibit-footer\s*\{[\s\S]*?grid-template-columns:\s*1fr 18px 1fr/);
    assert.match(responsiveStyles, /\.sponsors-art-bridge-scene\s*\{[\s\S]*?grid-template-columns:\s*minmax\(0, 1fr\) 40px minmax\(0, 1fr\)[\s\S]*?min-height:\s*104px[\s\S]*?padding:\s*9px 7px/);
    assert.match(responsiveStyles, /\.sponsors-art-bridge-joint\s*\{[\s\S]*?width:\s*40px[\s\S]*?height:\s*40px/);
    assert.match(componentStyles, /\.sponsors-impact-list::before\s*\{[\s\S]*?background:\s*linear-gradient\(var\(--accent\), var\(--border\)\)/);
    assert.match(componentStyles, /\.sponsors-impact-item > div\s*\{[\s\S]*?border-block-end:\s*1px solid var\(--border\)/);
    assert.match(componentStyles, /\.sponsors-impact-number\s*\{[\s\S]*?border:\s*1px solid var\(--accent\)/);
    assert.match(componentStyles, /\.sponsor-empty\s*\{[\s\S]*?justify-items:\s*start/);
    assert.match(responsiveStyles, /\.sponsors-impact-list\s*\{\s*grid-template-columns:\s*1fr;/);
    assert.match(componentStyles, /\.sponsor-empty\s*\{[\s\S]*?text-align:\s*start/);
    assert.doesNotMatch(ui, /sponsor-empty-mark/);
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