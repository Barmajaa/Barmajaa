import test from "node:test";
import assert from "node:assert/strict";
import {renderContacts} from "../js/ui.js";

test("renders audience counts beside public social links", () => {
    const container = {innerHTML: ""};
    globalThis.document = {
        getElementById(id) {
            return id === "contactLinks" ? container : null;
        }
    };

    try {
        renderContacts();

        assert.match(container.innerHTML, /٤ متابع/);
        assert.match(container.innerHTML, /٤٬٣٧٨ مشترك/);
        assert.match(container.innerHTML, /٣٤٧ عضو/);
        assert.match(container.innerHTML, /٥٨ مشترك/);
        const privateContact = container.innerHTML.match(/<div class="contact-group-item">\s*<div class="contact-label">خاص<\/div>[\s\S]*?<\/div>\s*<\/div>/)?.[0];
        assert.ok(privateContact);
        assert.doesNotMatch(privateContact, /contact-audience/);
    } finally {
        delete globalThis.document;
    }
});