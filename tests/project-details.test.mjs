import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {data} from "../js/data.js";
import {findProjectById, getProjectDownloads, renderProjectDetails, renderProjectDownloads} from "../js/project-details.js";
import {getProjectStatusLabel, getProjectStatusStageKey, renderProjectStatusContent} from "../js/project-status.js";

const detailsPage = await readFile(new URL("../project-details.html", import.meta.url), "utf8");
const ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
const projectDetailsScript = await readFile(new URL("../js/project-details.js", import.meta.url), "utf8");
const componentStyles = await readFile(new URL("../css/components.css", import.meta.url), "utf8");
const detailStyles = await readFile(new URL("../css/project-details.css", import.meta.url), "utf8");
const responsiveStyles = await readFile(new URL("../css/responsive.css", import.meta.url), "utf8");

test("project cards provide a link to their matching details page", () => {
    assert.ok(data.projects.every(project => project.id));
    assert.match(ui, /project-details\.html\?id=\$\{encodeURIComponent\(project\.id\)\}/);
    assert.match(ui, /تفاصيل المشروع/);
});

test("project cards and details show the summary while details omit the visible preview label", () => {
    const project = data.projects[0];
    const details = renderProjectDetails(project);

    assert.match(ui, /<p>\$\{project\.desc\}<\/p>/);
    assert.ok(details.includes(`<p class="project-detail-summary">${project.desc}</p>`));
    assert.doesNotMatch(details, /class="project-detail-visual-label"/);
    assert.ok(!details.includes("واجهة مُنَظِّم مِيم أَلِف"));
    assert.ok(ui.includes('class="project-media-carousel project-preview-frame"'));
    assert.ok(details.includes('class="project-detail-hero-visual project-preview-frame"'));
    assert.match(componentStyles, /\.project-preview-frame\s*\{[^}]*border:\s*1px solid var\(--border\)[^}]*background:\s*var\(--bg3\)[^}]*box-shadow:\s*0 0 0 1px var\(--accent-dim\)/s);
    assert.doesNotMatch(componentStyles, /\.project-preview-frame::before/);
    assert.match(componentStyles, /\.project-card \.project-media-carousel\s*\{[^}]*margin-bottom:\s*16px/s);
    assert.match(componentStyles, /\.project-card \.project-media-slides\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/s);
    assert.match(componentStyles, /\.project-card \.project-media-slide img\s*\{[^}]*padding:\s*0/s);
    assert.match(detailStyles, /\.project-detail-hero-visual figure\s*\{[^}]*aspect-ratio:\s*16\s*\/\s*9/s);
});

test("project details page renders all available project information", () => {
    const project = data.projects[0];
    const details = renderProjectDetails(project);

    assert.equal(findProjectById(project.id), project);
    assert.match(details, new RegExp(`<h1[^>]*>${project.title}</h1>`));
    assert.ok(details.includes('class="project-detail-hero"'));
    assert.ok(details.includes(`src="${project.media[0].src}"`));
    assert.match(details, /class="[^"]*\bproject-detail-primary-link\b[^"]*"/);
    assert.ok(details.includes('href="#projectFeaturesTitle"'));
    assert.ok(details.includes(project.desc));
    assert.ok(details.includes(project.longDescription));
    assert.ok(details.includes(project.category));
    assert.ok(project.tags.every(tag => details.includes(tag)));
    assert.ok(project.features.every(feature => details.includes(feature.title) && details.includes(feature.description)));
    assert.ok(project.planningMethods.every(method => details.includes(method)));
    assert.ok(project.technicalDetails.every(item => details.includes(item.label) && details.includes(item.value)));
    assert.ok(details.includes(project.targetAudience));
    assert.ok(details.includes(project.privacy));
    assert.ok(details.includes(project.releaseInfo.status));
    assert.ok(details.includes(project.releaseInfo.distribution));
    assert.ok(details.includes(project.media[0].src));
    assert.ok(details.includes(project.githubLink));
    assert.equal(details.match(new RegExp(project.media[0].src, "g"))?.length, 1);
});

test("all project detail images and videos are requested immediately", () => {
    const details = renderProjectDetails({
        id: "media-loading-check",
        title: "اختبار الوسائط",
        media: [
            {type: "image", src: "preview.webp"},
            {type: "image", src: "gallery.webp"},
            {type: "video", src: "demo.mp4"}
        ]
    });

    assert.equal((details.match(/loading="eager"/g) || []).length, 2);
    assert.equal((details.match(/preload="auto"/g) || []).length, 1);
    assert.doesNotMatch(details, /loading="lazy"|preload="metadata"/);
});

test("project metadata is understated, category badges have no icon, and technology tags use the full hover target", () => {
    const project = data.projects[0];
    const details = renderProjectDetails(project);
    const statusStageKey = getProjectStatusStageKey(project);
    const statusLabel = getProjectStatusLabel(project);

    assert.ok(details.includes(`class="project-detail-badge project-detail-badge-category project-detail-badge-desktop">${project.category}</span>`));
    assert.ok(details.includes(`class="project-detail-badge project-detail-badge-status-${statusStageKey}"`));
    assert.ok(details.includes(`<span class="project-status-label">${statusLabel}</span>`));
    assert.match(ui, /class="proj-category\$\{project\.category === 'Desktop' \? ' proj-category-desktop' : ''\}">\$\{escapeHtml\(project\.category\)\}/);
    assert.match(ui, /proj-year" aria-label="سنة المشروع: \$\{escapeHtml\(project\.year\)\}" dir="ltr">\$\{toEasternNumber\(project\.year\)\}/);
    assert.match(ui, /project-card-\$\{getProjectStatusStageKey\(project\)\}/);
    assert.match(ui, /proj-status-\$\{getProjectStatusStageKey\(project\)\}/);
    assert.match(componentStyles, /\.proj-year\s*\{[^}]*border:\s*0[^}]*background:\s*transparent[^}]*color:\s*var\(--text-muted\)[^}]*font-weight:\s*400/s);
    assert.match(componentStyles, /\.proj-category-desktop\s*\{[^}]*border-color:\s*var\(--accent\)[^}]*background:\s*var\(--accent-dim\)[^}]*color:\s*var\(--accent-light\)/s);
    assert.doesNotMatch(componentStyles, /\.proj-category-desktop::before/);
    assert.match(componentStyles, /\.project-card-spark\s*\{[^}]*border:\s*2px dashed var\(--accent\)[^}]*background:\s*var\(--bg2\)/s);
    assert.match(componentStyles, /\.project-card-launch\s*\{[^}]*border:\s*2px solid var\(--accent\)[^}]*background:\s*var\(--bg2\)/s);
    assert.match(componentStyles, /\.project-card-scale\s*\{[^}]*border:\s*4px double var\(--accent\)[^}]*background:\s*var\(--bg2\)/s);
    assert.match(componentStyles, /\.proj-status-spark,\s*\.project-detail-badge-status-spark\s*\{[^}]*border-style:\s*dashed[^}]*border-radius:\s*0/s);
    assert.match(componentStyles, /\.proj-status-launch,\s*\.project-detail-badge-status-launch\s*\{[^}]*border-style:\s*solid[^}]*border-radius:\s*0/s);
    assert.match(componentStyles, /\.proj-status-scale,\s*\.project-detail-badge-status-scale\s*\{[^}]*border-style:\s*double[^}]*border-width:\s*3px/s);
    assert.match(componentStyles, /\.proj-status-spark,[\s\S]*?\.project-detail-badge-status-scale\s*\{[^}]*border-color:\s*var\(--border\)[^}]*background:\s*var\(--bg3\)[^}]*color:\s*var\(--text\)/s);
    assert.doesNotMatch(componentStyles, /--project-status-color|--project-status-background/);
    assert.match(detailStyles, /\.project-detail-badge-status-spark::before,[\s\S]*?\.project-detail-badge-status-scale::before\s*\{[^}]*border-radius:\s*0/s);
    assert.match(detailStyles, /\.project-detail-badge-status-launch::before\s*\{[^}]*border-radius:\s*0/s);
    assert.match(detailStyles, /\.project-detail-badge-status-spark::before,[\s\S]*?\.project-detail-badge-status-scale::before\s*\{[^}]*transform:\s*rotate\(45deg\)/s);
    assert.match(detailStyles, /\.project-detail-badge-desktop\s*\{[^}]*border-color:\s*var\(--accent\)[^}]*background:\s*var\(--accent-dim\)[^}]*color:\s*var\(--accent-light\)/s);
    assert.match(detailStyles, /\.project-detail-badge-desktop::before\s*\{[^}]*display:\s*none/s);
    assert.ok(details.includes(`<dt>الحالة</dt><dd>${statusLabel}</dd>`));
    assert.match(details, /class="project-detail-meta-year"><dt>سنة المشروع<\/dt><dd dir="ltr">١٤٤٨<\/dd>/);
    assert.match(detailStyles, /\.project-detail-meta\s*\{[^}]*display:\s*grid/s);
    assert.match(detailStyles, /\.project-detail-meta-year dd\s*\{[^}]*text-align:\s*right/s);
    assert.match(componentStyles, /\.proj-head h3\s*\{[^}]*font-size:\s*16px/s);
    assert.match(componentStyles, /\.tag\.technology-tag\s*\{[^}]*padding:\s*4px 10px[^}]*font-size:\s*11px/s);
    assert.match(componentStyles, /\.tag\.technology-tag:hover[\s\S]*?transform: translateY\(-2px\)/);
    assert.match(details, /<li class="project-detail-tech-tag"><button type="button" class="tag technology-tag project-detail-tech-button"/);
    assert.match(detailStyles, /\.project-detail-tech-button\s*\{[^}]*display:\s*inline-flex[^}]*padding:\s*5px 13px/);
    assert.match(detailStyles, /\.project-detail-tech-button:hover,[\s\S]*?box-shadow: 0 2px 6px/);
});

test("project status shows its stage label until the current stage tooltip is opened", () => {
    const project = data.projects.find(item => item.id === "munazzim-meem-alef");
    const details = renderProjectDetails(project);
    const statusContent = renderProjectStatusContent(project, "details");
    const statusStageKey = getProjectStatusStageKey(project);
    const currentStage = {
        spark: ["قيد الإطلاق", "مرحلة الشرارة", "تتبلور الفكرة وتُبنى ملامح المشروع الأساسية."],
        launch: ["يعمل", "مرحلة الإطلاق", "يعمل الإصدار الأول حاليًا، ويجري التحقق من جاهزيته للنشر."],
        scale: ["قيد التوسع", "مرحلة التوسّع", "يُوسَّع نطاق المشروع وتُحسَّن التجربة بناءً على الاستخدام."]
    }[statusStageKey];

    assert.match(statusContent, new RegExp(`^<span class="project-status-label">${currentStage[0]}</span><span class="project-status-stage" id="project-status-tooltip-details-munazzim-meem-alef" role="tooltip">`));
    assert.ok(statusContent.includes(currentStage[1]));
    assert.ok(statusContent.includes(currentStage[2]));
    assert.match(details, new RegExp(`class="project-detail-badge project-detail-badge-status-${statusStageKey}" tabindex="0" aria-describedby="project-status-tooltip-details-munazzim-meem-alef">`));
    assert.match(ui, /renderProjectStatusContent\(project, "card"\)/);
    assert.match(projectDetailsScript, /renderProjectStatusContent\(project, "details"\)/);
    assert.match(ui, /getProjectStatusTooltipId\(project, "card"\)/);
    assert.match(projectDetailsScript, /getProjectStatusTooltipId\(project, "details"\)/);
    assert.doesNotMatch(ui + projectDetailsScript, /project-status-sls|project-status-sls-stages/);
    assert.match(componentStyles, /\.project-status-stage\s*\{[^}]*position:\s*absolute[^}]*visibility:\s*hidden/);
    assert.match(componentStyles, /\.proj-status:hover\s*>\s*\.project-status-stage,[\s\S]*?\.project-detail-badge-status-launch:hover\s*>\s*\.project-status-stage/);
    assert.match(componentStyles, /\.project-detail-badge-status-launch:focus-visible\s*>\s*\.project-status-stage/);
    assert.match(componentStyles, /\.proj-status-spark,[\s\S]*?\.project-detail-badge-status-scale\s*\{[^}]*white-space:\s*nowrap/s);
});

test("project status description follows the selected development stage", () => {
    const project = data.projects.find(item => item.id === "munazzim-meem-alef");
    const stages = [
        ["spark", "قيد الإطلاق", "مرحلة الشرارة", "تتبلور الفكرة وتُبنى ملامح المشروع الأساسية."],
        ["launch", "يعمل", "مرحلة الإطلاق", "يعمل الإصدار الأول حاليًا، ويجري التحقق من جاهزيته للنشر."],
        ["scale", "قيد التوسع", "مرحلة التوسّع", "يُوسَّع نطاق المشروع وتُحسَّن التجربة بناءً على الاستخدام."]
    ];

    for (const [developmentStage, label, name, description] of stages) {
        const stagedProject = {...project, developmentStage};
        const statusContent = renderProjectStatusContent(stagedProject, "details");
        const details = renderProjectDetails(stagedProject);

        assert.ok(statusContent.includes(`<span class="project-status-label">${label}</span>`));
        assert.ok(details.includes(`<dt>الحالة</dt><dd>${label}</dd>`));
        assert.ok(statusContent.includes(name));
        assert.ok(statusContent.includes(description));
        assert.equal(stages.filter(([, , otherName]) => otherName !== name && statusContent.includes(otherName)).length, 0);
    }
});

test("additional project technology count uses Western Arabic numerals", () => {
    const project = {...data.projects[0], tags: [...data.projects[0].tags, "Extra technology"]};
    const details = renderProjectDetails(project);

    assert.ok(details.includes('class="project-detail-more-tags" dir="ltr">+4</li>'));
    assert.ok(!details.includes('class="project-detail-more-tags" dir="ltr">+٤</li>'));
});

test("skill previews are not scrollable and are disabled on mobile and tablet layouts", () => {
    assert.doesNotMatch(componentStyles, /\.skill-preview\s*\{[^}]*overflow-y:\s*auto/s);
    assert.match(responsiveStyles, /\.skill-preview\s*\{[^}]*display:\s*none/s);
});

test("project technology tags open the shared skill details dialog", () => {
    const project = data.projects[0];
    const details = renderProjectDetails(project);

    assert.ok(project.tags.every(tag => details.includes(`data-technology="${tag}"`)));
    assert.match(detailsPage, /id="skillModal"/);
    assert.match(ui, /container\.querySelectorAll\("\.technology-tag"\)[\s\S]*?openSkill\(button\.dataset\.technology, button\)/);
    assert.match(projectDetailsScript, /details\.querySelectorAll\("\.technology-tag"\)[\s\S]*?openSkill\(button\.dataset\.technology, button\)/);
});

test("MMA preview omits its visible label while keeping its accessible image description", () => {
    const project = data.projects.find(item => item.id === "munazzim-meem-alef");
    const details = renderProjectDetails(project);

    assert.equal(project.media[0].src, "images/mma/munazzim-meem-alef-preview.webp");
    assert.equal(project.media[0].label, "واجهة مُنَظِّم مِيم أَلِف");
    assert.doesNotMatch(details, /class="project-detail-visual-label"/);
    assert.ok(details.includes('alt="لقطة شاشة من واجهة تطبيق مُنَظِّم مِيم أَلِف"'));
    assert.match(componentStyles, /\.project-media-carousel\s*\{[^}]*margin-bottom:\s*0;/s);
    assert.match(detailStyles, /\.project-detail-visual-label\s*\{[^}]*display:\s*flex/s);
});

test("image descriptions remain accessible without appearing as visible captions", () => {
    const project = {
        title: "مشروع",
        media: [{type: "image", src: "preview.webp", alt: "وصف بديل", caption: "وصف مرئي غير مرغوب"}]
    };
    const details = renderProjectDetails(project);

    assert.ok(details.includes('alt="وصف بديل"'));
    assert.ok(!details.includes("وصف مرئي غير مرغوب"));
    assert.match(ui, /item\.type === "video" && item\.caption/);
});

test("unknown project IDs show an accessible not-found state", () => {
    assert.equal(findProjectById("unknown-project"), null);
    assert.match(detailsPage, /id="projectNotFound"[^>]*hidden/);
    assert.match(detailsPage, /id="projectDetails"/);
});

test("project details page uses the same logo mark and style as the main site", () => {
    assert.match(detailsPage, /<div class="logo">\s*<span class="site-name">\(\{&#60;\/&#62;\}\)<\/span>/);
    assert.doesNotMatch(detailsPage, /project-detail-logo/);
    assert.doesNotMatch(detailStyles, /project-detail-logo/);
});

test("project details page styles its return link to match the site navigation", () => {
    assert.match(detailsPage, /<a class="nav-btn project-details-back-link" href="index\.html#projects">العودة إلى المشاريع<\/a>/);
    assert.match(detailStyles, /\.project-details-back-link\s*\{[^}]*background:\s*var\(--bg2\)[^}]*font-weight:\s*600/s);
    assert.match(detailStyles, /\.project-details-back-link::before\s*\{[^}]*content:\s*"↩"/s);
    assert.match(detailStyles, /\.project-details-back-link:focus-visible\s*\{[^}]*outline:/s);
});

test("website-only projects use a matching external-link label", () => {
    const details = renderProjectDetails({title: "موقع", websiteLink: "https://example.com"});

    assert.ok(details.includes('href="https://example.com/"'));
    assert.ok(details.includes("الموقع الإلكتروني"));
    assert.ok(!details.includes("استكشف المشروع على GitHub"));
});

test("desktop project details open a download dialog with only available release choices", () => {
    const project = data.projects.find(item => item.id === "munazzim-meem-alef");
    const details = renderProjectDetails(project);
    const downloadOptions = renderProjectDownloads(project);

    assert.match(details, /class="pixel-btn small-btn project-detail-download-button"[^>]*aria-haspopup="dialog"/);
    assert.match(detailsPage, /id="projectDownloadModal"[^>]*aria-hidden="true"/);
    assert.match(detailsPage, /aria-labelledby="projectDownloadModalTitle"/);
    assert.match(projectDetailsScript, /projectDownloadOptions"\)\.innerHTML = renderProjectDownloads\(project\)/);
    assert.deepEqual(getProjectDownloads(project), []);
    assert.match(downloadOptions, /لا تتوفر ملفات تثبيت منشورة/);
    assert.match(downloadOptions, /https:\/\/github\.com\/Barmajaa\/MunazzimMeemAlef\/releases/);

    const projectWithPublishedDownloads = {
        ...project,
        downloads: [
            {label: "Windows (MSI)", url: "https://example.com/app.msi"},
            {label: "Linux (DEB)", url: "javascript:alert(1)"}
        ]
    };
    const options = renderProjectDownloads(projectWithPublishedDownloads);

    assert.deepEqual(getProjectDownloads(projectWithPublishedDownloads), [{label: "Windows (MSI)", url: "https://example.com/app.msi"}]);
    assert.match(options, /Windows \(MSI\)/);
    assert.doesNotMatch(options, /javascript:/);
    assert.doesNotMatch(options, /لا تتوفر ملفات تثبيت منشورة/);
});

test("project details escape text and media attributes", () => {
    const details = renderProjectDetails({
        ...data.projects[0],
        title: "<script>alert(1)</script>",
        desc: "Summary <b>& safe</b>",
        longDescription: "A & B",
        tags: ["<img>"],
        features: [{title: "<img>", description: "<script>alert(2)</script>"}],
        targetAudience: "<b>audience</b>",
        technicalDetails: [{label: "<dt>", value: "<dd>"}],
        privacy: "<svg onload=alert(3)>",
        releaseInfo: {status: "<iframe>", distribution: "<object>"},
        media: [{...data.projects[0].media[0], alt: '" onerror="alert(1)'}]
    });

    assert.ok(details.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
    assert.ok(details.includes("A &amp; B"));
    assert.ok(details.includes("Summary &lt;b&gt;&amp; safe&lt;/b&gt;"));
    assert.ok(!details.includes("Summary <b>& safe</b>"));
    assert.ok(details.includes("&lt;img&gt;"));
    assert.ok(details.includes("&lt;script&gt;alert(2)&lt;/script&gt;"));
    assert.ok(details.includes("&lt;b&gt;audience&lt;/b&gt;"));
    assert.ok(details.includes("&lt;dt&gt;"));
    assert.ok(details.includes("&lt;dd&gt;"));
    assert.ok(details.includes("&lt;svg onload=alert(3)&gt;"));
    assert.ok(details.includes("&lt;iframe&gt;"));
    assert.ok(details.includes("&lt;object&gt;"));
    assert.ok(details.includes('alt="&quot; onerror=&quot;alert(1)"'));
    assert.ok(!details.includes("<script>alert(1)</script>"));
    assert.ok(!details.includes('<img onerror="alert(1)"'));
});

test("projects without optional detailed fields still render their summary without empty sections", () => {
    const details = renderProjectDetails({title: "مشروع", desc: "نبذة قصيرة"});

    assert.ok(details.includes('<p class="project-detail-summary">نبذة قصيرة</p>'));
    assert.ok(details.includes("project-detail-hero-placeholder"));
    assert.doesNotMatch(details, /projectFeaturesTitle|projectPlanningTitle|projectAudienceTitle|projectTechnicalDetailsTitle|projectPrivacyTitle|projectReleaseTitle/);
});