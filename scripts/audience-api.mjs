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
    const githubOptions = {
        headers: {
            Accept: "application/vnd.github+json",
            "User-Agent": "Barmajaa-Audience-Counts",
            "X-GitHub-Api-Version": "2022-11-28",
            ...(githubReadToken ? {Authorization: `Bearer ${githubReadToken}`} : {})
        }
    };
    const telegramUrl = chat => `https://api.telegram.org/bot${telegramBotToken}/getChatMemberCount?chat_id=${encodeURIComponent(chat)}`;
    const youtubeUrl = new URL("https://www.googleapis.com/youtube/v3/channels");
    youtubeUrl.search = new URLSearchParams({
        part: "statistics",
        forHandle: "@Barmajaa",
        key: youtubeApiKey
    });

    const requests = [
        ["github", fetchJson(fetchImpl, githubUrl, "GitHub", githubOptions)
            .then(github => parseCount(github.followers, "GitHub"))],
        ["telegramChannel", fetchJson(fetchImpl, telegramUrl("@Barmajaa"), "Telegram channel")
            .then(channel => {
                if (channel.ok !== true) throw new Error("Telegram could not read the channel member count.");
                return parseCount(channel.result, "Telegram channel");
            })],
        ["telegramGroup", fetchJson(fetchImpl, telegramUrl("@HadeethBarmajaa"), "Telegram group")
            .then(group => {
                if (group.ok !== true) throw new Error("Telegram could not read the group member count.");
                return parseCount(group.result, "Telegram group");
            })],
        ["youtube", fetchJson(fetchImpl, youtubeUrl, "YouTube")
            .then(youtube => {
                const subscribers = youtube.items?.[0]?.statistics?.subscriberCount;
                if (subscribers === undefined) throw new Error("YouTube did not return a public subscriber count.");
                return parseCount(subscribers, "YouTube");
            })]
    ];
    const results = await Promise.allSettled(requests.map(([, request]) => request));
    const counts = {};
    results.forEach((result, index) => {
        if (result.status === "fulfilled") counts[requests[index][0]] = result.value;
    });
    if (!Object.keys(counts).length) throw new Error("No audience counts are available.");
    return counts;
}