import {data, chartState} from './data.js';

export function normalizeYear(year) {
    const eastern = "٠١٢٣٤٥٦٧٨٩";
    return String(year).replace(/[٠-٩]/g, digit => eastern.indexOf(digit));
}

export function toEasternNumber(value) {
    return String(value).replace(/\d/g, digit => "٠١٢٣٤٥٦٧٨٩"[digit]);
}

export function toWesternNumber(value) {
    return String(value).replace(/[٠-٩]/g, digit => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(digit)]);
}

const localizableAttributes = ["aria-label", "aria-valuetext", "placeholder", "title", "alt"];
const excludedNumeralSelector = "script, style, code, pre, kbd, samp";
const westernNumeralSelector = "[data-technology], .cv-tech-tag, .skill-modal-content";
export const HIJRI_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];

function localizeTextNode(node) {
    if (node.parentElement?.closest(`${excludedNumeralSelector}, ${westernNumeralSelector}`)) return;
    const localized = toEasternNumber(node.nodeValue);
    if (localized !== node.nodeValue) node.nodeValue = localized;
}

function localizeAttribute(element, name) {
    if (!localizableAttributes.includes(name) || element.closest(westernNumeralSelector)) return;
    const value = element.getAttribute(name);
    if (value === null) return;
    const localized = toEasternNumber(value);
    if (localized !== value) element.setAttribute(name, localized);
}

function localizeNode(node) {
    if (node.nodeType === Node.TEXT_NODE) {
        localizeTextNode(node);
        return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;

    localizableAttributes.forEach(name => localizeAttribute(node, name));
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) localizeTextNode(walker.currentNode);
    node.querySelectorAll(localizableAttributes.map(name => `[${name}]`).join(",")).forEach(element => {
        localizableAttributes.forEach(name => localizeAttribute(element, name));
    });
}

export function localizePageNumbers(root = globalThis.document?.body) {
    if (!root) return null;

    localizeNode(root);
    if (typeof MutationObserver === "undefined") return null;

    const observer = new MutationObserver(records => {
        records.forEach(record => {
            if (record.type === "characterData") {
                localizeTextNode(record.target);
            } else if (record.type === "attributes") {
                localizeAttribute(record.target, record.attributeName);
            } else {
                record.addedNodes.forEach(localizeNode);
            }
        });
    });
    observer.observe(root, {
        attributes: true,
        attributeFilter: localizableAttributes,
        characterData: true,
        childList: true,
        subtree: true
    });
    return observer;
}

export function getCSSVariable(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function isLeapYear(hy) {
    return hy % 30 === 2 || hy % 30 === 5 || hy % 30 === 7 || hy % 30 === 10 || hy % 30 === 13 || hy % 30 === 16 || hy % 30 === 18 || hy % 30 === 21 || hy % 30 === 24 || hy % 30 === 26 || hy % 30 === 29;
}

export function daysInYear(hy) {
    return isLeapYear(hy) ? 355 : 354;
}

export function daysInMonth(hy, hm) {
    if (hm === 12 && isLeapYear(hy)) return 30;
    return hm % 2 === 1 ? 30 : 29;
}

export function gregorianToJulianDay(gy, gm, gd) {
    if (gm <= 2) {
        gy--;
        gm += 12;
    }
    let A = Math.floor(gy / 100);
    let B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (gy + 4716)) + Math.floor(30.6001 * (gm + 1)) + gd + B - 1524.5;
}

export function gregorianToIslamic(gy, gm, gd) {
    const jd = gregorianToJulianDay(gy, gm, gd);
    const islamicEpoch = 1948439.5;
    let days = Math.floor(jd - islamicEpoch);
    days += 1;
    let hy = 1;
    while (days >= daysInYear(hy)) {
        days -= daysInYear(hy);
        hy++;
    }
    let hm = 1;
    while (days >= daysInMonth(hy, hm)) {
        days -= daysInMonth(hy, hm);
        hm++;
    }
    let hd = days + 1;
    return {year: hy, month: hm, day: hd};
}

export function yearToIslamic(gy) {
    const result = gregorianToIslamic(gy, 1, 1);
    return result.year;
}

export function getCurrentIslamicDate(timeZone) {
    const now = new Date();

    const options = {
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        calendar: 'islamic-umalqura',
        numberingSystem: 'latn'
    };

    if (timeZone) {
        options.timeZone = timeZone;
    }

    const formatter = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', options);
    const parts = formatter.formatToParts(now);

    const day = parseInt(parts.find(part => part.type === 'day').value, 10);
    const month = parseInt(parts.find(part => part.type === 'month').value, 10);
    const year = parseInt(parts.find(part => part.type === 'year').value, 10);

    return {year, month, day};
}

export function calculateExperienceYears(startDate) {
    if (!startDate) return 0;
    const parts = startDate.split("-").map(Number);
    if (parts.length !== 3) return 0;
    const startIslamic = {year: parts[0], month: parts[1], day: parts[2]};
    const now = getCurrentIslamicDate();
    let years = now.year - startIslamic.year;
    if (now.month < startIslamic.month ||
        (now.month === startIslamic.month && now.day < startIslamic.day)) {
        years--;
    }
    return Math.max(0, years);
}

export function getMemberExperience(member) {
    return calculateExperienceYears(member.experienceStart);
}

export function getTotalExperience() {
    return data.members.reduce((total, member) => total + getMemberExperience(member), 0);
}

export function extractTechnologiesFromMember(member) {
    const technologySet = new Set();
    Object.values(member.cvDetails).forEach(techArray => {
        techArray.forEach(tech => technologySet.add(tech));
    });
    return Array.from(technologySet);
}

export function getAllTechnologies() {
    const technologySet = new Set();
    data.members.forEach(member => {
        extractTechnologiesFromMember(member).forEach(tech => technologySet.add(tech));
    });
    return Array.from(technologySet).sort((a, b) => a.localeCompare(b));
}

export function getSkillDetails(technology) {
    for (const member of data.members) {
        const details = member.skillDetails?.[technology];
        if (details) return details;
    }
    return null;
}

export function getSkillDescription(technology) {
    return getSkillDetails(technology)?.description || "";
}

export function getAllProjects() {
    return [...data.projects, ...data.contributedProjects];
}

export function getCompletedProjects(projects = getAllProjects()) {
    return projects.filter(project => project.developmentStage !== "spark");
}

export function getProjectsByYear(projects = getAllProjects()) {
    const result = {};
    getCompletedProjects(projects).forEach(project => {
        const year = parseInt(normalizeYear(project.year), 10);
        result[year] = (result[year] || 0) + 1;
    });
    return result;
}

export function getProjectsByHijriMonth(projects = getAllProjects()) {
    const result = Object.fromEntries(HIJRI_MONTHS.map((_, index) => [index + 1, 0]));
    getCompletedProjects(projects).forEach(project => {
        const month = parseInt(normalizeYear(project.hijriMonth), 10);
        if (month >= 1 && month <= HIJRI_MONTHS.length) result[month]++;
    });
    return result;
}

export function getFilteredProjects(projects = getAllProjects()) {
    const completedProjects = getCompletedProjects(projects);
    if (chartState.selectedYear === "all") return completedProjects;
    return completedProjects.filter(project => parseInt(normalizeYear(project.year), 10) === parseInt(chartState.selectedYear, 10));
}

export function getTechnologyUsage(projects) {
    const usage = {};
    projects.forEach(project => {
        project.tags.forEach(tag => {
            usage[tag] = (usage[tag] || 0) + 1;
        });
    });
    return Object.entries(usage).sort((a, b) => b[1] - a[1]);
}

export function getCategoryUsage(projects) {
    const usage = {};
    projects.forEach(project => {
        usage[project.category] = (usage[project.category] || 0) + 1;
    });
    return Object.entries(usage).sort((a, b) => b[1] - a[1]);
}

export function computeSkillsRadarData() {
    const categoryUsage = {};
    data.members.forEach(member => {
        Object.entries(member.cvDetails).forEach(([category, techArray]) => {
            categoryUsage[category] = (categoryUsage[category] || 0) + techArray.length;
        });
    });
    const entries = Object.entries(categoryUsage).sort((a, b) => b[1] - a[1]);
    const labels = entries.map(entry => entry[0]);
    const values = entries.map(entry => entry[1]);
    const maxValue = Math.max(...values, 1);
    return {labels, values, maxValue};
}

export function getTopTechnologyFromCVs() {
    const techCount = {};
    data.members.forEach(member => {
        const techs = extractTechnologiesFromMember(member);
        techs.forEach(tech => {
            techCount[tech] = (techCount[tech] || 0) + 1;
        });
    });
    const sorted = Object.entries(techCount).sort((a, b) => b[1] - a[1]);
    return sorted.length ? sorted[0] : null;
}

export function getAverageTechnologiesPerMember() {
    const total = data.members.reduce((sum, member) => {
        return sum + extractTechnologiesFromMember(member).length;
    }, 0);
    return data.members.length ? (total / data.members.length) : 0;
}