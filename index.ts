import { readFileSync, writeFileSync } from "fs";
import { join } from "path";
import { parseInput, dedupeEntries, groupByBadge, sortBadgeKeys, parseBadge, type UserWithId } from "./lib/parse.ts";
import { resolveUserIds, userProfileUrl, escapeUsername } from "./lib/osu.ts";

const inputPath = join(import.meta.dir, "input.txt");
const outputPath = join(import.meta.dir, "output.md");

const raw = readFileSync(inputPath, "utf-8");
const entries = parseInput(raw);
const best = dedupeEntries(entries);

const uniqueUsernames = [...new Set([...best.values()].map((v) => v.username))];
const cachePath = join(import.meta.dir, "cache.json");
const usernameToId = await resolveUserIds(uniqueUsernames, cachePath);

for (const v of best.values()) {
    const id = usernameToId.get(v.username);
    if (id != null) v.id = id;
}

const byBadge = groupByBadge(best);
const sortedBadges = sortBadgeKeys([...byBadge.keys()]);

function formatUser(u: UserWithId): string {
    if (u.id != null) {
        return `[${escapeUsername(u.username)}](${userProfileUrl(u.id)})`;
    }
    return u.username;
}

function formatBadgeCell(badgeKey: string): string {
    const [type, value] = parseBadge(badgeKey);
    const x = value;
    if (type === "BN") {
        return `![BN Badge (${x} years)](https://assets.ppy.sh/profile-badges/BN${x}y.png "Longstanding contribution to the Beatmap Nominators - ${x} Years")`;
    }
    if (type === "NAT") {
        return `![NAT Badge (${x} years)](https://assets.ppy.sh/profile-badges/NAT${x}y.png "Longstanding contribution to the Nomination Assessment Team - ${x} Years")`;
    }
    if (type === "nomination") {
        const filename = x === 100 ? "100_noms.png" : `noms${x}.png`;
        return `![${x} Nominations Badge](https://assets.ppy.sh/profile-badges/${filename} "Nominated ${x}+ beatmaps as a Beatmap Nominator")`;
    }
    return badgeKey;
}

const rows = sortedBadges.map((badge) => {
    const badgeCell = formatBadgeCell(badge);
    const users = byBadge.get(badge)!.map(formatUser).join(", ");
    return `| ${badgeCell} | ${users} |`;
});

const table = ["| Badge | Users |", "| :-: | :-- |", ...rows].join("\n");

writeFileSync(outputPath, table + "\n", "utf-8");
console.log(`Wrote ${outputPath}`);
