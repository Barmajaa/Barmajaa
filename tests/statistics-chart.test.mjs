import test from "node:test";
import assert from "node:assert/strict";
import {chartState} from "../js/data.js";
import {drawProjectsTrendChart, drawProjectsYearChart} from "../js/charts.js";
import {HIJRI_MONTHS, toEasternNumber} from "../js/utils.js";

function renderChartLabels(drawChart, selectedYear) {
    const originalDocument = globalThis.document;
    const originalWindow = globalThis.window;
    const originalGetComputedStyle = globalThis.getComputedStyle;
    const labels = [];
    const context = {
        setTransform() {},
        clearRect() {},
        beginPath() {},
        moveTo() {},
        lineTo() {},
        stroke() {},
        fillText(label) { labels.push(label); },
        fillRect() {},
        arc() {},
        fill() {},
        save() {},
        translate() {},
        rotate() {},
        restore() {}
    };
    const canvas = {
        getBoundingClientRect: () => ({width: 600, height: 330}),
        getContext: () => context
    };

    globalThis.document = {
        documentElement: {},
        getElementById: () => canvas
    };
    globalThis.window = {devicePixelRatio: 1};
    globalThis.getComputedStyle = () => ({getPropertyValue: () => "#000"});
    chartState.selectedYear = selectedYear;

    try {
        drawChart();
        return labels;
    } finally {
        chartState.selectedYear = "all";
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalWindow === undefined) delete globalThis.window;
        else globalThis.window = originalWindow;
        if (originalGetComputedStyle === undefined) delete globalThis.getComputedStyle;
        else globalThis.getComputedStyle = originalGetComputedStyle;
    }
}

test("project charts show years for all years and Hijri months for one selected year", () => {
    for (const drawChart of [drawProjectsYearChart, drawProjectsTrendChart]) {
        const yearLabels = renderChartLabels(drawChart, "all");
        assert.ok(yearLabels.includes(toEasternNumber(1448)));
        assert.ok(HIJRI_MONTHS.every(month => !yearLabels.includes(month)));

        const monthLabels = renderChartLabels(drawChart, "1448");
        assert.ok(HIJRI_MONTHS.every(month => monthLabels.includes(month)));
        assert.ok(!monthLabels.includes(toEasternNumber(1448)));
    }
});