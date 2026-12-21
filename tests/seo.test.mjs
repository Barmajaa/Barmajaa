import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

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
    const page = graph.find(item => item["@type"] === "WebPage");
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