import {animateStats} from './animation.js';

let statisticsModulePromise = null;
let statisticsRendered = false;

export function resolveInitialSection(hash, sectionIds) {
    const sectionId = hash.startsWith("project-") ? "projects" : hash;
    return sectionIds.includes(sectionId) ? sectionId : "home";
}

function showStatistics(section) {
    if (!statisticsModulePromise) statisticsModulePromise = import("./statistics.js");
    statisticsModulePromise.then(({populateYearFilter, renderStatistics}) => {
        if (!section.classList.contains("active")) return;
        if (statisticsRendered) {
            section.classList.add("visible");
            animateSectionElements("statistics");
            return;
        }
        populateYearFilter();
        renderStatistics(() => {
            if (!section.classList.contains("active")) return;
            section.classList.add("visible");
            animateSectionElements("statistics");
        });
        statisticsRendered = true;
    }).catch(error => {
        console.error("Statistics could not be loaded:", error);
        if (section.classList.contains("active")) section.classList.add("visible");
    });
}

export function gotoSection(name, scrollTarget = null) {
    document.querySelectorAll(".page-section").forEach(section => section.classList.remove("active", "visible"));
    document.querySelectorAll(".nav-btn").forEach(button => {
        button.classList.remove("active");
        button.removeAttribute("aria-current");
    });
    const section = document.getElementById(name);
    if (section) section.classList.add("active");
    const button = document.querySelector(`.nav-btn[data-section="${name}"]`);
    if (button) {
        button.classList.add("active");
        button.setAttribute("aria-current", "location");
    }
    if (!scrollTarget) window.scrollTo({top: 0, behavior: "smooth"});
    requestAnimationFrame(() => {
        if (name === "statistics") {
            showStatistics(section);
        } else {
            section.classList.add("visible");
            animateSectionElements(name);
            if (name === "home") animateStats();
        }
        if (scrollTarget) scrollTarget.scrollIntoView({behavior: "smooth", block: "start"});
    });
}

export function animateSectionElements(sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;
    const items = section.querySelectorAll(".project-card, .sponsor-card, .team-card, .skill-card, .contact-card");
    items.forEach(element => {
        const delay = Number(element.getAttribute("data-delay")) || 0;
        setTimeout(() => {
            element.classList.add("visible");
        }, delay);
    });
}