import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");
const navigation = await readFile(new URL("../js/navigation.js", import.meta.url), "utf8");
const theme = await readFile(new URL("../js/theme.js", import.meta.url), "utf8");
const baseStyles = await readFile(new URL("../css/base.css", import.meta.url), "utf8");
const data = await readFile(new URL("../js/data.js", import.meta.url), "utf8");
const ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
const projectDetails = await readFile(new URL("../js/project-details.js", import.meta.url), "utf8");
const markdown = await readFile(new URL("../js/markdown.mjs", import.meta.url), "utf8");

test("critical page assets are discovered without chained stylesheet imports", () => {
    for (const stylesheet of ["base", "layout", "components", "responsive"]) {
        assert.match(html, new RegExp(`<link rel="stylesheet" href="css/${stylesheet}\\.css"`));
    }
    assert.match(html, /<link rel="preload" href="fonts\/RooyinFree-Regular\.ttf" as="font"/);
    assert.match(baseStyles, /font-display:\s*swap/);
});

test("the shared site font is scaled up for readable typography", () => {
    assert.match(baseStyles, /@font-face\s*\{[^}]*font-family:\s*"RooyinFree"[^}]*size-adjust:\s*125%/s);
});

test("posts and statistics stay out of the initial JavaScript dependency graph", () => {
    assert.doesNotMatch(app, /import\s+\{[^}]*\}\s+from\s+["']\.\/posts\.js["']/);
    assert.doesNotMatch(app, /import\s+\{[^}]*\}\s+from\s+["']\.\/statistics\.js["']/);
    assert.doesNotMatch(navigation, /import\s+\{[^}]*\}\s+from\s+["']\.\/statistics\.js["']/);
    assert.doesNotMatch(theme, /import\s+\{[^}]*\}\s+from\s+["']\.\/statistics\.js["']/);
    assert.match(app, /import\(["']\.\/posts\.js["']\)/);
    assert.match(navigation, /import\(["']\.\/statistics\.js["']\)/);
});

test("hidden sections are rendered only when they are first visited", () => {
    assert.match(app, /function initializeSection\(name\)/);
    assert.match(app, /if \(renderedSections\.has\(name\)\) return/);
    assert.doesNotMatch(app, /renderProjects\(\);\s*renderTeam\(\);\s*renderSkills\(\);/);
});

test("all project media is requested immediately while image decoding stays asynchronous", () => {
    assert.match(data, /src: "images\/munazzim-meem-alef\/munazzim-meem-alef-preview\.webp"/);
    assert.match(ui, /loading="eager" decoding="async" data-project-image/);
    assert.match(ui, /preload="auto"/);
    assert.doesNotMatch(ui, /loading="lazy"|preload="none"/);
    assert.match(projectDetails, /loading="eager"/);
    assert.match(projectDetails, /preload="auto"/);
    assert.doesNotMatch(projectDetails, /loading="lazy"|preload="metadata"/);
    assert.match(markdown, /loading="eager"/);
});