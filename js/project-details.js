import {data} from './data.js';
import {applyTheme, restoreThemeFromStorage} from './theme.js';
import {closeSkill, openSkill, initializeSkillPreviews} from './ui.js';
import {getProjectStatusLabel, getProjectStatusStageKey, getProjectStatusTooltipId, renderProjectStatusContent} from './project-status.js';
import {initializeProjectMediaLoading} from './media-loading.js';

export function findProjectById(projectId) {
    return [...data.projects, ...data.contributedProjects].find(project => project.id === projectId) || null;
}

export function buildProjectReturnUrl(project, pageUrl = "index.html") {
    if (!project || typeof project.id !== "string" || !project.id.trim()) return `${pageUrl}#projects`;
    return `${pageUrl}#project-${encodeURIComponent(project.id)}`;
}

export function buildProjectMetadata(project, pageUrl = "https://barmajaa.github.io/Barmajaa/project-details.html") {
    if (!project || typeof project !== "object" || typeof project.id !== "string" || !project.id.trim()) return null;

    const canonicalUrl = new URL(pageUrl);
    canonicalUrl.search = "";
    canonicalUrl.hash = "";
    canonicalUrl.searchParams.set("id", project.id);
    const previewMedia = Array.isArray(project.media)
        ? project.media.find(media => media?.type === "image" && getMediaSource(media.src))
            || project.media.find(media => getMediaSource(media?.poster))
        : null;
    const previewSource = previewMedia?.type === "image" ? getMediaSource(previewMedia.src) : getMediaSource(previewMedia?.poster);
    let image = "https://barmajaa.github.io/Barmajaa/BarmajaaPreview.png";

    if (previewSource) {
        try {
            const previewUrl = new URL(previewSource, canonicalUrl);
            if (["http:", "https:"].includes(previewUrl.protocol)) image = previewUrl.href;
        } catch {
            image = "https://barmajaa.github.io/Barmajaa/BarmajaaPreview.png";
        }
    }

    return {
        title: `${project.title || "مشروع"} | برمجة`,
        description: project.desc || "تفاصيل مشروع برمجي من أعمال فريق برمجة.",
        url: canonicalUrl.href,
        image,
        imageAlt: previewMedia?.alt || `${project.title || "مشروع"} من أعمال فريق برمجة`
    };
}

function applyProjectMetadata(project) {
    const metadata = buildProjectMetadata(project);
    if (!metadata) return;

    document.title = metadata.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", metadata.description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", metadata.url);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", metadata.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", metadata.description);
    document.querySelector('meta[property="og:image"]')?.setAttribute("content", metadata.image);
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute("content", metadata.imageAlt);
    document.querySelector('meta[property="og:url"]')?.setAttribute("content", metadata.url);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", metadata.title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", metadata.description);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute("content", metadata.image);
    document.querySelector('meta[name="twitter:image:alt"]')?.setAttribute("content", metadata.imageAlt);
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

function formatEasternNumber(value) {
    return String(value).replace(/\d/g, digit => "٠١٢٣٤٥٦٧٨٩"[digit]);
}

function formatWesternNumber(value) {
    return String(value).replace(/[٠-٩]/g, digit => "0123456789"["٠١٢٣٤٥٦٧٨٩".indexOf(digit)]);
}

function getMediaSource(source) {
    if (typeof source !== "string" || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(source) && !/^https?:\/\//i.test(source)) return "";
    return source;
}

function getExternalUrl(value) {
    if (typeof value !== "string") return "";
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
        return "";
    }
}

export function getProjectDownloads(project) {
    if (!Array.isArray(project?.downloads)) return [];
    return project.downloads.map(option => {
        const url = getExternalUrl(option?.url);
        if (typeof option?.label !== "string" || !option.label.trim() || !url) return null;
        return {label: option.label.trim(), url};
    }).filter(Boolean);
}

export function getProjectReleaseApiUrl(project) {
    const releasesLink = getExternalUrl(project?.releasesLink);
    if (!releasesLink) return "";

    try {
        const url = new URL(releasesLink);
        const match = url.hostname === "github.com" && url.pathname.match(/^\/([^/]+)\/([^/]+)\/releases\/?$/);
        if (!match) return "";
        return `https://api.github.com/repos/${encodeURIComponent(match[1])}/${encodeURIComponent(match[2])}/releases/latest`;
    } catch {
        return "";
    }
}

export async function fetchProjectReleaseAssets(project, fetchImplementation = globalThis.fetch) {
    const apiUrl = getProjectReleaseApiUrl(project);
    if (!apiUrl || typeof fetchImplementation !== "function") return [];

    try {
        const response = await fetchImplementation(apiUrl, {headers: {Accept: "application/vnd.github+json"}});
        if (!response?.ok) return [];
        const release = await response.json();
        return Array.isArray(release?.assets) ? release.assets : [];
    } catch {
        return [];
    }
}

function getDownloadPlatform(option) {
    const value = `${option.label} ${option.url}`.toLowerCase();
    if (/android|\.apk(?:$|[?#])/.test(value)) return "android";
    if (/windows?|win(?:32|64|x64|arm64)|\.(?:msi|exe|msix(?:bundle)?)(?:$|[?#])/.test(value)) return "windows";
    if (/linux|\.(?:deb|rpm|appimage|flatpak(?:ref|bundle)?)(?:$|[?#])/.test(value)) return "linux";
    return "";
}

function getDownloadOptions(project, releaseAssets) {
    const releaseDownloads = Array.isArray(releaseAssets) ? releaseAssets.map(asset => ({
        label: typeof asset?.name === "string" ? asset.name.trim() : "",
        url: getExternalUrl(asset?.browser_download_url)
    })).filter(option => option.label && option.url && getDownloadPlatform(option)) : [];
    const downloads = releaseDownloads.length ? releaseDownloads : getProjectDownloads(project);
    return downloads.map(option => ({...option, platform: getDownloadPlatform(option)})).filter(option => option.platform);
}

function renderDownloadList(downloads, platformLabel, isLoading) {
    if (!downloads.length) return `<button type="button" class="project-download-unavailable" disabled>${isLoading ? "جارٍ التحقق من الإصدار..." : "غير متوفر حاليًا"}</button>`;
    return `<ul class="project-download-list" aria-label="خيارات تنزيل ${escapeHtml(platformLabel)}">${downloads.map(option => `
        <li><a class="project-download-option" href="${escapeHtml(option.url)}" aria-label="تنزيل ${escapeHtml(platformLabel)}: ${escapeHtml(option.label)}" download><span class="project-download-option-icon" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 17v3h14v-3"/></svg></span><span class="project-download-option-details"><strong>تنزيل ملف التثبيت</strong><small dir="ltr">${escapeHtml(option.label)}</small></span></a></li>
    `).join("")}</ul>`;
}

export function renderProjectDownloads(project, releaseAssets = null, isLoading = false) {
    const downloads = getDownloadOptions(project, releaseAssets);
    const windowsDownloads = downloads.filter(option => option.platform === "windows");
    const linuxDownloads = downloads.filter(option => option.platform === "linux");
    const androidDownloads = downloads.filter(option => option.platform === "android");
    const releasesLink = getExternalUrl(project?.releasesLink);
    const releaseInfo = project?.releaseInfo && typeof project.releaseInfo === "object" ? project.releaseInfo : {};
    const directDownloads = downloads.length || isLoading ? "" : `
        <div class="project-download-empty" role="status">
            <span class="project-download-empty-mark" aria-hidden="true">i</span>
            <div>
                <strong>تعذّر جلب روابط التنزيل المباشرة حاليًا.</strong>
                ${releaseInfo.version ? `<span class="project-download-version">رقم الإصدار <bdi dir="ltr">${escapeHtml(releaseInfo.version)}</bdi></span>` : ""}
                ${releaseInfo.status ? `<p>${escapeHtml(releaseInfo.status)}</p>` : ""}
            </div>
        </div>
    `;
    const releaseSource = releasesLink ? `
        <section class="project-download-source" aria-labelledby="projectDownloadSourceTitle">
            <div class="project-download-source-heading">
                <div>
                    <h3 id="projectDownloadSourceTitle">GitHub Releases</h3>
                    <p>الإصدارات الرسمية وملفات التثبيت الخاصة بالمشروع.</p>
                </div>
            </div>
            <a class="project-download-release-link" href="${escapeHtml(releasesLink)}" target="_blank" rel="noopener noreferrer">
                <span>عرض الإصدارات على GitHub</span><span aria-hidden="true">↗</span>
            </a>
        </section>
    ` : "";

    return `<div class="project-download-panel">
        ${releaseSource}
        <section class="project-download-platforms" aria-label="خيارات تنزيل التطبيق حسب المنصة">
            <section class="project-download-platform-section" aria-labelledby="projectDownloadDesktopTitle">
                <h3 id="projectDownloadDesktopTitle">سطح المكتب</h3>
                <div class="project-download-platform-grid">
                    <section class="project-download-platform-group" aria-labelledby="projectDownloadWindowsTitle">
                        <h4 id="projectDownloadWindowsTitle">Windows 11</h4>
                        ${renderDownloadList(windowsDownloads, "Windows 11", isLoading)}
                    </section>
                    <section class="project-download-platform-group" aria-labelledby="projectDownloadLinuxTitle">
                        <h4 id="projectDownloadLinuxTitle">Linux</h4>
                        ${renderDownloadList(linuxDownloads, "Linux", isLoading)}
                    </section>
                </div>
            </section>
            <section class="project-download-platform-section" aria-labelledby="projectDownloadMobileTitle">
                <h3 id="projectDownloadMobileTitle">الموبايل</h3>
                <div class="project-download-platform-grid project-download-mobile-grid">
                    <section class="project-download-platform-group" aria-labelledby="projectDownloadAndroidTitle">
                        <h4 id="projectDownloadAndroidTitle">Android</h4>
                        ${renderDownloadList(androidDownloads, "Android", isLoading)}
                    </section>
                </div>
            </section>
        </section>
        ${directDownloads}
    </div>`;
}

export function renderProjectDetails(project) {
    if (!project || typeof project !== "object") return "";

    const metadata = [
        project.year && {label: "عام المشروع", value: formatEasternNumber(project.year), className: "project-detail-meta-year"},
        project.category && {label: "المنصة", value: project.category},
        {label: "الحالة", value: getProjectStatusLabel(project)},
        project.releaseInfo?.version && {label: "نسخة مرشحة", value: project.releaseInfo.version}
    ].filter(Boolean);
    const media = Array.isArray(project.media) ? project.media.filter(item => item && ["image", "video"].includes(item.type) && getMediaSource(item.src)) : [];
    const heroMedia = media[0] || null;
    const galleryMedia = heroMedia ? media.slice(1) : [];
    const features = Array.isArray(project.features) ? project.features.filter(item => typeof item === "string" || item && typeof item === "object") : [];
    const planningMethods = Array.isArray(project.planningMethods) ? project.planningMethods : [];
    const technicalDetails = Array.isArray(project.technicalDetails)
        ? project.technicalDetails.filter(item => item && typeof item === "object" && item.label && item.value)
        : [];
    const technologies = Array.isArray(project.tags) ? project.tags.filter(tag => typeof tag === "string" && tag.trim()) : [];
    const links = [
        {label: "مستودع GitHub", actionLabel: "استكشف المشروع على GitHub", href: getExternalUrl(project.githubLink)},
        {label: "الموقع الإلكتروني", href: getExternalUrl(project.websiteLink)}
    ].filter(link => link.href);
    const downloads = getProjectDownloads(project);
    const renderMedia = (item, isHero = false) => {
        const source = escapeHtml(getMediaSource(item.src));
        const alt = escapeHtml(item.alt || project.title || "وسائط المشروع");
        const caption = item.type === "video" && item.caption && !isHero ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : "";
        const isImage = item.type === "image";
        const content = item.type === "video"
            ? `<video controls preload="auto"${item.poster ? ` poster="${escapeHtml(getMediaSource(item.poster))}"` : ""} aria-label="${alt}"><source src="${source}"/>متصفحك لا يدعم تشغيل الفيديو.</video>`
            : `<img${isHero ? ' class="project-preview-image"' : ""} src="${source}" alt="${alt}" loading="eager" decoding="async"${isHero ? " fetchpriority=\"high\"" : ""} data-project-media-image/>`;
        const stageClasses = [isImage && "project-media-image-stage is-loading", isHero && "project-preview-stage"].filter(Boolean).join(" ");
        const loadingIndicator = isImage ? '<span class="project-media-loading" role="status" aria-label="جارٍ تحميل الصورة"><span class="project-media-loading-label">جارٍ تحميل الصورة</span><span class="project-media-loading-blocks" aria-hidden="true"><span class="project-media-loading-block"></span><span class="project-media-loading-block"></span><span class="project-media-loading-block"></span></span></span>' : "";
        return `<figure${stageClasses ? ` class="${stageClasses}"` : ""}>${content}${loadingIndicator}${caption}</figure>`;
    };

    return `
        <article class="pixel-card project-detail-card" aria-labelledby="projectDetailTitle">
            <header class="project-detail-hero">
                <div class="project-detail-hero-copy">
                    <p class="project-detail-eyebrow"><span>ملف المشروع</span><span>نظرة شاملة</span></p>
                    <h1 id="projectDetailTitle">${escapeHtml(project.title || "مشروع")}</h1>
                    <div class="project-detail-hero-badges">
                        ${project.category ? `<span class="project-detail-badge project-detail-badge-category${project.category === "Desktop" ? " project-detail-badge-desktop" : ""}">${escapeHtml(project.category)}</span>` : ""}
                        <span class="project-detail-badge project-detail-badge-status-${getProjectStatusStageKey(project)}"${getProjectStatusTooltipId(project, "details") ? ` tabindex="0" aria-describedby="${getProjectStatusTooltipId(project, "details")}"` : ""}>${renderProjectStatusContent(project, "details")}</span>
                    </div>
                    ${project.desc ? `<p class="project-detail-summary">${escapeHtml(project.desc)}</p>` : ""}
                    ${technologies.length ? `
                        <ul class="project-detail-hero-tags" aria-label="التقنيات الرئيسية">
                            ${technologies.slice(0, 3).map(tag => `<li class="project-detail-tech-tag"><button type="button" class="tag technology-tag project-detail-tech-button" data-technology="${escapeHtml(tag)}" aria-haspopup="dialog">${escapeHtml(tag)}</button></li>`).join("")}
                            ${technologies.length > 3 ? `<li class="project-detail-more-tags" dir="ltr">+${formatWesternNumber(technologies.length - 3)}</li>` : ""}
                        </ul>
                    ` : ""}
                    ${links.length || features.length || downloads.length || project.category === "Desktop" ? `
                        <div class="project-detail-hero-actions">
                            ${links.map((link, index) => `<a class="pixel-btn small-btn${index === 0 ? " project-detail-primary-link" : ""}" href="${escapeHtml(link.href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.actionLabel || link.label)}</a>`).join("")}
                            ${project.category === "Desktop" || downloads.length ? '<button type="button" class="pixel-btn small-btn project-detail-download-button" aria-haspopup="dialog" aria-controls="projectDownloadModal">تنزيل التطبيق <span aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path d="M12 3v11m0 0 4-4m-4 4-4-4M5 17v4h14v-4"/></svg></span></button>' : ""}
                            ${features.length ? '<a class="project-detail-explore" href="#projectFeaturesTitle">اكتشف المميزات <span aria-hidden="true">↓</span></a>' : ""}
                        </div>
                    ` : ""}
                </div>
                <div class="project-detail-hero-visual project-preview-frame">
                    ${heroMedia ? renderMedia(heroMedia, true) : '<div class="project-detail-hero-placeholder" aria-hidden="true"><span>&lt;/&gt;</span></div>'}
                </div>
            </header>
            <dl class="project-detail-meta">
                ${metadata.map(item => `<div${item.className ? ` class="${item.className}"` : ""}><dt>${item.label}</dt><dd${item.className ? ' dir="ltr"' : ""}>${escapeHtml(item.value)}</dd></div>`).join("")}
            </dl>
            <section class="project-detail-section" aria-labelledby="projectDescriptionTitle">
                <p class="project-detail-section-kicker">01 <span>عن الفكرة</span></p>
                <h2 id="projectDescriptionTitle">مساحة واحدة لتنظيم الصورة كاملة</h2>
                <p>${escapeHtml(project.longDescription || "لا تتوفر نبذة عن هذا المشروع حاليًا.")}</p>
            </section>
            ${features.length ? `
                <section class="project-detail-section" aria-labelledby="projectFeaturesTitle">
                    <p class="project-detail-section-kicker">02 <span>الإمكانات</span></p>
                    <div class="project-detail-section-heading">
                        <h2 id="projectFeaturesTitle">أدوات تساعدك على التقدّم</h2>
                        <span class="project-detail-count">${formatEasternNumber(features.length)} ميزات</span>
                    </div>
                    <div class="project-feature-grid">
                        ${features.map(feature => {
                            const title = typeof feature === "string" ? feature : feature.title || feature.name || "ميزة";
                            const description = typeof feature === "object" ? feature.description : "";
                            return `<article class="project-feature"><h3>${escapeHtml(title)}</h3>${description ? `<p>${escapeHtml(description)}</p>` : ""}</article>`;
                        }).join("")}
                    </div>
                </section>
            ` : ''}
            ${planningMethods.length ? `
                <section class="project-detail-section" aria-labelledby="projectPlanningTitle">
                    <p class="project-detail-section-kicker">03 <span>طرق العمل</span></p>
                    <h2 id="projectPlanningTitle">اختر أسلوب التخطيط المناسب</h2>
                    <p class="project-detail-section-intro">مجموعة من الأساليب المعروفة لتنظيم الأولويات والمهام، بحسب طبيعة العمل.</p>
                    <ul class="tag-list project-detail-tags">${planningMethods.map(method => `<li class="tag">${escapeHtml(method)}</li>`).join("")}</ul>
                </section>
            ` : ''}
            ${technologies.length ? `
                <section class="project-detail-section" aria-labelledby="projectTechnologiesTitle">
                    <p class="project-detail-section-kicker">04 <span>التقنيات</span></p>
                    <h2 id="projectTechnologiesTitle">مبني بأدوات حديثة</h2>
                    <ul class="tag-list project-detail-tags project-detail-tech-tags">${technologies.map(tag => `<li class="project-detail-tech-tag"><button type="button" class="tag technology-tag project-detail-tech-button" data-technology="${escapeHtml(tag)}" aria-haspopup="dialog">${escapeHtml(tag)}</button></li>`).join("")}</ul>
                </section>
            ` : ''}
            ${technicalDetails.length ? `
                <section class="project-detail-section" aria-labelledby="projectTechnicalDetailsTitle">
                    <p class="project-detail-section-kicker">05 <span>البنية</span></p>
                    <h2 id="projectTechnicalDetailsTitle">تفاصيل تقنية</h2>
                    <dl class="project-detail-tech">
                        ${technicalDetails.map(item => `<div><dt>${escapeHtml(item.label)}</dt><dd>${escapeHtml(item.value)}</dd></div>`).join("")}
                    </dl>
                </section>
            ` : ''}
            ${project.targetAudience || project.privacy ? `
                <div class="project-detail-insights">
                    ${project.targetAudience ? `
                        <section class="project-detail-insight" aria-labelledby="projectAudienceTitle">
                            <span class="project-detail-insight-mark" aria-hidden="true">01</span>
                            <h2 id="projectAudienceTitle">لمن صُمم؟</h2>
                            <p>${escapeHtml(project.targetAudience)}</p>
                        </section>
                    ` : ""}
                    ${project.privacy ? `
                        <section class="project-detail-insight project-detail-privacy" aria-labelledby="projectPrivacyTitle">
                            <span class="project-detail-insight-mark" aria-hidden="true">02</span>
                            <h2 id="projectPrivacyTitle">بياناتك تبقى محلية</h2>
                            <p>${escapeHtml(project.privacy)}</p>
                        </section>
                    ` : ""}
                </div>
            ` : ""}
            ${project.releaseInfo && (project.releaseInfo.status || project.releaseInfo.distribution) ? `
                <section class="project-detail-section project-detail-release" aria-labelledby="projectReleaseTitle">
                    <p class="project-detail-section-kicker">06 <span>التوفر</span></p>
                    <h2 id="projectReleaseTitle">الإصدار والتوفر</h2>
                    ${project.releaseInfo.version ? `<span class="project-detail-release-version">الإصدار ${escapeHtml(project.releaseInfo.version)}</span>` : ""}
                    ${project.releaseInfo.status ? `<p>${escapeHtml(project.releaseInfo.status)}</p>` : ""}
                    ${project.releaseInfo.distribution ? `<p>${escapeHtml(project.releaseInfo.distribution)}</p>` : ""}
                </section>
            ` : ''}
            ${galleryMedia.length ? `
                <section class="project-detail-section" aria-labelledby="projectMediaTitle">
                    <p class="project-detail-section-kicker">07 <span>من داخل التطبيق</span></p>
                    <h2 id="projectMediaTitle">لقطات ووسائط إضافية</h2>
                    <div class="project-detail-media">
                        ${galleryMedia.map(item => renderMedia(item)).join("")}
                    </div>
                </section>
            ` : ''}
        </article>
    `;
}

if (typeof document !== "undefined") {
    initializeSkillPreviews();
    restoreThemeFromStorage();
    document.querySelectorAll(".theme-swatch").forEach(swatch => {
        swatch.addEventListener("click", () => applyTheme(swatch.dataset.color, swatch.dataset.light, swatch.dataset.dim, swatch));
    });
    const skillModal = document.getElementById("skillModal");
    const downloadModal = document.getElementById("projectDownloadModal");
    let downloadModalTrigger = null;
    let downloadLookupId = 0;
    const closeDownloadModal = () => {
        if (!downloadModal) return;
        downloadModal.classList.remove("active");
        downloadModal.setAttribute("aria-hidden", "true");
        if (downloadModalTrigger?.isConnected) downloadModalTrigger.focus();
        downloadModalTrigger = null;
    };
    skillModal?.addEventListener("click", event => {
        if (event.target === skillModal) closeSkill();
    });
    document.getElementById("skillModalClose")?.addEventListener("click", closeSkill);
    downloadModal?.addEventListener("click", event => {
        if (event.target === downloadModal) closeDownloadModal();
    });
    document.getElementById("projectDownloadModalClose")?.addEventListener("click", closeDownloadModal);
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && skillModal?.classList.contains("active")) closeSkill();
        if (event.key === "Escape" && downloadModal?.classList.contains("active")) closeDownloadModal();
    });

    const project = findProjectById(new URLSearchParams(window.location.search).get("id"));
    const details = document.getElementById("projectDetails");
    const notFound = document.getElementById("projectNotFound");
    const loadingStatus = document.getElementById("projectDetailsStatus");

    if (project) {
        document.querySelector(".project-details-back-link")?.setAttribute("href", buildProjectReturnUrl(project));
        details.innerHTML = renderProjectDetails(project);
        initializeProjectMediaLoading(details);
        details.querySelectorAll(".technology-tag").forEach(button => {
            button.addEventListener("click", () => openSkill(button.dataset.technology, button));
        });
        details.querySelector(".project-detail-download-button")?.addEventListener("click", event => {
            if (!downloadModal) return;
            const downloadOptions = document.getElementById("projectDownloadOptions");
            const currentLookupId = ++downloadLookupId;
            downloadOptions.innerHTML = renderProjectDownloads(project, null, true);
            downloadOptions.setAttribute("aria-busy", "true");
            downloadModalTrigger = event.currentTarget;
            downloadModal.classList.add("active");
            downloadModal.setAttribute("aria-hidden", "false");
            document.getElementById("projectDownloadModalClose").focus();
            fetchProjectReleaseAssets(project).then(releaseAssets => {
                if (currentLookupId !== downloadLookupId || !downloadModal.classList.contains("active")) return;
                downloadOptions.innerHTML = renderProjectDownloads(project, releaseAssets);
                downloadOptions.setAttribute("aria-busy", "false");
            });
        });
        details.hidden = false;
        applyProjectMetadata(project);
    } else {
        notFound.hidden = false;
    }
    loadingStatus.hidden = true;
}