import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {data} from "../js/data.js";
import {initializeProjectMediaLoading} from "../js/media-loading.js";
import {renderProjectDetails} from "../js/project-details.js";

const ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
const componentStyles = await readFile(new URL("../css/components.css", import.meta.url), "utf8");

function createImage(complete = false) {
    const listeners = new Map();
    const classes = new Set(["is-loading"]);
    const stage = {classList: {remove: name => classes.delete(name)}, classes};
    return {
        complete,
        listeners,
        stage,
        closest: () => stage,
        addEventListener: (name, callback) => listeners.set(name, callback)
    };
}

test("project card and detail images include an accessible loading indicator", () => {
    const details = renderProjectDetails(data.projects[0]);

    assert.match(ui, /project-media-image-stage is-loading/);
    assert.match(ui, /data-project-media-image/);
    assert.match(details, /class="project-media-image-stage is-loading project-preview-stage"/);
    assert.match(details, /class="project-media-loading" role="status" aria-label="جارٍ تحميل الصورة"><span class="project-media-loading-label">جارٍ تحميل الصورة<\/span><span class="project-media-loading-blocks" aria-hidden="true">/);
    assert.match(ui, /class="project-media-loading-blocks" aria-hidden="true"><span class="project-media-loading-block"><\/span><span class="project-media-loading-block"><\/span><span class="project-media-loading-block"><\/span>/);
    assert.match(componentStyles, /\.project-media-image-stage:not\(\.is-loading\) > \.project-media-loading\s*\{/);
});

test("project image loading indicator pulses three theme-colored rectangular blocks in sequence", () => {
    assert.match(componentStyles, /\.project-media-loading\s*\{[^}]*inset:\s*auto 0 0[^}]*justify-content:\s*space-between[^}]*width:\s*100%[^}]*border-block-start:\s*1px solid var\(--border\)[^}]*border-radius:\s*0[^}]*background:\s*rgba\(17, 17, 17, 0\.9\)[^}]*color:\s*var\(--text\)/s);
    assert.match(componentStyles, /\.project-media-loading\s*\{[^}]*font-family:\s*"RooyinFree", serif/s);
    assert.match(componentStyles, /\.project-media-loading-block\s*\{[^}]*width:\s*5px[^}]*height:\s*7px[^}]*background:\s*var\(--border\)[^}]*project-media-loading-block-pulse 900ms ease-in-out infinite/s);
    assert.match(componentStyles, /\.project-media-loading-block:nth-child\(2\)\s*\{\s*animation-delay:\s*150ms;/);
    assert.match(componentStyles, /\.project-media-loading-block:nth-child\(3\)\s*\{\s*animation-delay:\s*300ms;/);
    assert.match(componentStyles, /@keyframes project-media-loading-block-pulse\s*\{[\s\S]*?35%, 60%\s*\{\s*background:\s*var\(--accent\);\s*opacity:\s*1;/);
    assert.doesNotMatch(componentStyles, /project-media-loading-fill|project-media-loading-steps|project-media-loading-glide/);
    assert.doesNotMatch(componentStyles, /\.project-media-loading(?:-block)?\s*\{[^}]*border-radius:\s*(?:50%|999px)/s);
    assert.doesNotMatch(componentStyles, /\.project-media-loading\s*\{[^}]*backdrop-filter|\.project-media-loading(?:-block)?\s*\{[^}]*box-shadow/s);
    assert.match(componentStyles, /\.project-media-loading-label\s*\{[^}]*font-size:\s*13px[^}]*line-height:\s*1\.7/s);
    assert.match(componentStyles, /@media \(prefers-reduced-motion:\s*reduce\)\s*\{\s*\.project-media-loading-block\s*\{\s*animation:\s*none;\s*background:\s*var\(--accent\);\s*opacity:\s*1;/);
    assert.doesNotMatch(componentStyles, /rgba\(205, 176, 112|#e2c47d|#eadbb5/);
});

test("project image loading indicators remain visible briefly after load or error", async () => {
    const loadedImage = createImage();
    const failedImage = createImage();
    const container = {querySelectorAll: () => [loadedImage, failedImage]};

    initializeProjectMediaLoading(container, {minimumDisplayMs: 20});
    loadedImage.listeners.get("load")();
    failedImage.listeners.get("error")();

    assert.equal(loadedImage.stage.classes.has("is-loading"), true);
    assert.equal(failedImage.stage.classes.has("is-loading"), true);
    await new Promise(resolve => setTimeout(resolve, 30));
    assert.equal(loadedImage.stage.classes.has("is-loading"), false);
    assert.equal(failedImage.stage.classes.has("is-loading"), false);
});

test("cached project images show the simulated loading indicator before it disappears", async () => {
    const cachedImage = createImage(true);

    initializeProjectMediaLoading({querySelectorAll: () => [cachedImage]}, {minimumDisplayMs: 20});

    assert.equal(cachedImage.stage.classes.has("is-loading"), true);
    await new Promise(resolve => setTimeout(resolve, 30));
    assert.equal(cachedImage.stage.classes.has("is-loading"), false);
});