import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {gotoSection, resolveInitialSection} from "../js/navigation.js";

const app = await readFile(new URL("../js/app.js", import.meta.url), "utf8");
const componentStyles = await readFile(new URL("../css/components.css", import.meta.url), "utf8");
const responsiveStyles = await readFile(new URL("../css/responsive.css", import.meta.url), "utf8");

test("project card hashes resolve to the projects section", () => {
    const sectionIds = ["home", "projects", "skills"];

    assert.equal(resolveInitialSection("project-munazzim-meem-alef", sectionIds), "projects");
    assert.equal(resolveInitialSection("projects", sectionIds), "projects");
    assert.equal(resolveInitialSection("unknown", sectionIds), "home");
});

test("returning to a project scrolls to the card without starting a competing top scroll", () => {
    const originalWindow = globalThis.window;
    const originalDocument = globalThis.document;
    const originalRequestAnimationFrame = globalThis.requestAnimationFrame;
    const scrollCalls = [];
    const projectCard = {scrollIntoView: options => scrollCalls.push(options)};
    const section = {
        classList: {add() {}, remove() {}},
        querySelectorAll() { return []; }
    };
    globalThis.window = {scrollTo: () => scrollCalls.push("top")};
    globalThis.requestAnimationFrame = callback => callback();
    globalThis.document = {
        querySelectorAll() { return []; },
        querySelector() { return null; },
        getElementById(id) { return id === "projects" ? section : null; }
    };

    try {
        gotoSection("projects", projectCard);

        assert.deepEqual(scrollCalls, [{behavior: "smooth", block: "start"}]);
        assert.match(app, /gotoSection\(name, scrollTargetId \? document\.getElementById\(scrollTargetId\) : null\)/);
        assert.match(app, /navigateToSection\(section, initialHash\.startsWith\("project-"\) \? initialHash : null\)/);
        assert.match(componentStyles, /\.project-card\s*\{[^}]*scroll-margin-top:\s*90px;/s);
        assert.match(responsiveStyles, /@media \(max-width: 700px\)[\s\S]*?\.project-card\s*\{[^}]*scroll-margin-top:\s*150px;/);
    } finally {
        if (originalWindow === undefined) delete globalThis.window;
        else globalThis.window = originalWindow;
        if (originalRequestAnimationFrame === undefined) delete globalThis.requestAnimationFrame;
        else globalThis.requestAnimationFrame = originalRequestAnimationFrame;
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
    }
});