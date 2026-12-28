import {toEasternNumber} from "./utils.js";
import {AUDIENCE_API_URL} from "./audience-config.js";

const LOCAL_AUDIENCE_API_URL = "http://127.0.0.1:3001/counts";
let refreshInProgress;

function getAudienceApiUrl() {
    if (AUDIENCE_API_URL) return AUDIENCE_API_URL;
    const hostname = globalThis.location?.hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" ? LOCAL_AUDIENCE_API_URL : "";
}

async function loadCounts(url) {
    const response = await fetch(url, {cache: "no-store"});
    if (!response.ok) throw new Error("Audience counts are unavailable.");
    const {counts} = await response.json();
    if (!counts || typeof counts !== "object") throw new Error("Audience counts are invalid.");
    return counts;
}

function isValidCount(count) {
    return Number.isSafeInteger(count) && count >= 0;
}

function renderCount(element, count) {
    const formattedCount = toEasternNumber(count.toLocaleString("en-US")).replace(/,/g, "٬");
    element.textContent = `${formattedCount} ${element.dataset.audienceLabel}`;
}

function renderCounts(elements, counts) {
    elements.forEach(element => {
        const id = element.dataset.audienceCount;
        const count = counts[id];
        if (isValidCount(count)) {
            renderCount(element, count);
            return;
        }
        element.textContent = "غير متاح حاليًا";
    });
}

export function refreshAudienceCounts(apiUrl = getAudienceApiUrl()) {
    const elements = Array.from(document.querySelectorAll("[data-audience-count]"));
    if (!elements.length) return;
    if (refreshInProgress) return refreshInProgress;

    refreshInProgress = Promise.resolve().then(async () => {
        try {
            if (!apiUrl) throw new Error("Audience counts are unavailable.");
            const counts = await loadCounts(apiUrl);
            renderCounts(elements, counts);
        } catch {
            elements.forEach(element => {
                element.textContent = "تعذر تحديث العدد";
            });
        } finally {
            refreshInProgress = null;
        }
    });
    return refreshInProgress;
}

export function initializeAudienceCounts(apiUrl = getAudienceApiUrl()) {
    return refreshAudienceCounts(apiUrl);
}