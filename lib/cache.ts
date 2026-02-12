import { readFileSync, writeFileSync, existsSync } from "fs";

export function loadCache(cachePath: string): Map<string, number> {
    if (!existsSync(cachePath)) return new Map();
    try {
        const raw = readFileSync(cachePath, "utf-8");
        const obj = JSON.parse(raw) as Record<string, number>;
        return new Map(Object.entries(obj));
    } catch {
        return new Map();
    }
}

export function saveCache(cachePath: string, cache: Map<string, number>): void {
    const obj = Object.fromEntries(cache);
    writeFileSync(cachePath, JSON.stringify(obj, null, 2), "utf-8");
}
