import {chartState, data} from './data.js';
import {getCurrentIslamicDate, localizePageNumbers, toEasternNumber} from './utils.js';
import {applyTheme, restoreThemeFromStorage} from './theme.js';
import {renderStats, renderProjects, renderSponsors, renderTeam, renderSkills, renderContacts, closeCV, closeSkill, renderHomeAnalysis, initializeSkillPreviews} from './ui.js';
import {gotoSection, resolveInitialSection} from './navigation.js';
import {typeHero} from './animation.js';
import {initializeAudienceCounts} from './audience.js';

const renderedSections = new Set();
let postsInitializationPromise = null;

function initializeSection(name) {
    if (name === "posts") {
        if (!postsInitializationPromise) {
            postsInitializationPromise = import("./posts.js")
                .then(({initializePosts}) => initializePosts())
                .catch(error => {
                    postsInitializationPromise = null;
                    const status = document.getElementById("postsStatus");
                    if (status) status.textContent = "تعذر تحميل المنشورات. تحقق من اتصالك أو من ملفات الفهرس.";
                    console.error("Posts could not be initialized:", error);
                });
        }
        return;
    }

    if (renderedSections.has(name)) return;
    const renderers = {
        home() {
            renderStats();
            renderHomeAnalysis();
        },
        projects: renderProjects,
        sponsors: renderSponsors,
        team: renderTeam,
        skills: renderSkills,
        contact() {
            renderContacts();
            void initializeAudienceCounts();
        }
    };
    const render = renderers[name];
    if (!render) return;
    render();
    renderedSections.add(name);
}

function navigateToSection(name, scrollTargetId = null) {
    initializeSection(name);
    gotoSection(name, scrollTargetId ? document.getElementById(scrollTargetId) : null);
}

document.addEventListener("DOMContentLoaded", function () {
    initializeSkillPreviews();
    localizePageNumbers();
    restoreThemeFromStorage();
    updateHijriDate();
    setInterval(updateHijriDate, 60000);
});

document.getElementById("cvModal").addEventListener("click", function (event) {
    if (event.target === this) closeCV();
});
document.getElementById("cvModalClose").addEventListener("click", closeCV);
document.getElementById("skillModal").addEventListener("click", function (event) {
    if (event.target === this) closeSkill();
});
document.getElementById("skillModalClose").addEventListener("click", closeSkill);
document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && document.getElementById("skillModal").classList.contains("active")) {
        closeSkill();
    } else if (event.key === "Escape" && document.getElementById("cvModal").classList.contains("active")) {
        closeCV();
    }
});

document.querySelectorAll(".nav-btn").forEach(link => {
    link.addEventListener("click", function (event) {
        event.preventDefault();
        const section = this.dataset.section;
        navigateToSection(section);
        if (window.location.hash !== `#${section}`) window.history.pushState(null, "", `#${section}`);
    });
});

window.addEventListener("popstate", () => {
    const section = window.location.hash.slice(1) || "home";
    if (document.getElementById(section)?.classList.contains("page-section")) navigateToSection(section);
});

document.querySelectorAll("[data-goto]").forEach(button => {
    button.addEventListener("click", function () {
        navigateToSection(this.dataset.goto);
    });
});

const contactTabs = Array.from(document.querySelectorAll(".contact-tab:not(:disabled)"));
contactTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateContactTab(tab));
    tab.addEventListener("keydown", event => {
        let nextIndex = index;
        if (event.key === "ArrowLeft") nextIndex = (index + 1) % contactTabs.length;
        else if (event.key === "ArrowRight") nextIndex = (index - 1 + contactTabs.length) % contactTabs.length;
        else if (event.key === "Home") nextIndex = 0;
        else if (event.key === "End") nextIndex = contactTabs.length - 1;
        else return;
        event.preventDefault();
        contactTabs[nextIndex].focus();
        activateContactTab(contactTabs[nextIndex]);
    });
});

function activateContactTab(activeTab) {
    contactTabs.forEach(tab => {
        const selected = tab === activeTab;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });
}

const teamApplicationForm = document.getElementById("teamApplicationForm");
const applicationCriteriaList = document.getElementById("applicationCriteriaList");
applicationCriteriaList.innerHTML = data.applicationCriteria.map(criteria => `
    <fieldset class="application-criteria">
        <legend>${criteria.title}</legend>
        <p class="application-criteria-question">${criteria.question}</p>
        <div class="application-criteria-options">
            <label><input type="radio" name="${criteria.name}" value="نعم" required/> ${criteria.yesLabel || "نعم"}</label>
            <label><input type="radio" name="${criteria.name}" value="لا" required/> ${criteria.noLabel || "لا"}</label>
        </div>
    </fieldset>`).join("");
const applicationCriteria = Array.from(teamApplicationForm.querySelectorAll(".application-criteria"));
const applicationDetails = document.getElementById("applicationDetails");
const applicationGateMessage = document.getElementById("applicationGateMessage");

function updateApplicationEligibility() {
    const isEligible = applicationCriteria.length > 0 && applicationCriteria.every(criteria =>
        criteria.querySelector('input[type="radio"]:checked')?.value === "نعم"
    );
    applicationDetails.disabled = !isEligible;
    applicationGateMessage.textContent = isEligible
        ? "ممتاز! استوفيت جميع المعايير، يمكنك الآن إكمال بيانات التقديم."
        : "اختر إجابتك للمتابعة؛ يجب استيفاء جميع المعايير لفتح بيانات التقديم.";
    applicationGateMessage.classList.toggle("is-eligible", isEligible);
}

applicationCriteria.forEach(criteria => criteria.addEventListener("change", updateApplicationEligibility));
teamApplicationForm.addEventListener("reset", () => requestAnimationFrame(updateApplicationEligibility));
updateApplicationEligibility();

document.querySelectorAll(".theme-swatch").forEach(swatch => {
    swatch.addEventListener("click", function () {
        applyTheme(this.dataset.color, this.dataset.light, this.dataset.dim, this);
    });
});

function setupContactForm(form, successMessage) {
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const form = this;
        if (form.id === "teamApplicationForm") {
            if (applicationDetails.disabled) {
                applicationGateMessage.focus();
                return;
            }
            const applicationMessageParts = [
                `التخصص: ${form.querySelector("#applicantSpecialty").value.trim()}`,
                form.querySelector("#applicantPortfolio").value.trim() ? `معرض الأعمال: ${form.querySelector("#applicantPortfolio").value.trim()}` : "",
                ...Array.from(form.querySelectorAll(".application-criteria")).map(criteria => {
                    const selectedAnswer = criteria.querySelector('input[type="radio"]:checked');
                    return `${criteria.querySelector(".application-criteria-question").textContent.trim()}: ${selectedAnswer?.value || "غير مستوفى"}`;
                }),
                `نبذة وسبب التقديم: ${form.querySelector("#applicantMotivation").value.trim()}`
            ].filter(Boolean);
            form.querySelector("[name='message']").value = `طلب انضمام إلى فريق برمجة\n${applicationMessageParts.join("\n")}`;
        }
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;

        submitBtn.disabled = true;
        submitBtn.textContent = "جاري الإرسال...";

        let iframe = document.getElementById("hiddenIframe");
        if (!iframe) {
            iframe = document.createElement("iframe");
            iframe.id = "hiddenIframe";
            iframe.name = "hiddenIframe";
            iframe.style.display = "none";
            document.body.appendChild(iframe);
        }

        form.target = "hiddenIframe";
        form.action = "https://script.google.com/macros/s/AKfycbz3f0ojY8M-RpvcIlTcvMTdgceF-ZnHMlSI817_4juuJQ1SuzOibmJuF98pNYekT_b5/exec";
        form.method = "POST";

        iframe.onload = function () {
            alert(successMessage);
            form.reset();
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
            iframe.onload = null;
        };

        setTimeout(function () {
            if (submitBtn.disabled) {
                submitBtn.disabled = false;
                submitBtn.textContent = originalText;
                alert("حدث خطأ في الإرسال، يرجى المحافظة على اتصالك والمحاولة مرة أخرى.");
            }
        }, 15000);

        form.submit();
    });
}

setupContactForm(document.getElementById("contactForm"), "✅ تم إرسال رسالتك بنجاح!");
setupContactForm(document.getElementById("teamApplicationForm"), "✅ تم إرسال طلبك بنجاح!");

document.getElementById("yearFilter").addEventListener("change", function () {
    chartState.selectedYear = this.value;
    refreshStatistics();
});

document.getElementById("resetStatistics").addEventListener("click", function () {
    chartState.selectedYear = "all";
    document.getElementById("yearFilter").value = "all";
    refreshStatistics();
});

function refreshStatistics() {
    if (!document.getElementById("statistics").classList.contains("active")) return;
    import("./statistics.js").then(({renderStatistics}) => {
        if (document.getElementById("statistics").classList.contains("active")) renderStatistics();
    });
}

const backBtn = document.getElementById("backToTop");
window.addEventListener("scroll", function () {
    if (window.scrollY > 400) backBtn.classList.add("show");
    else backBtn.classList.remove("show");
});
backBtn.addEventListener("click", function () {
    window.scrollTo({top: 0, behavior: "smooth"});
});

let resizeTimer = null;
window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
        refreshStatistics();
    }, 150);
});

function updateHijriDate() {
    const el = document.getElementById("hijriDate");
    if (!el) return;
    const islamic = getCurrentIslamicDate();
    const months = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
    el.textContent = `${toEasternNumber(islamic.day)} ${months[islamic.month - 1]} ${toEasternNumber(islamic.year)}`;
}

const initialHash = window.location.hash.slice(1);
const sectionIds = Array.from(document.querySelectorAll(".page-section"), section => section.id);
const section = resolveInitialSection(initialHash, sectionIds);
navigateToSection(section, initialHash.startsWith("project-") ? initialHash : null);
typeHero();