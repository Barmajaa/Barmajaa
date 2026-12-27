import test from "node:test";
import assert from "node:assert/strict";
import {getCompletedProjects} from "../js/utils.js";
import {getProjectStatusStageKey} from "../js/project-status.js";

test("projects without a defined development stage default to launch", () => {
    assert.equal(getProjectStatusStageKey({}), "launch");
});

test("completed project statistics are derived from the development stage", () => {
    const projects = [
        {id: "spark", developmentStage: "spark"},
        {id: "launch", developmentStage: "launch"},
        {id: "scale", developmentStage: "scale"}
    ];

    assert.deepEqual(getCompletedProjects(projects).map(project => project.id), ["launch", "scale"]);
});