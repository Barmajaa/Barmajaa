import test from "node:test";
import assert from "node:assert/strict";
import {data} from "../js/data.js";
import {getSkillDetails} from "../js/utils.js";

const cvTechnologies = data.members.flatMap(member => Object.values(member.cvDetails).flat());
const projects = [...data.projects, ...(data.contributedProjects || [])];
const projectTechnologies = projects.flatMap(project => project.tags || []);
const technologies = [...new Set([...cvTechnologies, ...projectTechnologies])];

test("every CV and project technology has sourced, usable details", () => {
    const missingDetails = technologies.filter(technology => {
        const details = getSkillDetails(technology);
        if (!details?.description || !details.source || !details.url) return true;

        try {
            return new URL(details.url).protocol !== "https:";
        } catch {
            return true;
        }
    });

    assert.deepEqual(missingDetails, []);
});

test("Android legacy code details describe older inherited code and use a relevant source", () => {
    const legacyCode = getSkillDetails("Android Legacy Code");
    const compose = getSkillDetails("Android Jetpack Compose");

    assert.ok(legacyCode?.description.includes("شيفرة Android موروثة"));
    assert.ok(legacyCode.description.includes("تقنيات وأساليب أقدم"));
    assert.ok(legacyCode.description.includes("تحديثها تدريجيًا"));
    assert.ok(legacyCode.description.includes("ليس اسمًا لنمط تصميم محدد"));
    assert.ok(legacyCode.description.includes("قدم الشيفرة وحده"));
    assert.equal(legacyCode.quote, "Legacy code refers to software code that still serves its purpose but was developed using now outdated technologies.");
    assert.equal(legacyCode.source, "IBM Think — What is legacy code?");
    assert.equal(legacyCode.url, "https://www.ibm.com/think/topics/legacy-code");
    assert.notEqual(legacyCode.description, compose?.description);
    assert.ok(compose?.description.includes("Android"));
});