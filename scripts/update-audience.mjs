import {readFile, writeFile, mkdir} from "node:fs/promises";
import {dirname} from "node:path";
import {fileURLToPath} from "node:url";
import {fetchAudienceCounts} from "./audience-api.mjs";

const outputPath = fileURLToPath(new URL("../data/audience.json", import.meta.url));

async function main() {
    const counts = await fetchAudienceCounts();
    let previousCounts;
    try {
        previousCounts = JSON.parse(await readFile(outputPath, "utf8")).counts;
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    if (previousCounts && Object.keys(counts).every(key => previousCounts[key] === counts[key])) {
        console.log("Audience counts are unchanged.");
        return;
    }

    await mkdir(dirname(outputPath), {recursive: true});
    await writeFile(outputPath, `${JSON.stringify({counts}, null, 2)}\n`, "utf8");
    console.log("Updated data/audience.json.");
}

main().catch(error => {
    console.error(`Audience count update failed: ${error.message}`);
    process.exitCode = 1;
});