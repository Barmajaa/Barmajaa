import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {data} from "../js/data.js";
import {findProjectById, renderProjectDetails} from "../js/project-details.js";

const detailsPage = await readFile(new URL("../project-details.html", import.meta.url), "utf8");
const ui = await readFile(new URL("../js/ui.js", import.meta.url), "utf8");
const projectDetailsScript = await readFile(new URL("../js/project-details.js", import.meta.url), "utf8");
const componentStyles = await readFile(new URL("../css/components.css", import.meta.url), "utf8");
const detailStyles = await readFile(new URL("../css/project-details.css", import.meta.url), "utf8");

test("project cards provide a link to their matching details page", () => {
    assert.ok(data.projects.every(project => project.id));
    assert.match(ui, /project-details\.html\?id=\$\{encodeURIComponent\(project\.id\)\}/);
    assert.match(ui, /تفاصيل المشروع/);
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

test("project technology tags open the shared skill details dialog", () => {
    const project = data.projects[0];
    const details = renderProjectDetails(project);

    assert.ok(project.tags.every(tag => details.includes(`data-technology="${tag}"`)));
    assert.match(detailsPage, /id="skillModal"/);
    assert.match(ui, /container\.querySelectorAll\("\.technology-tag"\)[\s\S]*?openSkill\(button\.dataset\.technology, button\)/);
    assert.match(projectDetailsScript, /details\.querySelectorAll\("\.technology-tag"\)[\s\S]*?openSkill\(button\.dataset\.technology, button\)/);
});

test("MMA preview uses a clear media name and has no excess space below the card image", () => {
    const project = data.projects.find(item => item.id === "munazzim-meem-alef");
    const details = renderProjectDetails(project);

    assert.equal(project.media[0].src, "images/mma/munazzim-meem-alef-preview.webp");
    assert.equal(project.media[0].label, "واجهة مُنَظِّم مِيم أَلِف");
    assert.match(details, /class="project-detail-visual-label">واجهة مُنَظِّم مِيم أَلِف<\/span>/);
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

test("project details escape text and media attributes", () => {
    const details = renderProjectDetails({
        ...data.projects[0],
        title: "<script>alert(1)</script>",
        desc: "A & B",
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

test("projects without optional detailed fields still render without empty sections", () => {
    const details = renderProjectDetails({title: "مشروع", desc: "نبذة قصيرة"});

    assert.ok(details.includes("نبذة قصيرة"));
    assert.ok(details.includes("project-detail-hero-placeholder"));
    assert.doesNotMatch(details, /projectFeaturesTitle|projectPlanningTitle|projectAudienceTitle|projectTechnicalDetailsTitle|projectPrivacyTitle|projectReleaseTitle/);
});