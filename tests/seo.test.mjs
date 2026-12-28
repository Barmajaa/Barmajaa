import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {data} from "../js/data.js";
import {buildProjectMetadata} from "../js/project-details.js";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const sitemap = await readFile(new URL("../sitemap.xml", import.meta.url), "utf8");

function metaContent(regex) {
    const match = html.match(regex);
    assert.ok(match, `Expected metadata matching ${regex}`);
    return match[1];
}

test("SEO titles, descriptions, canonical URL, and structured data are consistent", () => {
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    const description = metaContent(/<meta name="description" content="([^"]+)"/);
    const canonical = metaContent(/<link rel="canonical" href="([^"]+)"/);
    const image = metaContent(/<meta property="og:image" content="([^"]+)"/);
    const jsonLd = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1];

    assert.ok(title);
    assert.equal(metaContent(/<meta property="og:title" content="([^"]+)"/), title);
    assert.equal(metaContent(/<meta name="twitter:title" content="([^"]+)"/), title);
    assert.equal(metaContent(/<meta property="og:description" content="([^"]+)"/), description);
    assert.equal(metaContent(/<meta name="twitter:description" content="([^"]+)"/), description);
    assert.ok(jsonLd);

    const graph = JSON.parse(jsonLd)["@graph"];
    const organization = graph.find(item => item["@type"] === "Organization");
    const website = graph.find(item => item["@type"] === "WebSite");
    const page = graph.find(item => item["@type"] === "WebPage");
    assert.equal(website.name, "برمجة");
    assert.equal(website.alternateName, "فريق برمجة");
    assert.equal(website.url, canonical);
    assert.equal(website.description, description);
    assert.equal(organization.description, description);
    assert.equal(organization.logo.url, "https://barmajaa.github.io/Barmajaa/favicon.ico");
    assert.equal(organization.logo.width, 256);
    assert.equal(organization.logo.height, 256);
    assert.equal(page.url, canonical);
    assert.equal(page.name, title);
    assert.equal(page.description, description);
    assert.equal(page.primaryImageOfPage.url, image);
    assert.equal(page.inLanguage, "ar");
});

test("sitemap contains the canonical page and a valid modification date", () => {
    const canonical = metaContent(/<link rel="canonical" href="([^"]+)"/);

    assert.ok(sitemap.includes(`<loc>${canonical}</loc>`));
    assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
});

test("homepage title and visible copy clearly identify the project-development team", () => {
    const description = metaContent(/<meta name="description" content="([^"]+)"/);

    assert.match(description, /برمجة لتطوير المشاريع البرمجية/);
    assert.match(html, /فريق برمجة لتطوير المشاريع البرمجية/);
});

test("sitemap includes the canonical URL of each published project detail page", () => {
    for (const project of [...data.projects, ...data.contributedProjects]) {
        const {url} = buildProjectMetadata(project);
        assert.ok(sitemap.includes(`<loc>${url}</loc>`), `Expected sitemap to include ${url}`);
    }
});

test("project metadata builds a unique title, description, and canonical URL", () => {
    const project = data.projects[0];
    const metadata = buildProjectMetadata(project);

    assert.equal(metadata.title, `${project.title} | برمجة`);
    assert.equal(metadata.description, project.desc);
    assert.equal(metadata.url, `https://barmajaa.github.io/Barmajaa/project-details.html?id=${project.id}`);
});

test("homepage omits the added overview and keeps section links crawlable", () => {
    assert.doesNotMatch(html, /class="seo-overview"/);

    for (const section of ["home", "projects", "skills", "team", "posts", "statistics", "contact"]) {
        assert.match(html, new RegExp(`<a class="nav-btn[^\"]*" href="#${section}" data-section="${section}"`));
    }
});

test("organization structured data includes supported expertise and contact details", () => {
    const jsonLd = html.match(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/)?.[1];
    const graph = JSON.parse(jsonLd)["@graph"];
    const organization = graph.find(item => item["@type"] === "Organization");

    assert.ok(organization.knowsAbout.includes("تطوير التطبيقات"));
    assert.equal(organization.contactPoint.email, "barmajaa.tech@gmail.com");
    assert.equal(organization.contactPoint.contactType, "التواصل العام");
});