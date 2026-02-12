// Format: "Updated TYPE badge value for user USERNAME: X → Y"
const LINE_REGEX = /^Updated (\w+) badge value for user (.+?): \d+ → (\d+)$/;

export interface Entry {
    username: string;
    type: string;
    value: number;
    id?: number;
}

export interface BestEntry {
    username: string;
    type: string;
    value: number;
    id?: number;
}

export interface UserWithId {
    username: string;
    id?: number;
}

/**
 * Parse raw log text into entries (no deduplication).
 */
export function parseInput(raw: string): Entry[] {
    const lines = raw
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    const entries: Entry[] = [];

    for (const line of lines) {
        const m = line.match(LINE_REGEX);
        if (!m) continue;
        const type = m[1]!;
        const username = m[2]!.trim();
        const value = parseInt(m[3]!, 10);
        entries.push({ username, type, value });
    }

    return entries;
}

/**
 * Dedupe: same user + same type → keep entry with higher value.
 */
export function dedupeEntries(entries: Entry[]): Map<string, BestEntry> {
    const best = new Map<string, BestEntry>();

    for (const e of entries) {
        const key = `${e.username}|${e.type}`;
        const existing = best.get(key);
        if (!existing || e.value > existing.value) {
            best.set(key, { username: e.username, type: e.type, value: e.value });
        }
    }

    return best;
}

/**
 * Group deduped entries by badge (type + value + "y.png").
 */
export function groupByBadge(best: Map<string, BestEntry>): Map<string, UserWithId[]> {
    const byBadge = new Map<string, UserWithId[]>();

    for (const v of best.values()) {
        const badge = `${v.type}${v.value}y.png`;
        const list = byBadge.get(badge) ?? [];
        list.push({ username: v.username, id: v.id });
        byBadge.set(badge, list);
    }

    return byBadge;
}

/**
 * Parse badge filename into [type, value] for sorting.
 */
export function parseBadge(badge: string): [string, number] {
    const match = badge.match(/^(.+?)(\d+)y\.png$/);
    if (!match) return [badge, 0];
    return [match[1]!, parseInt(match[2]!, 10)];
}

/**
 * Sort badge keys by type then value.
 */
export function sortBadgeKeys(badgeKeys: string[]): string[] {
    return [...badgeKeys].sort((a, b) => {
        const [tA, vA] = parseBadge(a);
        const [tB, vB] = parseBadge(b);
        if (tA !== tB) return tA.localeCompare(tB);
        return vA - vB;
    });
}
