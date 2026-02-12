import * as osu from "osu-api-v2-js";
import { loadCache, saveCache } from "./cache.ts";

const DELAY_MS = 150;

/**
 * Resolve osu! user IDs for the given usernames via the API.
 * Requires OSU_CLIENT_ID and OSU_CLIENT_SECRET environment variables.
 * If cachePath is provided, reads/writes cache to skip API calls for known usernames.
 * Returns a map of username -> user id (only includes users that were found).
 */
export async function resolveUserIds(usernames: string[], cachePath?: string): Promise<Map<string, number>> {
    const result = cachePath ? loadCache(cachePath) : new Map<string, number>();

    const toFetch = usernames.filter((u) => !result.has(u));
    const fromCache = usernames.length - toFetch.length;

    if (cachePath && fromCache > 0) {
        console.log(`${fromCache} user(s) loaded from cache`);
    }
    if (toFetch.length > 0) {
        console.log(`${toFetch.length} user(s) to fetch from api`);
    }
    if (toFetch.length === 0) return result;

    const clientId = process.env.OSU_CLIENT_ID;
    const clientSecret = process.env.OSU_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
        console.warn("OSU_CLIENT_ID and OSU_CLIENT_SECRET not set; skipping profile links.");
        return result;
    }

    const api = new osu.API(parseInt(clientId, 10), clientSecret);

    for (const username of toFetch) {
        try {
            console.log(`Resolving user ID for ${username}`);
            const user = await api.getUser(username);
            if (user?.id) {
                console.log(`Resolved user ID for ${username}: ${user.id}`);
                result.set(username, user.id);
            }
        } catch {
            console.error(`Error resolving user ID for ${username} from osu! API`);
        }
        await new Promise((r) => setTimeout(r, DELAY_MS));
    }

    if (cachePath) saveCache(cachePath, result);

    return result;
}

/**
 * Profile URL for an osu! user by id.
 */
export function userProfileUrl(id: number): string {
    return `https://osu.ppy.sh/users/${id}`;
}

/**
 * Escape username for safe use in markdown (e.g. link text).
 * Escapes brackets, underscores, and hyphens so they don't break links or trigger italic.
 */
export function escapeUsername(username: string): string {
    return username.replace(/\[/g, "\\[").replace(/\]/g, "\\]").replace(/_/g, "\\_").replace(/-/g, "\\-");
}
