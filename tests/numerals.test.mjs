import test from "node:test";
import assert from "node:assert/strict";
import {toEasternNumber} from "../js/utils.js";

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