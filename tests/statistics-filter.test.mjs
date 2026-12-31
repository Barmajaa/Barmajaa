import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chartState} from "../js/data.js";
import {getFilteredProjects, getProjectsByHijriMonth, HIJRI_MONTHS} from "../js/utils.js";

const index = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const app = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");
const statistics = readFileSync(new URL("../js/statistics.js", import.meta.url), "utf8");

test("the selected Hijri year shows the real project's month data", () => {
    chartState.selectedYear = "1448";

    try {
        const projects = getFilteredProjects();
        assert.deepEqual(projects.map(project => project.id), ["munazzim-meem-alef"]);

        const grouped = getProjectsByHijriMonth(projects);
        assert.equal(HIJRI_MONTHS[6], "رجب");
        assert.equal(grouped[7], 1);
        assert.equal(Object.values(grouped).reduce((total, count) => total + count, 0), 1);
    } finally {
        chartState.selectedYear = "all";
    }
});

test("statistics has no Hijri month filter or selected-month state", () => {
    assert.doesNotMatch(index, /monthFilter|الشهر الهجري/);
    assert.doesNotMatch(app, /monthFilter|selectedMonth/);
    assert.doesNotMatch(statistics, /monthFilter|populateMonthFilter/);
    assert.equal("selectedMonth" in chartState, false);
});