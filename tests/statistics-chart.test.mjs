import test from "node:test";
import assert from "node:assert/strict";
import {chartState} from "../js/data.js";
import {
    drawCategoryChart,
    drawProjectsTrendChart,
    drawProjectsYearChart,
    drawSkillsRadarChart,
    drawTechnologyChart,
    prepareCanvas
} from "../js/charts.js";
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

test("canvas backing dimensions match its rendered dimensions", () => {
    const originalWindow = globalThis.window;
    let transform;
    const canvas = {
        width: 0,
        height: 0,
        getBoundingClientRect: () => ({width: 240.25, height: 180.5}),
        getContext: () => ({setTransform(...values) { transform = values; }})
    };
    globalThis.window = {devicePixelRatio: 1.5};

    try {
        const {width, height} = prepareCanvas(canvas);

        assert.equal(width, 240.25);
        assert.equal(height, 180.5);
        assert.equal(canvas.width, 360);
        assert.equal(canvas.height, 271);
        assert.deepEqual(transform, [360 / width, 0, 0, 271 / height, 0, 0]);
    } finally {
        if (originalWindow === undefined) delete globalThis.window;
        else globalThis.window = originalWindow;
    }
});

test("canvas with no rendered area keeps a finite drawing transform", () => {
    const originalWindow = globalThis.window;
    let transform;
    const canvas = {
        width: 0,
        height: 0,
        getBoundingClientRect: () => ({width: 0, height: 0}),
        getContext: () => ({setTransform(...values) { transform = values; }})
    };
    globalThis.window = {devicePixelRatio: 2};

    try {
        prepareCanvas(canvas);

        assert.deepEqual(transform, [2, 0, 0, 2, 0, 0]);
        assert.ok(transform.every(Number.isFinite));
    } finally {
        if (originalWindow === undefined) delete globalThis.window;
        else globalThis.window = originalWindow;
    }
});

test("all charts prepare their canvas using its rendered dimensions", () => {
    const originalDocument = globalThis.document;
    const originalWindow = globalThis.window;
    const originalGetComputedStyle = globalThis.getComputedStyle;
    const originalSelectedYear = chartState.selectedYear;
    const canvases = new Map();
    const renderedDimensions = {width: 480.25, height: 330.5};
    const charts = [
        ["projectsYearChart", drawProjectsYearChart],
        ["projectsTrendChart", drawProjectsTrendChart],
        ["technologyChart", drawTechnologyChart],
        ["categoryChart", drawCategoryChart],
        ["skillsRadarChart", drawSkillsRadarChart]
    ];

    for (const [id] of charts) {
        let transform;
        const context = new Proxy({
            setTransform(...values) { transform = values; }
        }, {
            get(target, property) {
                return property in target ? target[property] : () => {};
            }
        });
        canvases.set(id, {
            width: 0,
            height: 0,
            getBoundingClientRect: () => renderedDimensions,
            getContext: () => context,
            get transform() { return transform; }
        });
    }

    globalThis.document = {
        documentElement: {},
        getElementById: id => canvases.get(id)
    };
    globalThis.window = {devicePixelRatio: 1.5};
    globalThis.getComputedStyle = () => ({getPropertyValue: () => "#000"});
    chartState.selectedYear = "all";

    try {
        for (const [id, drawChart] of charts) {
            const canvas = canvases.get(id);
            drawChart();

            assert.equal(canvas.width, Math.round(renderedDimensions.width * 1.5), id);
            assert.equal(canvas.height, Math.round(renderedDimensions.height * 1.5), id);
            assert.deepEqual(canvas.transform, [
                canvas.width / renderedDimensions.width,
                0,
                0,
                canvas.height / renderedDimensions.height,
                0,
                0
            ], id);
        }
    } finally {
        chartState.selectedYear = originalSelectedYear;
        if (originalDocument === undefined) delete globalThis.document;
        else globalThis.document = originalDocument;
        if (originalWindow === undefined) delete globalThis.window;
        else globalThis.window = originalWindow;
        if (originalGetComputedStyle === undefined) delete globalThis.getComputedStyle;
        else globalThis.getComputedStyle = originalGetComputedStyle;
    }
});