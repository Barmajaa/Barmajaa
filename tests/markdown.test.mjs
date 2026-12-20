import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseMarkdownDocument, renderMarkdown} from "../js/markdown.mjs";

test("parses post metadata and content", () => {
    const post = parseMarkdownDocument(`---\ntitle: "عنوان المقال"\ncategory: news\ntags: [تحديث, موقع]\n---\n\nنص المقال`);
    assert.equal(post.metadata.title, "عنوان المقال");
    assert.equal(post.metadata.category, "news");
    assert.deepEqual(post.metadata.tags, ["تحديث", "موقع"]);
    assert.equal(post.content, "نص المقال");
});

test("renders common Markdown blocks and inline formatting", () => {
    const html = renderMarkdown(`# عنوان\n\n**عريض** و *مائل* و ` + "`كود`" + `\n\n- أول\n- ثان\n\n> اقتباس\n\n\`\`\`js\nalert(1)\n\`\`\``);
    assert.match(html, /<h1>عنوان<\/h1>/);
    assert.match(html, /<strong>عريض<\/strong>/);
    assert.match(html, /<em>مائل<\/em>/);
    assert.match(html, /<code>كود<\/code>/);
    assert.match(html, /<ul><li>أول<\/li><li>ثان<\/li><\/ul>/);
    assert.match(html, /<blockquote><p>اقتباس<\/p><\/blockquote>/);
    assert.match(html, /<pre><code class="language-js">alert\(1\)<\/code><\/pre>/);
});

test("escapes raw HTML and rejects unsafe link and image protocols", () => {
    const html = renderMarkdown('<img src=x onerror=alert(1)>\n\n[تشغيل](javascript:alert)\n\n![صورة](data:text/html,hi)');
    assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
    assert.doesNotMatch(html, /<img src=x onerror/);
    assert.doesNotMatch(html, /href="javascript:/);
    assert.doesNotMatch(html, /src="data:/);
});

test("resolves safe relative links against the Markdown source", () => {
    const html = renderMarkdown("[ملف](guide.md)", "https://example.com/posts/article.md");
    assert.match(html, /href="https:\/\/example\.com\/posts\/guide\.md"/);
});

test("renders local images relative to the Markdown file", () => {
    const html = renderMarkdown("![صورة](../images/1.png)", "https://example.com/Barmajaa/posts/article.md");
    assert.match(html, /src="https:\/\/example\.com\/Barmajaa\/images\/1\.png"/);
});

test("the published example files are referenced by the manifest", async () => {
    const manifest = JSON.parse(await readFile(new URL("../posts/index.json", import.meta.url), "utf8"));
    assert.deepEqual(manifest.posts, ["markdown-guide.md", "news-2026.md"]);
    const documents = await Promise.all(manifest.posts.map(async path => {
        const source = await readFile(new URL(`../posts/${path}`, import.meta.url), "utf8");
        return parseMarkdownDocument(source);
    }));
    assert.deepEqual(documents.map(document => document.metadata.category), ["article", "news"]);
    assert.match(renderMarkdown(documents[0].content), /<pre><code class="language-js">/);
});