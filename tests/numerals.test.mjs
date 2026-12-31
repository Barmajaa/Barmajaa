import test from "node:test";
import assert from "node:assert/strict";
import {localizePageNumbers, toEasternNumber, toWesternNumber} from "../js/utils.js";

function localizeText(value, westernNumeralMarker) {
    const originalNode = globalThis.Node;
    const originalMutationObserver = globalThis.MutationObserver;
    globalThis.Node = {TEXT_NODE: 3, ELEMENT_NODE: 1};
    globalThis.MutationObserver = undefined;
    const node = {
        nodeType: 3,
        nodeValue: value,
        parentElement: {
            closest: selector => westernNumeralMarker && selector.includes(westernNumeralMarker)
        }
    };

    try {
        localizePageNumbers(node);
        return node.nodeValue;
    } finally {
        if (originalNode === undefined) delete globalThis.Node;
        else globalThis.Node = originalNode;
        if (originalMutationObserver === undefined) delete globalThis.MutationObserver;
        else globalThis.MutationObserver = originalMutationObserver;
    }
}

test("converts Western digits in mixed Arabic text to Eastern Arabic digits", () => {
    assert.equal(toEasternNumber("لدي 12 مشروعًا و3 أعضاء"), "لدي ١٢ مشروعًا و٣ أعضاء");
});

test("preserves text without Western digits and already localized digits", () => {
    assert.equal(toEasternNumber("لا توجد أرقام"), "لا توجد أرقام");
    assert.equal(toEasternNumber("١٢٣"), "١٢٣");
});

test("converts digits in formatted values", () => {
    assert.equal(toEasternNumber("v2.1 - 25%"), "v٢.١ - ٢٥%");
});

test("converts Eastern digits in technology labels to Western digits", () => {
    assert.equal(toWesternNumber("Android ١٤ وKotlin ٢"), "Android 14 وKotlin 2");
});

test("keeps Western digits in skill and technology content", () => {
    ["[data-technology]", ".cv-tech-tag", ".skill-modal-content"].forEach(marker => {
        assert.equal(localizeText("Material 3", marker), "Material 3");
    });
});

test("continues localizing digits outside skill and technology content", () => {
    assert.equal(localizeText("لدي 3 مهارات", null), "لدي ٣ مهارات");
});