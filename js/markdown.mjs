export function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

export function parseMarkdownDocument(markdown) {
    const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
    if (lines[0]?.trim() !== "---") return {metadata: {}, content: lines.join("\n")};

    const closingLine = lines.findIndex((line, index) => index > 0 && ["---", "..."].includes(line.trim()));
    if (closingLine < 0) return {metadata: {}, content: lines.join("\n")};

    const metadata = {};
    lines.slice(1, closingLine).forEach(line => {
        const match = line.match(/^([a-z][\w-]*):\s*(.*)$/i);
        if (!match) return;
        const [, key, rawValue] = match;
        const value = rawValue.trim();
        if (value.startsWith("[") && value.endsWith("]")) {
            metadata[key] = value.slice(1, -1).split(",").map(item => item.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
        } else {
            metadata[key] = value.replace(/^(['"])(.*)\1$/, "$2");
        }
    });

    return {metadata, content: lines.slice(closingLine + 1).join("\n").trim()};
}

function safeUrl(value, baseUrl, allowMailto = true) {
    const decodedValue = value.replace(/&amp;/g, "&").trim();
    if (/^(javascript|data|vbscript):/i.test(decodedValue)) return null;
    try {
        const url = new URL(decodedValue, baseUrl || "https://example.invalid/");
        if (!["http:", "https:", ...(allowMailto ? ["mailto:"] : [])].includes(url.protocol)) return null;
        return url.href;
    } catch {
        return null;
    }
}

function renderInline(text, baseUrl) {
    const protectedHtml = [];
    const protect = html => {
        const placeholder = `\u0000${protectedHtml.length}\u0000`;
        protectedHtml.push(html);
        return placeholder;
    };

    let result = escapeHtml(text)
        .replace(/`([^`]+)`/g, (_, code) => protect(`<code>${code}</code>`))
        .replace(/!\[([^\]]*)\]\((\S+?)(?:\s+"([^"]*)")?\)/g, (match, alt, source, title = "") => {
            const url = safeUrl(source, baseUrl, false);
            if (!url) return match;
            return protect(`<img src="${escapeHtml(url)}" alt="${alt}"${title ? ` title="${title}"` : ""} loading="eager">`);
        })
        .replace(/\[([^\]]+)\]\((\S+?)(?:\s+"([^"]*)")?\)/g, (match, label, destination, title = "") => {
            const url = safeUrl(destination, baseUrl);
            if (!url) return label;
            const external = /^https?:/i.test(url) && (!baseUrl || new URL(url).origin !== new URL(baseUrl).origin);
            return protect(`<a href="${escapeHtml(url)}"${title ? ` title="${title}"` : ""}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`);
        })
        .replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_, a, b) => `<strong>${a || b}</strong>`)
        .replace(/~~(.+?)~~/g, "<del>$1</del>")
        .replace(/\*(.+?)\*|_(.+?)_/g, (_, a, b) => `<em>${a || b}</em>`);

    return result.replace(/\u0000(\d+)\u0000/g, (_, index) => protectedHtml[Number(index)]);
}

function isBlockStart(line) {
    return /^\s*(```|#{1,6}\s|>|[-*+]\s|\d+[.)]\s)|^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line);
}

function renderBlocks(lines, baseUrl) {
    const html = [];
    for (let index = 0; index < lines.length;) {
        const line = lines[index];
        if (!line.trim()) {
            index++;
            continue;
        }

        const fence = line.match(/^\s*```([\w+-]*)\s*$/);
        if (fence) {
            const codeLines = [];
            index++;
            while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) codeLines.push(lines[index++]);
            if (index < lines.length) index++;
            const language = fence[1] ? ` class="language-${escapeHtml(fence[1])}"` : "";
            html.push(`<pre><code${language}>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
            continue;
        }

        const heading = line.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
        if (heading) {
            const level = heading[1].length;
            html.push(`<h${level}>${renderInline(heading[2], baseUrl)}</h${level}>`);
            index++;
            continue;
        }

        if (/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
            html.push("<hr>");
            index++;
            continue;
        }

        if (/^\s*>/.test(line)) {
            const quoteLines = [];
            while (index < lines.length && /^\s*>/.test(lines[index])) quoteLines.push(lines[index++].replace(/^\s*>\s?/, ""));
            html.push(`<blockquote>${renderBlocks(quoteLines, baseUrl)}</blockquote>`);
            continue;
        }

        const listItem = line.match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);
        if (listItem) {
            const ordered = /^\d/.test(listItem[1]);
            const items = [];
            while (index < lines.length) {
                const item = lines[index].match(/^\s*([-*+]|\d+[.)])\s+(.+)$/);
                if (!item || /^\d/.test(item[1]) !== ordered) break;
                items.push(`<li>${renderInline(item[2], baseUrl)}</li>`);
                index++;
            }
            const tag = ordered ? "ol" : "ul";
            html.push(`<${tag}>${items.join("")}</${tag}>`);
            continue;
        }

        const paragraph = [line.trim()];
        index++;
        while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) paragraph.push(lines[index++].trim());
        html.push(`<p>${renderInline(paragraph.join(" "), baseUrl)}</p>`);
    }
    return html.join("\n");
}

export function renderMarkdown(markdown, baseUrl) {
    return renderBlocks(String(markdown).replace(/\r\n?/g, "\n").split("\n"), baseUrl);
}