import {escapeHtml, parseMarkdownDocument, renderMarkdown} from './markdown.mjs';

const manifestUrl = new URL("../posts/index.json", import.meta.url);
const postsDirectoryUrl = new URL("../posts/", import.meta.url);
const tabs = Array.from(document.querySelectorAll(".posts-tab"));
const panels = Array.from(document.querySelectorAll(".posts-tab-panel"));
const articlesList = document.getElementById("articlesList");
const newsList = document.getElementById("newsList");
const postsStatus = document.getElementById("postsStatus");
const postDetail = document.getElementById("postDetail");
const postDetailMeta = document.getElementById("postDetailMeta");
const postDetailTitle = document.getElementById("postDetailTitle");
const postDetailContent = document.getElementById("postDetailContent");
const loadedPosts = [];

export function initializePosts() {
    if (!tabs.length || !articlesList || !newsList) return;

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activateTab(tab));
        tab.addEventListener("keydown", event => {
            let nextIndex = index;
            if (event.key === "ArrowLeft") nextIndex = (index + 1) % tabs.length;
            else if (event.key === "ArrowRight") nextIndex = (index - 1 + tabs.length) % tabs.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = tabs.length - 1;
            else return;
            event.preventDefault();
            tabs[nextIndex].focus();
            activateTab(tabs[nextIndex]);
        });
    });

    document.getElementById("postBackButton")?.addEventListener("click", closePost);
    articlesList.addEventListener("click", handlePostClick);
    newsList.addEventListener("click", handlePostClick);
    loadPosts();
}

function activateTab(activeTab) {
    tabs.forEach(tab => {
        const selected = tab === activeTab;
        tab.classList.toggle("active", selected);
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(panel => {
        panel.hidden = panel.id !== activeTab.getAttribute("aria-controls");
    });
    closePost();
}

async function loadPosts() {
    try {
        const response = await fetch(manifestUrl);
        if (!response.ok) throw new Error(`تعذر تحميل الفهرس (${response.status})`);
        const manifest = await response.json();
        if (!manifest || !Array.isArray(manifest.posts)) throw new Error("صيغة فهرس المنشورات غير صحيحة");

        const results = await Promise.all(manifest.posts.map(loadPost));
        loadedPosts.push(...results.filter(Boolean));
        loadedPosts.sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        renderPostList(articlesList, loadedPosts.filter(post => post.category === "article"));
        renderPostList(newsList, loadedPosts.filter(post => post.category === "news"));
        postsStatus.textContent = loadedPosts.length ? "" : "لا توجد منشورات بعد.";
    } catch (error) {
        postsStatus.textContent = "تعذر تحميل المنشورات. تحقق من اتصالك أو من ملفات الفهرس.";
        console.error("Posts could not be loaded:", error);
    }
}

async function loadPost(path) {
    if (typeof path !== "string" || !/\.md$/i.test(path) || /[\\/?#]/.test(path) || path === ".md") return null;
    try {
        const sourceUrl = new URL(encodeURIComponent(path), postsDirectoryUrl);
        const response = await fetch(sourceUrl);
        if (!response.ok) throw new Error(`تعذر تحميل ${path}`);
        const {metadata, content} = parseMarkdownDocument(await response.text());
        if (!metadata.title) throw new Error(`المنشور ${path} بلا عنوان`);
        return {
            path,
            sourceUrl: sourceUrl.href,
            title: metadata.title,
            date: metadata.date || "",
            category: metadata.category === "news" ? "news" : "article",
            excerpt: metadata.excerpt || "اقرأ المنشور لمعرفة المزيد.",
            author: metadata.author || "فريق برمجة",
            content
        };
    } catch (error) {
        console.error(`Post could not be loaded (${path}):`, error);
        return null;
    }
}

function renderPostList(container, posts) {
    if (!posts.length) {
        container.innerHTML = '<p class="posts-empty">لا توجد منشورات في هذا القسم حاليًا.</p>';
        return;
    }
    container.innerHTML = posts.map(post => `
        <article class="post-card pixel-card">
            <p class="post-card-meta">${escapeHtml(post.category === "news" ? "خبر" : "مقالة")}${post.date ? ` · <time datetime="${escapeHtml(post.date)}">${escapeHtml(post.date)}</time>` : ""}</p>
            <h3>${escapeHtml(post.title)}</h3>
            <p class="post-card-excerpt">${escapeHtml(post.excerpt)}</p>
            <button type="button" class="pixel-btn small-btn" data-post-path="${escapeHtml(post.path)}">اقرأ المنشور</button>
        </article>`).join("");
}

function handlePostClick(event) {
    const button = event.target.closest("[data-post-path]");
    if (!button) return;
    const post = loadedPosts.find(item => item.path === button.dataset.postPath);
    if (post) openPost(post);
}

function openPost(post) {
    panels.forEach(panel => panel.hidden = true);
    document.querySelector(".posts-tabs").hidden = true;
    postsStatus.hidden = true;
    postDetailMeta.textContent = `${post.category === "news" ? "خبر" : "مقالة"} · ${post.date || ""} · ${post.author}`;
    postDetailTitle.textContent = post.title;
    postDetailContent.innerHTML = renderMarkdown(post.content, post.sourceUrl);
    postDetail.hidden = false;
    postDetail.scrollIntoView({behavior: "smooth", block: "start"});
}

function closePost() {
    if (!postDetail) return;
    postDetail.hidden = true;
    document.querySelector(".posts-tabs").hidden = false;
    postsStatus.hidden = false;
    const activeTab = tabs.find(tab => tab.classList.contains("active"));
    panels.forEach(panel => {
        panel.hidden = panel.id !== activeTab?.getAttribute("aria-controls");
    });
}