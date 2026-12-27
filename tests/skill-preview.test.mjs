import test from "node:test";
import assert from "node:assert/strict";
import {initializeSkillPreviews} from "../js/ui.js";

class FakeElement {
    constructor(className = "") {
        this.className = className;
        this.dataset = {};
        this.attributes = new Map();
        this.children = [];
        this.hidden = false;
        this.style = {setProperty() {}};
    }

    append(...elements) {
        this.children.push(...elements);
    }

    closest(selector) {
        return selector === "[data-technology]" ? this : null;
    }

    contains() {
        return false;
    }

    getAttribute(name) {
        return this.attributes.get(name) || null;
    }

    getBoundingClientRect() {
        return this.className === "skill-preview"
            ? {left: 0, top: 0, width: 280, height: 100}
            : {left: 100, top: 140, bottom: 160, width: 40, height: 20};
    }

    querySelector(selector) {
        return this.children.find(element => element.className === selector.slice(1));
    }

    removeAttribute(name) {
        this.attributes.delete(name);
    }

    setAttribute(name, value) {
        this.attributes.set(name, value);
    }
}

test("skill previews support pointer and keyboard focus with an accessible description", () => {
    const listeners = new Map();
    let canShowPreview = true;
    const fakeDocument = {
        body: new FakeElement(),
        addEventListener(name, listener) {
            listeners.set(name, listener);
        },
        createElement() {
            return new FakeElement();
        }
    };
    globalThis.document = fakeDocument;
    globalThis.Element = FakeElement;
    globalThis.window = {
        innerHeight: 600,
        innerWidth: 1280,
        addEventListener() {},
        matchMedia() {
            return {matches: canShowPreview};
        }
    };

    initializeSkillPreviews();

    const preview = fakeDocument.body.children[0];
    const trigger = new FakeElement();
    trigger.dataset.technology = "Java";

    listeners.get("pointerover")({target: trigger, relatedTarget: null, pointerType: "touch"});
    assert.equal(preview.hidden, true);

    listeners.get("pointerover")({target: trigger, relatedTarget: null, pointerType: "mouse"});
    assert.equal(preview.hidden, false);
    assert.equal(trigger.getAttribute("aria-describedby"), "skillPreview");
    assert.match(preview.querySelector(".skill-preview-description").textContent, /لغة كائنية التوجه/);

    listeners.get("pointerout")({target: trigger, relatedTarget: null});
    assert.equal(preview.hidden, true);
    assert.equal(trigger.getAttribute("aria-describedby"), null);

    listeners.get("focusin")({target: trigger});
    assert.equal(preview.hidden, false);
    listeners.get("focusout")({target: trigger, relatedTarget: null});
    assert.equal(preview.hidden, true);

    canShowPreview = false;
    listeners.get("pointerover")({target: trigger, relatedTarget: null, pointerType: "mouse"});
    assert.equal(preview.hidden, true);
    assert.equal(trigger.getAttribute("aria-describedby"), null);
    listeners.get("focusin")({target: trigger});
    assert.equal(preview.hidden, true);
    assert.equal(trigger.getAttribute("aria-describedby"), null);

    delete globalThis.document;
    delete globalThis.Element;
    delete globalThis.window;
});