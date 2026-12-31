import {data} from './data.js';
import {toEasternNumber, getAllTechnologies, getSkillDetails, getMemberExperience, getTotalExperience, getTopTechnologyFromCVs, getAverageTechnologiesPerMember, getProjectsByYear, getTechnologyUsage, getCategoryUsage, getCompletedProjects} from './utils.js';
import {getProjectStatusStageKey, getProjectStatusTooltipId, renderProjectStatusContent} from './project-status.js';
import {initializeProjectMediaLoading} from './media-loading.js';

export function renderStats() {
    const container = document.getElementById("statsContainer");
    if (!container) return;
    const totalExperience = getTotalExperience();
    const technologyCount = getAllTechnologies().length;
    const stats = [
        {label: "مشروع مكتمل", target: getCompletedProjects().length},
        {label: "إجمالي أعوام خبرة الفريق", target: totalExperience},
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
    const projectLists = [
        {containerId: "projectsContainer", projects: data.projects},
        {containerId: "contributedProjectsContainer", projects: data.contributedProjects}
    ];
    projectLists.forEach(({containerId, projects}) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        container.innerHTML = projects.map((project, index) => `
        <div id="project-${encodeURIComponent(project.id)}" class="pixel-card project-card project-card-${getProjectStatusStageKey(project)}" data-delay="${index * 80}">
            <div class="proj-head">
                <h3>${project.title}</h3>
                <span class="proj-meta">
                    <span class="proj-year" aria-label="عام المشروع: ${escapeHtml(project.year)}" dir="ltr">${toEasternNumber(project.year)}</span>
                    ${project.category ? `<span class="proj-category${project.category === 'Desktop' ? ' proj-category-desktop' : ''}">${escapeHtml(project.category)}</span>` : ''}
                    <span class="proj-status proj-status-${getProjectStatusStageKey(project)}"${getProjectStatusTooltipId(project, "card") ? ` tabindex="0" aria-describedby="${getProjectStatusTooltipId(project, "card")}"` : ""}>${renderProjectStatusContent(project, "card")}</span>
                </span>
            </div>
            ${renderProjectMedia(project)}
            <p>${project.desc}</p>
            <div class="tag-list">${project.tags.map(tag => `<button type="button" class="tag technology-tag" data-technology="${escapeHtml(tag)}" aria-haspopup="dialog">${escapeHtml(tag)}</button>`).join("")}</div>
            <div class="project-links">
                <a class="pixel-btn small-btn" href="project-details.html?id=${encodeURIComponent(project.id)}">تفاصيل المشروع</a>
                ${project.githubLink ? `<a class="pixel-btn small-btn" href="${project.githubLink}" target="_blank" rel="noopener noreferrer">مستودع GitHub</a>` : `<span class="pixel-btn small-btn project-link-disabled" aria-disabled="true">مستودع GitHub</span>`}
                ${project.websiteLink ? `<a class="pixel-btn small-btn" href="${project.websiteLink}" target="_blank" rel="noopener noreferrer">الموقع الإلكتروني</a>` : `<span class="pixel-btn small-btn project-link-disabled" aria-disabled="true">الموقع الإلكتروني</span>`}
            </div>
        </div>
    `).join("");
        initializeProjectMediaLoading(container);
        container.querySelectorAll(".technology-tag").forEach(button => {
            button.addEventListener("click", () => openSkill(button.dataset.technology, button));
        });
        initializeProjectMedia(container);
    });
}

export function renderSponsors() {
    const container = document.getElementById("sponsorsContainer");
    if (!container) return;
    const sponsors = Array.isArray(data.sponsors)
        ? data.sponsors.filter(sponsor => sponsor && typeof sponsor.name === "string" && sponsor.name.trim())
        : [];

    if (!sponsors.length) {
        container.innerHTML = `
            <li class="pixel-card sponsor-empty" role="status">
                <div>
                    <h3>لا توجد جهات راعية معلنة حاليًا</h3>
                    <p>سيُعلن عن الجهات الداعمة هنا بعد تأكيد الشراكة.</p>
                </div>
            </li>`;
        return;
    }

    container.innerHTML = sponsors.map((sponsor, index) => {
        const name = sponsor.name.trim();
        const description = typeof sponsor.description === "string" ? sponsor.description.trim() : "";
        const website = getSafeExternalUrl(sponsor.website);
        return `
            <li class="pixel-card sponsor-card" data-delay="${index * 80}">
                <span class="sponsor-mark" aria-hidden="true">${escapeHtml(name.slice(0, 1))}</span>
                <div class="sponsor-card-content">
                    <h3>${escapeHtml(name)}</h3>
                    ${description ? `<p>${escapeHtml(description)}</p>` : ""}
                    ${website ? `<a class="sponsor-link" href="${escapeHtml(website)}" target="_blank" rel="noopener noreferrer" aria-label="زيارة الموقع الإلكتروني لـ ${escapeHtml(name)}">زيارة الموقع الإلكتروني <span aria-hidden="true">↗</span></a>` : ""}
                </div>
            </li>`;
    }).join("");
}

const PROJECT_MEDIA_ICON_SPRITE = "images/icons/media.svg";

function projectMediaIcon(name) {
    return `<svg class="project-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="${PROJECT_MEDIA_ICON_SPRITE}#${name}"></use></svg>`;
}

function setProjectMediaIcon(button, name) {
    button.querySelector("use").setAttribute("href", `${PROJECT_MEDIA_ICON_SPRITE}#${name}`);
}

function renderProjectMedia(project) {
    const media = Array.isArray(project.media) ? project.media.filter(item => item && item.src && ["image", "video"].includes(item.type)) : [];
    if (!media.length) return "";

    return `
        <div class="project-media-carousel project-preview-frame" data-project-carousel dir="rtl" role="region" aria-label="معاينة وسائط ${escapeHtml(project.title)}">
            <div class="project-media-slides project-preview-stage">
                ${media.map((item, index) => `
                    <div class="project-media-slide${index === 0 ? ' active' : ''}${item.type === "image" ? ' project-media-image-stage is-loading' : ''}" data-media-slide ${index === 0 ? '' : 'hidden'}>
                        ${item.type === "video" ? `
                            <div class="project-video-player" data-video-player>
                                <video class="project-video-player-video" src="${escapeHtml(item.src)}"${item.poster ? ` poster="${escapeHtml(item.poster)}"` : ''} muted playsinline preload="auto" aria-label="${escapeHtml(item.alt || project.title)}"></video>
                                <div class="project-video-controls" data-video-controls>
                                    <button class="project-video-control" type="button" data-video-play aria-label="تشغيل الفيديو">${projectMediaIcon("play")}</button>
                                    <time class="project-video-time" data-video-current>٠:٠٠</time>
                                    <input class="project-video-seek" type="range" data-video-seek min="0" max="100" value="0" step="0.1" aria-label="موضع الفيديو" disabled/>
                                    <time class="project-video-time" data-video-duration>٠:٠٠</time>
                                    <button class="project-video-control" type="button" data-video-mute aria-label="تشغيل الصوت" aria-pressed="false">${projectMediaIcon("volume-muted")}</button>
                                </div>
                            </div>
                            <button class="project-media-expand" type="button" data-video-expand aria-label="تكبير معاينة الفيديو">${projectMediaIcon("expand")}</button>
                        ` : `
                            <img class="project-preview-image" src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt || project.title)}" loading="eager" decoding="async" data-project-image data-project-media-image role="button" tabindex="0" aria-label="فتح الصورة المكبرة: ${escapeHtml(item.alt || project.title)}"/>
                            <span class="project-media-loading" role="status" aria-label="جارٍ تحميل الصورة"><span class="project-media-loading-label">جارٍ تحميل الصورة</span><span class="project-media-loading-blocks" aria-hidden="true"><span class="project-media-loading-block"></span><span class="project-media-loading-block"></span><span class="project-media-loading-block"></span></span></span>
                        `}
                        ${item.type === "video" && item.caption ? `<span class="project-media-caption">${escapeHtml(item.caption)}</span>` : ''}
                    </div>
                `).join("")}
            </div>
            ${media.length > 1 ? `
                <div class="project-media-toolbar">
                    <button class="project-media-control project-media-previous" type="button" data-media-previous aria-label="الوسيط السابق"><span aria-hidden="true">${projectMediaIcon("chevron-right")}</span></button>
                    <div class="project-media-indicators" aria-label="اختيار الوسيط">
                        ${media.map((item, index) => `<button class="project-media-indicator${index === 0 ? ' active' : ''}" type="button" data-media-index="${index}" aria-label="عرض الوسيط ${toEasternNumber(index + 1)}" aria-pressed="${index === 0}"></button>`).join("")}
                    </div>
                    <button class="project-media-control project-media-next" type="button" data-media-next aria-label="الوسيط التالي"><span aria-hidden="true">${projectMediaIcon("chevron-left")}</span></button>
                    <span class="project-media-count" data-media-count dir="rtl" aria-live="polite">${toEasternNumber(1)} / ${toEasternNumber(media.length)}</span>
                </div>
            ` : ''}
        </div>
    `;
}

let projectImageViewer = null;
let projectImageViewerImages = [];
let projectImageViewerIndex = 0;
let projectImageViewerTrigger = null;
let projectImageViewerRestoreCarousel = null;
let projectImageViewerPreviousOverflow = "";
let projectVideoViewer = null;
let projectVideoViewerPlayer = null;
let projectVideoViewerTrigger = null;
let projectVideoViewerPlayerParent = null;
let projectVideoViewerPlayerNextSibling = null;
let projectVideoViewerPreviousOverflow = "";

function initializeProjectImageViewer(carousel, slides, restoreCarouselSlide) {
    const images = slides.flatMap((slide, slideIndex) => {
        const image = slide.querySelector("[data-project-image]");
        if (!image) return [];
        const caption = slide.querySelector(".project-media-caption");
        return [{slideIndex, src: image.getAttribute("src"), alt: image.alt, caption: caption ? caption.textContent : ""}];
    });
    if (!images.length) return;

    ensureProjectImageViewer();
    const imageElements = Array.from(carousel.querySelectorAll("[data-project-image]"));
    imageElements.forEach((image, index) => {
        image.addEventListener("click", () => openProjectImageViewer(images, index, image, restoreCarouselSlide));
        image.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            openProjectImageViewer(images, index, image, restoreCarouselSlide);
        });
    });
}

function ensureProjectImageViewer() {
    if (projectImageViewer) return;

    projectImageViewer = document.createElement("div");
    projectImageViewer.className = "project-image-viewer";
    projectImageViewer.setAttribute("data-project-image-viewer", "");
    projectImageViewer.setAttribute("role", "dialog");
    projectImageViewer.setAttribute("aria-modal", "true");
    projectImageViewer.setAttribute("aria-label", "عارض صور المشروع");
    projectImageViewer.setAttribute("aria-hidden", "true");
    projectImageViewer.tabIndex = -1;
    projectImageViewer.innerHTML = `
        <button class="project-image-viewer-control project-image-viewer-close" type="button" data-image-viewer-close aria-label="إغلاق الصورة">${projectMediaIcon("close")}</button>
        <button class="project-image-viewer-control project-image-viewer-previous" type="button" data-image-viewer-previous aria-label="الصورة التالية"><span aria-hidden="true">${projectMediaIcon("chevron-left")}</span></button>
        <div class="project-image-viewer-content">
            <img class="project-image-viewer-image" data-image-viewer-image alt=""/>
            <p class="project-image-viewer-caption" data-image-viewer-caption hidden></p>
            <span class="project-image-viewer-count" data-image-viewer-count aria-live="polite"></span>
        </div>
        <button class="project-image-viewer-control project-image-viewer-next" type="button" data-image-viewer-next aria-label="الصورة السابقة"><span aria-hidden="true">${projectMediaIcon("chevron-right")}</span></button>
    `;
    document.body.appendChild(projectImageViewer);

    const closeButton = projectImageViewer.querySelector("[data-image-viewer-close]");
    const previousButton = projectImageViewer.querySelector("[data-image-viewer-previous]");
    const nextButton = projectImageViewer.querySelector("[data-image-viewer-next]");
    closeButton.addEventListener("click", closeProjectImageViewer);
    previousButton.addEventListener("click", () => showProjectImageViewerImage(projectImageViewerIndex + 1));
    nextButton.addEventListener("click", () => showProjectImageViewerImage(projectImageViewerIndex - 1));
    projectImageViewer.addEventListener("click", event => {
        if (event.target === projectImageViewer) closeProjectImageViewer();
    });
    projectImageViewer.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeProjectImageViewer();
        } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            showProjectImageViewerImage(projectImageViewerIndex + 1);
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            showProjectImageViewerImage(projectImageViewerIndex - 1);
        } else if (event.key === "Tab") {
            const focusable = Array.from(projectImageViewer.querySelectorAll("button:not(:disabled):not([hidden])"));
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

function openProjectImageViewer(images, index, trigger, restoreCarouselSlide) {
    projectImageViewerImages = images;
    projectImageViewerIndex = index;
    projectImageViewerTrigger = trigger;
    projectImageViewerRestoreCarousel = restoreCarouselSlide;
    projectImageViewerPreviousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    projectImageViewer.classList.add("active");
    projectImageViewer.setAttribute("aria-hidden", "false");
    showProjectImageViewerImage(index);
    projectImageViewer.querySelector("[data-image-viewer-close]").focus();
}

function showProjectImageViewerImage(index) {
    if (!projectImageViewer || !projectImageViewerImages.length) return;
    projectImageViewerIndex = Math.max(0, Math.min(index, projectImageViewerImages.length - 1));
    const image = projectImageViewerImages[projectImageViewerIndex];
    const imageElement = projectImageViewer.querySelector("[data-image-viewer-image]");
    const caption = projectImageViewer.querySelector("[data-image-viewer-caption]");
    const previousButton = projectImageViewer.querySelector("[data-image-viewer-previous]");
    const nextButton = projectImageViewer.querySelector("[data-image-viewer-next]");
    imageElement.src = image.src;
    imageElement.alt = image.alt;
    caption.textContent = image.caption;
    caption.hidden = !image.caption;
    previousButton.disabled = projectImageViewerIndex === projectImageViewerImages.length - 1;
    nextButton.disabled = projectImageViewerIndex === 0;
    previousButton.hidden = projectImageViewerImages.length < 2;
    nextButton.hidden = projectImageViewerImages.length < 2;
    projectImageViewer.querySelector("[data-image-viewer-count]").textContent = `${toEasternNumber(projectImageViewerIndex + 1)} / ${toEasternNumber(projectImageViewerImages.length)}`;
}

function closeProjectImageViewer() {
    if (!projectImageViewer || !projectImageViewer.classList.contains("active")) return;
    projectImageViewer.classList.remove("active");
    projectImageViewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = projectImageViewerPreviousOverflow;
    projectImageViewer.querySelector("[data-image-viewer-image]").removeAttribute("src");
    const trigger = projectImageViewerTrigger;
    const image = projectImageViewerImages[projectImageViewerIndex];
    const restoreCarouselSlide = projectImageViewerRestoreCarousel;
    projectImageViewerImages = [];
    projectImageViewerTrigger = null;
    projectImageViewerRestoreCarousel = null;
    if (image && restoreCarouselSlide) restoreCarouselSlide(image.slideIndex);
    if (trigger && trigger.isConnected) trigger.focus();
}

function initializeProjectVideoViewer(slides) {
    const videos = slides.flatMap(slide => {
        const video = slide.querySelector("video");
        const player = slide.querySelector("[data-video-player]");
        const button = slide.querySelector("[data-video-expand]");
        return video && player && button ? [{video, player, button, caption: slide.querySelector(".project-media-caption")}] : [];
    });
    if (!videos.length) return;

    ensureProjectVideoViewer();
    videos.forEach(({video, player, button, caption}) => {
        initializeProjectVideoControls(player, video);
        button.addEventListener("click", () => openProjectVideoViewer(player, button, caption));
    });
}

function initializeProjectVideoControls(player, video) {
    const playButton = player.querySelector("[data-video-play]");
    const muteButton = player.querySelector("[data-video-mute]");
    const seekInput = player.querySelector("[data-video-seek]");
    const currentTime = player.querySelector("[data-video-current]");
    const durationTime = player.querySelector("[data-video-duration]");

    function updateControls() {
        const duration = Number.isFinite(video.duration) ? video.duration : 0;
        const current = Number.isFinite(video.currentTime) ? video.currentTime : 0;
        currentTime.textContent = formatProjectVideoTime(current);
        durationTime.textContent = formatProjectVideoTime(duration);
        seekInput.disabled = duration <= 0;
        seekInput.value = duration > 0 ? String(current / duration * 100) : "0";
        seekInput.setAttribute("aria-valuetext", `${formatProjectVideoTime(current)} من ${formatProjectVideoTime(duration)}`);
        playButton.setAttribute("aria-label", video.paused || video.ended ? "تشغيل الفيديو" : "إيقاف الفيديو مؤقتًا");
        setProjectMediaIcon(playButton, video.paused || video.ended ? "play" : "pause");
        muteButton.setAttribute("aria-label", video.muted ? "تشغيل الصوت" : "كتم الصوت");
        muteButton.setAttribute("aria-pressed", String(video.muted));
        setProjectMediaIcon(muteButton, video.muted ? "volume-muted" : "volume");
    }

    playButton.addEventListener("click", () => {
        if (video.paused || video.ended) {
            const playback = video.play();
            if (playback && typeof playback.catch === "function") playback.catch(updateControls);
        } else {
            video.pause();
        }
    });
    muteButton.addEventListener("click", () => {
        video.muted = !video.muted;
        updateControls();
    });
    seekInput.addEventListener("input", () => {
        if (!Number.isFinite(video.duration) || video.duration <= 0) return;
        video.currentTime = video.duration * Number(seekInput.value) / 100;
    });
    ["durationchange", "loadedmetadata", "timeupdate", "seeked", "play", "pause", "ended", "volumechange"].forEach(eventName => {
        video.addEventListener(eventName, updateControls);
    });
    updateControls();
}

function formatProjectVideoTime(seconds) {
    const totalSeconds = Math.floor(Math.max(0, seconds));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor(totalSeconds % 3600 / 60);
    const remainingSeconds = String(totalSeconds % 60).padStart(2, "0");
    const time = hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${remainingSeconds}` : `${minutes}:${remainingSeconds}`;
    return toEasternNumber(time);
}

function ensureProjectVideoViewer() {
    if (projectVideoViewer) return;

    projectVideoViewer = document.createElement("div");
    projectVideoViewer.className = "project-video-viewer";
    projectVideoViewer.setAttribute("data-project-video-viewer", "");
    projectVideoViewer.setAttribute("role", "dialog");
    projectVideoViewer.setAttribute("aria-modal", "true");
    projectVideoViewer.setAttribute("aria-label", "معاينة فيديو المشروع");
    projectVideoViewer.setAttribute("aria-hidden", "true");
    projectVideoViewer.tabIndex = -1;
    projectVideoViewer.innerHTML = `
        <button class="project-video-viewer-close" type="button" data-video-viewer-close aria-label="إغلاق الفيديو">${projectMediaIcon("close")}</button>
        <div class="project-video-viewer-content">
            <div class="project-video-viewer-slot" data-video-viewer-slot></div>
            <p class="project-video-viewer-caption" data-video-viewer-caption hidden></p>
        </div>
    `;
    document.body.appendChild(projectVideoViewer);

    const closeButton = projectVideoViewer.querySelector("[data-video-viewer-close]");
    closeButton.addEventListener("click", closeProjectVideoViewer);
    projectVideoViewer.addEventListener("click", event => {
        if (event.target === projectVideoViewer) closeProjectVideoViewer();
    });
    projectVideoViewer.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            event.preventDefault();
            closeProjectVideoViewer();
        } else if (event.key === "Tab") {
            const focusable = Array.from(projectVideoViewer.querySelectorAll("button:not(:disabled), input:not(:disabled)"));
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
}

function openProjectVideoViewer(player, trigger, caption) {
    projectVideoViewerPlayer = player;
    projectVideoViewerTrigger = trigger;
    projectVideoViewerPlayerParent = player.parentNode;
    projectVideoViewerPlayerNextSibling = player.nextSibling;
    projectVideoViewerPreviousOverflow = document.body.style.overflow;
    const captionElement = projectVideoViewer.querySelector("[data-video-viewer-caption]");
    captionElement.textContent = caption ? caption.textContent : "";
    captionElement.hidden = !captionElement.textContent;
    player.classList.add("project-video-viewer-player");
    projectVideoViewer.querySelector("[data-video-viewer-slot]").appendChild(player);
    document.body.style.overflow = "hidden";
    projectVideoViewer.classList.add("active");
    projectVideoViewer.setAttribute("aria-hidden", "false");
    projectVideoViewer.querySelector("[data-video-viewer-close]").focus();
}

function closeProjectVideoViewer() {
    if (!projectVideoViewer || !projectVideoViewer.classList.contains("active")) return;
    const player = projectVideoViewerPlayer;
    if (player && projectVideoViewerPlayerParent) {
        const video = player.querySelector("video");
        video.pause();
        player.classList.remove("project-video-viewer-player");
        if (projectVideoViewerPlayerNextSibling && projectVideoViewerPlayerNextSibling.parentNode === projectVideoViewerPlayerParent) {
            projectVideoViewerPlayerParent.insertBefore(player, projectVideoViewerPlayerNextSibling);
        } else {
            projectVideoViewerPlayerParent.appendChild(player);
        }
    }
    projectVideoViewer.classList.remove("active");
    projectVideoViewer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = projectVideoViewerPreviousOverflow;
    const trigger = projectVideoViewerTrigger;
    projectVideoViewerPlayer = null;
    projectVideoViewerTrigger = null;
    projectVideoViewerPlayerParent = null;
    projectVideoViewerPlayerNextSibling = null;
    if (trigger && trigger.isConnected) trigger.focus();
}

function initializeProjectMedia(container) {
    const carousels = Array.from(container.querySelectorAll("[data-project-carousel]"));
    if (!carousels.length) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    carousels.forEach(carousel => {
        const slides = Array.from(carousel.querySelectorAll("[data-media-slide]"));
        initializeProjectImageViewer(carousel, slides, slides.length > 1 ? index => showSlide(index, false) : null);
        initializeProjectVideoViewer(slides);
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
            if (!carouselVisible || paused || reducedMotion || (projectVideoViewer && projectVideoViewer.classList.contains("active")) || currentIndex === slides.length - 1 || (activeVideo && !activeVideo.paused && !activeVideo.ended)) return;
            timer = setTimeout(() => {
                timer = null;
                if (!projectVideoViewer || !projectVideoViewer.classList.contains("active")) showSlide(currentIndex + 1);
            }, interval);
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

            scheduleAdvance();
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
                if (carouselVisible && slide === slides[currentIndex] && (!projectVideoViewer || !projectVideoViewer.classList.contains("active"))) showSlide(currentIndex + 1);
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

function getSafeExternalUrl(value) {
    if (typeof value !== "string") return "";
    const url = value.trim();
    return /^https?:\/\/[^\s"'<>]+$/i.test(url) ? url : "";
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

let skillPreview = null;
let activeSkillPreviewTrigger = null;
let skillPreviewListenersInitialized = false;

function hideSkillPreview(trigger) {
    if (!skillPreview || (trigger && activeSkillPreviewTrigger !== trigger)) return;
    if (activeSkillPreviewTrigger?.getAttribute("aria-describedby") === skillPreview.id) {
        activeSkillPreviewTrigger.removeAttribute("aria-describedby");
    }
    skillPreview.hidden = true;
    activeSkillPreviewTrigger = null;
}

function positionSkillPreview(trigger) {
    const triggerRect = trigger.getBoundingClientRect();
    const previewRect = skillPreview.getBoundingClientRect();
    const margin = 16;
    const left = Math.max(margin, Math.min(
        triggerRect.left + triggerRect.width / 2 - previewRect.width / 2,
        window.innerWidth - previewRect.width - margin
    ));
    const placeAbove = triggerRect.top >= previewRect.height + 24 || triggerRect.bottom + previewRect.height + 24 > window.innerHeight;
    const top = placeAbove
        ? Math.max(margin, triggerRect.top - previewRect.height - 12)
        : Math.min(window.innerHeight - previewRect.height - margin, triggerRect.bottom + 12);
    const arrowX = Math.max(12, Math.min(triggerRect.left + triggerRect.width / 2 - left, previewRect.width - 12));

    skillPreview.dataset.placement = placeAbove ? "above" : "below";
    skillPreview.style.left = `${left}px`;
    skillPreview.style.top = `${top}px`;
    skillPreview.style.setProperty("--skill-preview-arrow-x", `${arrowX}px`);
}

function showSkillPreview(trigger) {
    const previewSupported = typeof window !== "undefined"
        && (typeof window.matchMedia === "function"
            ? window.matchMedia("(min-width: 1025px) and (hover: hover) and (pointer: fine)").matches
            : window.innerWidth > 1024);
    if (!previewSupported) {
        hideSkillPreview();
        return;
    }

    const details = getSkillDetails(trigger.dataset.technology);
    if (!details?.description) {
        hideSkillPreview();
        return;
    }

    skillPreview.querySelector(".skill-preview-description").textContent = details.description;
    if (activeSkillPreviewTrigger && activeSkillPreviewTrigger !== trigger) {
        activeSkillPreviewTrigger.removeAttribute("aria-describedby");
    }
    activeSkillPreviewTrigger = trigger;
    trigger.setAttribute("aria-describedby", skillPreview.id);
    skillPreview.hidden = false;
    positionSkillPreview(trigger);
}

export function initializeSkillPreviews() {
    if (typeof document === "undefined" || skillPreviewListenersInitialized) return;
    skillPreviewListenersInitialized = true;
    skillPreview = document.createElement("div");
    skillPreview.className = "skill-preview";
    skillPreview.id = "skillPreview";
    skillPreview.setAttribute("role", "tooltip");
    skillPreview.hidden = true;
    const label = document.createElement("span");
    label.className = "skill-preview-label";
    label.textContent = "تفاصيل التقنية";
    const description = document.createElement("p");
    description.className = "skill-preview-description";
    skillPreview.append(label, description);
    document.body.append(skillPreview);

    const getTrigger = target => target instanceof Element ? target.closest("[data-technology]") : null;
    document.addEventListener("pointerover", event => {
        if (event.pointerType === "touch") return;
        const trigger = getTrigger(event.target);
        if (!trigger || trigger.contains(event.relatedTarget)) return;
        showSkillPreview(trigger);
    });
    document.addEventListener("pointerout", event => {
        const trigger = getTrigger(event.target);
        if (!trigger || trigger.contains(event.relatedTarget)) return;
        hideSkillPreview(trigger);
    });
    document.addEventListener("focusin", event => {
        const trigger = getTrigger(event.target);
        if (trigger) showSkillPreview(trigger);
    });
    document.addEventListener("focusout", event => {
        const trigger = getTrigger(event.target);
        if (trigger && !trigger.contains(event.relatedTarget)) hideSkillPreview(trigger);
    });
    window.addEventListener("resize", () => hideSkillPreview());
    window.addEventListener("scroll", () => hideSkillPreview(), true);
}

export function renderSkills() {
    const container = document.getElementById("skillsContainer");
    if (!container) return;
    const technologies = getAllTechnologies();
    container.innerHTML = technologies.map((technology, index) => `
        <button type="button" class="skill-card" data-technology="${escapeHtml(technology)}" data-delay="${index * 50}" aria-haspopup="dialog">
            <span class="skill-name">${escapeHtml(technology)}</span>
        </button>
    `).join("");
    container.querySelectorAll(".skill-card").forEach((button, index) => {
        button.addEventListener("click", () => openSkill(technologies[index], button));
    });
}

let skillModalTrigger = null;

export function openSkill(technology, trigger) {
    const modal = document.getElementById("skillModal");
    if (!modal) return;
    hideSkillPreview();
    const details = getSkillDetails(technology);
    document.getElementById("skillModalTitle").textContent = technology;
    document.getElementById("skillModalDescription").textContent = details?.description || "لا تتوفر تفاصيل لهذه المهارة حاليًا.";
    const quote = document.getElementById("skillModalQuote");
    quote.textContent = details?.quote || "";
    quote.hidden = !details?.quote;
    const source = document.getElementById("skillModalSource");
    source.href = details?.url || "#";
    source.textContent = details?.source ? `المصدر: ${details.source}` : "المصدر غير متوفر";
    source.hidden = !details?.url;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    skillModalTrigger = trigger;
    document.getElementById("skillModalClose").focus();
}

export function closeSkill() {
    const modal = document.getElementById("skillModal");
    if (!modal) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    if (skillModalTrigger) skillModalTrigger.focus();
    skillModalTrigger = null;
}

export function renderContacts() {
    const container = document.getElementById("contactLinks");
    if (!container) return;
    const renderAudience = audience => audience
        ? `<div class="contact-audience" data-audience-count="${audience.id}" data-audience-label="${audience.label}" role="status" aria-live="polite">جارٍ تحميل العدد...</div>`
        : "";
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
                        ${renderAudience(item.audience)}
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
                ${renderAudience(contact.audience)}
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
            <p><strong>أعوام الخبرة:</strong> ${toEasternNumber(experience)}</p>
        </div>
        <div class="cv-details">
    `;

    Object.entries(member.cvDetails).forEach(([category, techs]) => {
        html += `
            <div class="cv-category">
                <div class="cv-category-title">${escapeHtml(category)}</div>
                <div class="cv-tech-list">
                    ${techs.map(tech => `<button type="button" class="cv-tech-tag" aria-haspopup="dialog">${escapeHtml(tech)}</button>`).join('')}
                </div>
            </div>
        `;
    });

    html += `</div>`;
    content.innerHTML = html;
    content.querySelectorAll(".cv-tech-tag").forEach(button => {
        button.addEventListener("click", () => openSkill(button.textContent, button));
    });
    document.getElementById("cvModal").classList.add("active");
}

export function closeCV() {
    document.getElementById("cvModal").classList.remove("active");
}

export function renderHomeAnalysis() {
    const yearStats = getProjectsByYear();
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