function parseCount(value, source) {
    const count = Number(value);
    if (!Number.isSafeInteger(count) || count < 0) throw new Error(`${source} returned an invalid audience count.`);
    return count;
}

async function fetchJson(fetchImpl, url, source, options = {}) {
    let response;
    try {
        response = await fetchImpl(url, {...options, signal: AbortSignal.timeout(10_000)});
    } catch {
        throw new Error(`${source} request failed.`);
    }
    if (!response.ok) throw new Error(`${source} returned HTTP ${response.status}.`);
    try {
        return await response.json();
    } catch {
        throw new Error(`${source} returned invalid JSON.`);
    }
}

export async function fetchAudienceCounts(fetchImpl = globalThis.fetch, env = process.env) {
    const telegramBotToken = env.TELEGRAM_BOT_TOKEN?.trim();
    const youtubeApiKey = env.YOUTUBE_API_KEY?.trim();
    if (!telegramBotToken || !youtubeApiKey) {
        throw new Error("TELEGRAM_BOT_TOKEN and YOUTUBE_API_KEY are required.");
    }

    const githubUrl = "https://api.github.com/users/Barmajaa";
    const githubReadToken = env.GITHUB_READ_TOKEN?.trim();
    const githubOptions = githubReadToken ? {
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${githubReadToken}`,
            "X-GitHub-Api-Version": "2022-11-28"
        }
    } : {};
    const telegramUrl = chat => `https://api.telegram.org/bot${telegramBotToken}/getChatMemberCount?chat_id=${encodeURIComponent(chat)}`;
    const youtubeUrl = new URL("https://www.googleapis.com/youtube/v3/channels");
    youtubeUrl.search = new URLSearchParams({
        part: "statistics",
        forHandle: "@Barmajaa",
        key: youtubeApiKey
    });

    const [github, telegramChannel, telegramGroup, youtube] = await Promise.all([
        fetchJson(fetchImpl, githubUrl, "GitHub", githubOptions),
        fetchJson(fetchImpl, telegramUrl("@Barmajaa"), "Telegram channel"),
        fetchJson(fetchImpl, telegramUrl("@HadeethBarmajaa"), "Telegram group"),
        fetchJson(fetchImpl, youtubeUrl, "YouTube")
    ]);

    if (telegramChannel.ok !== true || telegramGroup.ok !== true) {
        throw new Error("Telegram could not read one or more chat member counts.");
    }
    const youtubeSubscribers = youtube.items?.[0]?.statistics?.subscriberCount;
    if (youtubeSubscribers === undefined) throw new Error("YouTube did not return a public subscriber count.");

    return {
        github: parseCount(github.followers, "GitHub"),
        telegramChannel: parseCount(telegramChannel.result, "Telegram channel"),
        telegramGroup: parseCount(telegramGroup.result, "Telegram group"),
        youtube: parseCount(youtubeSubscribers, "YouTube")
    };
}