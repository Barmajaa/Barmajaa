import {data} from './data.js';
import {toEasternNumber, getAllTechnologies, getMemberExperience, getTotalExperience, getTopTechnologyFromCVs, getAverageTechnologiesPerMember, getProjectsByYear, getTechnologyUsage, getCategoryUsage, getCompletedProjects} from './utils.js';

export function renderStats() {
    const container = document.getElementById("statsContainer");
    if (!container) return;
    const totalExperience = getTotalExperience();
    const technologyCount = getAllTechnologies().length;
    const stats = [
        {label: "مشروع مكتمل", target: getCompletedProjects().length},
        {label: "سنوات خبرة إجمالي الفريق", target: totalExperience},
        {label: "عضو في الفريق", target: data.members.length},
        {label: "أداة وتقنية", target: technologyCount}
    ];
    container.innerHTML = stats.map(stat => `
        <div class="pixel-card stat-card" data-target="${stat.target}">
            <div class="stat-val">٠</div>
            <div class="stat-label">${stat.label}</div>
        </div>
    `).join("");
}

export function renderProjects() {
    const container = document.getElementById("projectsContainer");
    if (!container) return;
    container.innerHTML = data.projects.map((project, index) => {
        return `
        <div class="pixel-card project-card${project.comingSoon ? ' project-card-coming-soon' : ' project-card-completed'}" data-delay="${index * 80}">
            <div class="proj-head">
                <h3>${project.title}</h3>
                <span class="proj-meta">
                    <span class="proj-year">${toEasternNumber(project.year)}</span>
                    ${project.comingSoon ? '<span class="proj-status">قريبًا</span>' : ''}
                </span>
            </div>
            ${renderProjectMedia(project)}
            <p>${project.desc}</p>
            <div class="tag-list">${project.tags.map(tag => `<span class="tag">${tag}</span>`).join("")}</div>
            <div class="project-links">
                ${project.githubLink ? `<a class="pixel-btn small-btn" href="${project.githubLink}" target="_blank" rel="noopener noreferrer">مستودع GitHub</a>` : `<span class="pixel-btn small-btn project-link-disabled" aria-disabled="true">مستودع GitHub</span>`}
                ${project.websiteLink ? `<a class="pixel-btn small-btn" href="${project.websiteLink}" target="_blank" rel="noopener noreferrer">الموقع الإلكتروني</a>` : `<span class="pixel-btn small-btn project-link-disabled" aria-disabled="true">الموقع الإلكتروني</span>`}
            </div>
        </div>
    `
    }).join("");
    initializeProjectMedia(container);
}

function renderProjectMedia(project) {
    const media = Array.isArray(project.media) ? project.media.filter(item => item && item.src && ["image", "video"].includes(item.type)) : [];
    if (!media.length) return "";

    return `
        <div class="project-media-carousel" data-project-carousel dir="rtl" role="region" aria-label="معاينة وسائط ${escapeHtml(project.title)}">
            <div class="project-media-slides">
                ${media.map((item, index) => `
                    <div class="project-media-slide${index === 0 ? ' active' : ''}" data-media-slide ${index === 0 ? '' : 'hidden'}>
                        ${item.type === "video" ? `
                            <video src="${escapeHtml(item.src)}"${item.poster ? ` poster="${escapeHtml(item.poster)}"` : ''} controls muted playsinline preload="metadata" aria-label="${escapeHtml(item.alt || project.title)}"></video>
                        ` : `
                            <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt || project.title)}" loading="lazy"/>
                        `}
                        ${item.caption ? `<span class="project-media-caption">${escapeHtml(item.caption)}</span>` : ''}
                    </div>
                `).join("")}
            </div>
            ${media.length > 1 ? `
                <div class="project-media-toolbar">
                    <button class="project-media-control project-media-previous" type="button" data-media-previous aria-label="الوسيط السابق"><span aria-hidden="true">‹</span></button>
                    <div class="project-media-indicators" aria-label="اختيار الوسيط">
                        ${media.map((item, index) => `<button class="project-media-indicator${index === 0 ? ' active' : ''}" type="button" data-media-index="${index}" aria-label="عرض الوسيط ${toEasternNumber(index + 1)}" aria-pressed="${index === 0}"></button>`).join("")}
                    </div>
                    <button class="project-media-control project-media-next" type="button" data-media-next aria-label="الوسيط التالي"><span aria-hidden="true">›</span></button>
                    <span class="project-media-count" data-media-count dir="rtl" aria-live="polite">${toEasternNumber(1)} / ${toEasternNumber(media.length)}</span>
                </div>
            ` : ''}
        </div>
    `;
}

function initializeProjectMedia(container) {
    const carousels = Array.from(container.querySelectorAll("[data-project-carousel]"));
    if (!carousels.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    carousels.forEach(carousel => {
        const slides = Array.from(carousel.querySelectorAll("[data-media-slide]"));
        if (slides.length < 2) return;

        const indicators = Array.from(carousel.querySelectorAll("[data-media-index]"));
        const count = carousel.querySelector("[data-media-count]");
        const previousButton = carousel.querySelector("[data-media-previous]");
        const nextButton = carousel.querySelector("[data-media-next]");
        const mediaSlides = carousel.querySelector(".project-media-slides");
        const slideAnimationClasses = ["slide-from-right", "slide-from-left", "slide-to-left", "slide-to-right"];
        const interval = 5000;
        let currentIndex = -1;
        let timer = null;
        let paused = false;
        let carouselVisible = false;
        let pointerState = null;
        let dragTargetIndex = null;
        let settleTimer = null;
        let suppressClick = false;
        let clickSuppressionTimer = null;

        function clearTimer() {
            clearTimeout(timer);
            timer = null;
        }

        function scheduleAdvance() {
            clearTimer();
            const activeVideo = slides[currentIndex].querySelector("video");
            if (!carouselVisible || paused || reducedMotion || currentIndex === slides.length - 1 || (activeVideo && !activeVideo.paused && !activeVideo.ended)) return;
            timer = setTimeout(() => showSlide(currentIndex + 1), interval);
        }

        function clearDragStyles() {
            clearTimeout(settleTimer);
            settleTimer = null;
            dragTargetIndex = null;
            mediaSlides.classList.remove("is-dragging", "is-settling");
            slides.forEach((slide, slideIndex) => {
                slide.style.transform = "";
                slide.style.zIndex = "";
                slide.classList.remove("is-drag-preview");
                slide.hidden = slideIndex !== currentIndex;
            });
        }

        function showSlide(index, animate = true) {
            clearTimer();
            pointerState = null;
            clearDragStyles();
            const nextIndex = Math.max(0, Math.min(index, slides.length - 1));
            if (nextIndex === currentIndex) {
                scheduleAdvance();
                return;
            }
            const previousIndex = currentIndex;
            const direction = previousIndex < 0 ? "" : nextIndex > previousIndex ? "right" : "left";
            const previousVideo = currentIndex < 0 ? null : slides[currentIndex].querySelector("video");
            if (previousVideo) {
                previousVideo.pause();
                previousVideo.currentTime = 0;
            }

            currentIndex = nextIndex;
            slides.forEach((slide, slideIndex) => {
                const isActive = slideIndex === currentIndex;
                const isOutgoing = animate && !reducedMotion && slideIndex === previousIndex && direction;
                slide.hidden = !isActive && !isOutgoing;
                slide.classList.toggle("active", isActive);
                slide.classList.remove(...slideAnimationClasses);
                if (isActive && animate && direction && !reducedMotion) {
                    const animationClass = direction === "left" ? "slide-from-right" : "slide-from-left";
                    slide.classList.add(animationClass);
                    slide.addEventListener("animationend", () => slide.classList.remove(animationClass), {once: true});
                } else if (isOutgoing) {
                    const animationClass = `slide-to-${direction}`;
                    slide.classList.add(animationClass);
                    slide.addEventListener("animationend", () => {
                        slide.classList.remove(animationClass);
                        if (slide !== slides[currentIndex]) slide.hidden = true;
                    }, {once: true});
                }
            });
            indicators.forEach((indicator, indicatorIndex) => {
                const isActive = indicatorIndex === currentIndex;
                indicator.classList.toggle("active", isActive);
                indicator.setAttribute("aria-pressed", String(isActive));
            });
            previousButton.disabled = currentIndex === 0;
            nextButton.disabled = currentIndex === slides.length - 1;
            if (count) count.textContent = `${toEasternNumber(currentIndex + 1)} / ${toEasternNumber(slides.length)}`;

            const activeVideo = slides[currentIndex].querySelector("video");
            if (activeVideo && !reducedMotion) {
                const playback = activeVideo.play();
                if (playback && typeof playback.catch === "function") playback.catch(scheduleAdvance);
            } else {
                scheduleAdvance();
            }
        }

        previousButton.addEventListener("click", () => showSlide(currentIndex - 1));
        nextButton.addEventListener("click", () => showSlide(currentIndex + 1));
        indicators.forEach(indicator => {
            indicator.addEventListener("click", () => showSlide(Number(indicator.dataset.mediaIndex)));
        });

        function moveSlides(deltaX) {
            const width = mediaSlides.clientWidth;
            if (!width) return;

            const swipeDirection = deltaX > 0 ? 1 : -1;
            const nextIndex = currentIndex + (swipeDirection > 0 ? 1 : -1);
            const hasTarget = deltaX !== 0 && nextIndex >= 0 && nextIndex < slides.length;
            const nextDragTargetIndex = hasTarget ? nextIndex : null;

            if (dragTargetIndex !== nextDragTargetIndex) {
                if (dragTargetIndex !== null) {
                    const oldTarget = slides[dragTargetIndex];
                    oldTarget.hidden = true;
                    oldTarget.style.transform = "";
                    oldTarget.style.zIndex = "";
                    oldTarget.classList.remove("is-drag-preview");
                }
                dragTargetIndex = nextDragTargetIndex;
                if (dragTargetIndex !== null) {
                    const target = slides[dragTargetIndex];
                    target.hidden = false;
                    target.classList.add("is-drag-preview");
                    target.style.zIndex = "2";
                }
            }

            const currentSlide = slides[currentIndex];
            const offset = hasTarget
                ? deltaX
                : Math.sign(deltaX) * Math.min(Math.abs(deltaX) * 0.25, width * 0.25);
            currentSlide.style.transform = `translateX(${offset}px)`;
            currentSlide.style.zIndex = "1";

            if (dragTargetIndex !== null) {
                const targetOffset = deltaX < 0 ? width : -width;
                slides[dragTargetIndex].style.transform = `translateX(${targetOffset + deltaX}px)`;
            }
        }

        function finishSwipe(targetIndex, deltaX) {
            const width = mediaSlides.clientWidth;
            const target = dragTargetIndex === null ? null : slides[dragTargetIndex];
            if (reducedMotion) {
                if (targetIndex !== null && target) showSlide(targetIndex, false);
                else {
                    clearDragStyles();
                    scheduleAdvance();
                }
                return;
            }

            mediaSlides.classList.remove("is-dragging");
            mediaSlides.classList.add("is-settling");
            void mediaSlides.offsetWidth;

            if (targetIndex !== null && target && width) {
                slides[currentIndex].style.transform = `translateX(${deltaX < 0 ? -width : width}px)`;
                target.style.transform = "translateX(0px)";
            } else {
                slides[currentIndex].style.transform = "translateX(0px)";
                if (target && width) target.style.transform = `translateX(${deltaX < 0 ? width : -width}px)`;
            }

            settleTimer = setTimeout(() => {
                settleTimer = null;
                if (targetIndex !== null && target) showSlide(targetIndex, false);
                else {
                    clearDragStyles();
                    scheduleAdvance();
                }
            }, 240);
        }

        mediaSlides.addEventListener("pointerdown", event => {
            if (event.pointerType !== "touch" || !event.isPrimary || mediaSlides.classList.contains("is-settling") || event.target.closest("button, a, input, select, textarea, [contenteditable='true']")) return;
            const video = event.target.closest("video");
            if (video) {
                const bounds = video.getBoundingClientRect();
                if (event.clientY >= bounds.bottom - Math.max(48, bounds.height * 0.15)) return;
            }
            pointerState = {pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, startTime: event.timeStamp, dragging: false};
        });
        mediaSlides.addEventListener("pointermove", event => {
            if (!pointerState || event.pointerId !== pointerState.pointerId) return;
            const deltaX = event.clientX - pointerState.startX;
            const deltaY = event.clientY - pointerState.startY;

            if (!pointerState.dragging) {
                if (Math.abs(deltaY) > 8 && Math.abs(deltaY) >= Math.abs(deltaX)) {
                    pointerState = null;
                    return;
                }
                if (Math.abs(deltaX) < 8 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
                pointerState.dragging = true;
                slides.forEach(slide => slide.classList.remove(...slideAnimationClasses));
                mediaSlides.classList.add("is-dragging");
                clearTimer();
                if (mediaSlides.setPointerCapture) mediaSlides.setPointerCapture(event.pointerId);
            }

            moveSlides(deltaX);
        });
        mediaSlides.addEventListener("pointerup", event => {
            if (!pointerState || event.pointerId !== pointerState.pointerId) return;
            const deltaX = event.clientX - pointerState.startX;
            const gesture = pointerState;
            pointerState = null;
            if (!gesture.dragging) return;

            moveSlides(deltaX);
            const threshold = Math.max(45, mediaSlides.clientWidth * 0.18);
            const elapsed = Math.max(1, event.timeStamp - gesture.startTime);
            const isQuickFlick = Math.abs(deltaX) >= 20 && Math.abs(deltaX) / elapsed > 0.5;
            const targetIndex = dragTargetIndex !== null && (Math.abs(deltaX) >= threshold || isQuickFlick) ? dragTargetIndex : null;
            suppressClick = true;
            clearTimeout(clickSuppressionTimer);
            clickSuppressionTimer = setTimeout(() => {
                suppressClick = false;
                clickSuppressionTimer = null;
            }, 400);
            finishSwipe(targetIndex, deltaX);
        });
        mediaSlides.addEventListener("pointercancel", event => {
            if (!pointerState || event.pointerId !== pointerState.pointerId) return;
            const gesture = pointerState;
            pointerState = null;
            if (gesture.dragging) finishSwipe(null, event.clientX - gesture.startX);
        });
        mediaSlides.addEventListener("click", event => {
            if (!suppressClick) return;
            suppressClick = false;
            clearTimeout(clickSuppressionTimer);
            clickSuppressionTimer = null;
            event.preventDefault();
            event.stopPropagation();
        }, true);

        slides.forEach(slide => {
            const video = slide.querySelector("video");
            if (!video) return;
            video.addEventListener("ended", () => {
                if (carouselVisible && slide === slides[currentIndex]) showSlide(currentIndex + 1);
            });
            video.addEventListener("play", clearTimer);
        });
        carousel.addEventListener("pointerenter", () => {
            paused = true;
            clearTimer();
        });
        carousel.addEventListener("pointerleave", () => {
            paused = false;
            scheduleAdvance();
        });
        carousel.addEventListener("focusin", () => {
            paused = true;
            clearTimer();
        });
        carousel.addEventListener("focusout", event => {
            if (!carousel.contains(event.relatedTarget)) {
                paused = false;
                scheduleAdvance();
            }
        });

        const visibilityObserver = new IntersectionObserver(entries => {
            carouselVisible = entries[0].isIntersecting;
            if (carouselVisible) scheduleAdvance();
            else clearTimer();
        });
        visibilityObserver.observe(carousel);
        showSlide(0);
    });
}

function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

export function renderTeam() {
    const container = document.getElementById("teamContainer");
    if (!container) return;
    container.innerHTML = data.members.map((member, index) => `
        <div class="pixel-card team-card" data-delay="${index * 100}">
            <h3>${member.name}</h3>
            <p class="team-role">${member.role.replace(/\n/g, "<br/>")}</p>
            <p class="team-bio">${member.bio || ""}</p>
            <button class="pixel-btn" data-member="${member.id}" style="margin-top:16px;">السيرة الذاتية</button>
        </div>
    `).join("");
    container.querySelectorAll("[data-member]").forEach(button => {
        button.addEventListener("click", function () {
            openCV(Number(this.dataset.member));
        });
    });
}

export function renderSkills() {
    const container = document.getElementById("skillsContainer");
    if (!container) return;
    const technologies = getAllTechnologies();
    container.innerHTML = technologies.map((technology, index) => `
        <div class="skill-card" data-delay="${index * 50}">
            <span class="skill-name">${technology}</span>
        </div>
    `).join("");
}

export function renderContacts() {
    const container = document.getElementById("contactLinks");
    if (!container) return;
    container.innerHTML = data.contacts.map((contact, index) => {
        if (Array.isArray(contact.items)) {
            return `
        <div class="pixel-card contact-card contact-group-card" data-delay="${index * 120}">
            <span class="contact-icon">${contact.icon}</span>
            <div class="contact-group-content">
                <div class="contact-label">${contact.label}</div>
                <div class="contact-group-items">
                    ${contact.items.map(item => {
                        let valueHtml = item.value;
                        if (item.value && item.value.startsWith("http")) {
                            valueHtml = `<a href="${item.value}" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:none;">${item.value.replace(/^https?:\/\//, "")}</a>`;
                        }
                        return `
                    <div class="contact-group-item">
                        <div class="contact-label">${item.label}</div>
                        <div class="contact-val">${valueHtml}</div>
                    </div>
                    `}).join("")}
                </div>
            </div>
        </div>
    `;
        }
        let valueHtml = contact.value;
        if (contact.value && contact.value.startsWith("http")) {
            valueHtml = `<a href="${contact.value}" target="_blank" rel="noopener noreferrer" style="color:var(--text);text-decoration:none;">${contact.value.replace(/^https?:\/\//, "")}</a>`;
        }
        return `
        <div class="pixel-card contact-card" data-delay="${index * 120}">
            <span class="contact-icon">${contact.icon}</span>
            <div>
                <div class="contact-label">${contact.label}</div>
                <div class="contact-val">${valueHtml}</div>
            </div>
        </div>
    `}).join("");
}

export function openCV(id) {
    const member = data.members.find(item => item.id === id);
    if (!member) return;
    const content = document.getElementById("cvContent");
    const experience = getMemberExperience(member);

    let html = `
        <div class="cv-header">
            <p><strong>الاسم:</strong> ${member.name}</p>
            <p><strong>المهنة:</strong> ${member.role}</p>
            <p><strong>سنوات الخبرة:</strong> ${toEasternNumber(experience)}</p>
        </div>
        <div class="cv-details">
    `;

    Object.entries(member.cvDetails).forEach(([category, techs]) => {
        html += `
            <div class="cv-category">
                <div class="cv-category-title">${category}</div>
                <div class="cv-tech-list">
                    ${techs.map(tech => `<span class="cv-tech-tag">${tech}</span>`).join('')}
                </div>
            </div>
        `;
    });

    html += `</div>`;
    content.innerHTML = html;
    document.getElementById("cvModal").classList.add("active");
}

export function closeCV() {
    document.getElementById("cvModal").classList.remove("active");
}

export function renderHomeAnalysis() {
    const yearStats = getProjectsByYear(data.projects);
    const years = Object.keys(yearStats);
    const bestYear = years.length ? years.reduce((best, year) => yearStats[year] > yearStats[best] ? year : best, years[0]) : null;
    const topTechFromCV = getTopTechnologyFromCVs();
    const avgTechPerMember = getAverageTechnologiesPerMember();
    const yearElement = document.getElementById("homeBestYear");
    const yearMeta = document.getElementById("homeBestYearMeta");
    const techElement = document.getElementById("homeTopTech");
    const techMeta = document.getElementById("homeTopTechMeta");
    const avgElement = document.getElementById("homeAvgTech");
    if (yearElement) yearElement.textContent = bestYear ? toEasternNumber(bestYear) : "—";
    if (yearMeta) yearMeta.textContent = bestYear ? `${toEasternNumber(yearStats[bestYear])} مشاريع` : "—";
    if (techElement) techElement.textContent = topTechFromCV ? topTechFromCV[0] : "—";
    if (techMeta) techMeta.textContent = topTechFromCV ? `ظهر في ${toEasternNumber(topTechFromCV[1])} سيرة ذاتية` : "—";
    if (avgElement) avgElement.textContent = toEasternNumber(avgTechPerMember.toFixed(1));
}

export function renderStatisticsKpis(projects) {
    const container = document.getElementById("statisticsKpis");
    if (!container) return;
    const totalProjects = projects.length;
    const technologyUsage = getTechnologyUsage(projects);
    const categories = getCategoryUsage(projects);
    const totalTechnologyUses = projects.reduce((sum, project) => sum + project.tags.length, 0);
    const averageTechnologies = totalProjects ? (totalTechnologyUses / totalProjects).toFixed(1) : "0.0";
    const topTechnology = technologyUsage.length ? technologyUsage[0][0] : "—";
    const topTechnologyCount = technologyUsage.length ? technologyUsage[0][1] : 0;
    const topCategory = categories.length ? categories[0][0] : "—";
    const cards = [
        {label: "المشاريع المعروضة", value: totalProjects, description: "حسب الفترة المختارة"},
        {label: "التقنيات المختلفة", value: new Set(projects.flatMap(project => project.tags)).size, description: "تقنيات فريدة"},
        {label: "متوسط التقنيات", value: averageTechnologies, description: "لكل مشروع"},
        {label: "الأكثر استخداماً", value: topTechnology, description: `ظهر في ${toEasternNumber(topTechnologyCount)} مشاريع`}
    ];
    container.innerHTML = cards.map(card => `
        <div class="pixel-card statistics-kpi">
            <div class="kpi-label">${card.label}</div>
            <div class="kpi-value">${typeof card.value === "number" ? toEasternNumber(card.value) : card.value}</div>
            <div class="kpi-description">${card.description}</div>
        </div>
    `).join("");
}

export function renderStatisticsTable(projects) {
    const body = document.getElementById("statisticsTableBody");
    if (!body) return;
    const totalProjects = getCompletedProjects().length;
    const projectCount = projects.length;
    const technologyUsage = getTechnologyUsage(projects);
    const categoryUsage = getCategoryUsage(projects);
    const totalTechnologies = new Set(projects.flatMap(project => project.tags)).size;
    const average = projectCount ? (projects.reduce((sum, project) => sum + project.tags.length, 0) / projectCount).toFixed(1) : "0.0";
    const topTechnology = technologyUsage.length ? technologyUsage[0] : ["—", 0];
    const topCategory = categoryUsage.length ? categoryUsage[0] : ["—", 0];
    const rows = [
        {name: "عدد المشاريع", value: projectCount, percentage: totalProjects ? `${Math.round(projectCount / totalProjects * 100)}%` : "0%", description: "عدد المشاريع ضمن الفلتر الحالي"},
        {name: "التقنيات المختلفة", value: totalTechnologies, percentage: "—", description: "عدد التقنيات الفريدة"},
        {name: "متوسط التقنيات", value: average, percentage: "—", description: "متوسط عدد التقنيات في المشروع"},
        {name: "التقنية الأكثر استخداماً", value: topTechnology[0], percentage: projectCount ? `${Math.round(topTechnology[1] / projectCount * 100)}%` : "0%", description: "نسبة المشاريع التي تستخدمها"},
        {name: "المجال الأكثر حضوراً", value: topCategory[0], percentage: projectCount ? `${Math.round(topCategory[1] / projectCount * 100)}%` : "0%", description: "الفئة الأكثر تمثيلاً"}
    ];
    body.innerHTML = rows.map(row => `
        <tr>
            <td>${row.name}</td>
            <td>${typeof row.value === "number" ? toEasternNumber(row.value) : row.value}</td>
            <td>${row.percentage}</td>
            <td>${row.description}</td>
        </tr>
    `).join("");
}