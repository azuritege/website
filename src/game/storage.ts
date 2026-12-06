import { parseGame, serializeGame } from "./format";
import type { Game } from "./types";

const KEY = "azurite:game";
const SAVE_DELAY_MS = 300;

export function loadSavedGame(): Game | null {
    try {
        const text = localStorage.getItem(KEY);
        return text ? parseGame(text) : null;
    } catch {
        return null;
    }
}

let timer: number | undefined;
let pending: Game | null = null;

function flush() {
    window.clearTimeout(timer);
    timer = undefined;
    if (!pending) return;
    try {
        localStorage.setItem(KEY, serializeGame(pending));
    } catch {
        pending = null;
        return;
    }
    pending = null;
}

export function saveGameSoon(game: Game) {
    pending = game;
    window.clearTimeout(timer);
    timer = window.setTimeout(flush, SAVE_DELAY_MS);
}

window.addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => document.visibilityState === "hidden" && flush());
