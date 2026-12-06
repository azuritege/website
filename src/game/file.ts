import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";

import { parseGame, serializeGame } from "./format";
import type { Game } from "./types";

export const AZR_EXTENSION = ".azr";
const DATA_FILE = "data.json";
const MAX_DATA_BYTES = 50 * 1024 * 1024;

export const gameToAzr = (game: Game): Uint8Array => zipSync({ [DATA_FILE]: strToU8(serializeGame(game)) });

export function azrToGame(bytes: Uint8Array): Game {
    let files: Record<string, Uint8Array>;
    try {
        files = unzipSync(bytes, { filter: (file) => file.name === DATA_FILE && file.originalSize <= MAX_DATA_BYTES });
    } catch {
        throw new Error("This isn't a valid .azr file");
    }
    const data = files[DATA_FILE];
    if (!data) throw new Error(`This .azr file has no ${DATA_FILE}`);
    return parseGame(strFromU8(data));
}

export function azrFileName(gameName: string) {
    const noControls = [...gameName].filter((c) => c.charCodeAt(0) >= 32).join("");
    const safe = noControls.replace(/[\\/:*?"<>|]+/g, "-").trim();
    return `${safe || "game"}${AZR_EXTENSION}`;
}

export function downloadAzr(game: Game) {
    const url = URL.createObjectURL(new Blob([gameToAzr(game) as BlobPart], { type: "application/octet-stream" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = azrFileName(game.name);
    link.click();
    URL.revokeObjectURL(url);
}

export async function readAzr(file: File): Promise<Game> {
    return azrToGame(new Uint8Array(await file.arrayBuffer()));
}
