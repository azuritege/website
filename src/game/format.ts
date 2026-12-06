/* eslint-disable @typescript-eslint/no-explicit-any -- this checks data of unknown shape */
import { COMPONENTS } from "./components";
import { getFunction } from "./functions";
import type { Game, Value } from "./types";

export const FORMAT_VERSION = 1;

export function serializeGame(game: Game) {
    return JSON.stringify({ version: FORMAT_VERSION, ...game });
}

const EVENT_TYPES = ["create", "update", "destroy"];
const STATEMENT_TEXT_FIELDS: Record<string, string[]> = {
    set: ["target", "op", "value"],
    if: [],
    while: [],
    for: ["variable", "from", "to"],
    call: ["target", "component", "function"],
    destroy: ["target"],
    log: ["message"],
};
const STATEMENT_LISTS: Record<string, string[]> = { if: ["then", "else"], while: ["body"], for: ["body"] };
const CONDITION_TEXT_FIELDS: Record<string, string[]> = {
    compare: ["left", "op", "right"],
    key: ["key", "state"],
    mouse: ["button", "state"],
    gamepad: ["button", "state"],
};

function checkCondition(condition: any, where: string) {
    const fields = CONDITION_TEXT_FIELDS[condition?.type];
    if (!fields) throw new Error(`${where} has an unknown condition`);
    if (typeof condition.negate !== "boolean") throw new Error(`${where}: a condition has no "negate"`);
    for (const field of fields) {
        if (typeof condition[field] !== "string") throw new Error(`${where}: a condition has no "${field}"`);
    }
}

function checkStatements(list: any, where: string) {
    if (!Array.isArray(list)) throw new Error(`${where} has a list of actions that isn't a list`);
    for (const statement of list) {
        const fields = STATEMENT_TEXT_FIELDS[statement?.type];
        if (!fields) throw new Error(`${where} has an unknown action`);
        if (typeof statement.id !== "string") throw new Error(`${where}: an action has no id`);
        for (const field of fields) {
            if (typeof statement[field] !== "string") throw new Error(`${where}: "${statement.type}" has no "${field}"`);
        }
        if (statement.type === "call") {
            if (!getFunction(statement.component, statement.function)) {
                throw new Error(`${where}: "${statement.component}" has no function "${statement.function}"`);
            }
            const args = statement.args;
            if (typeof args !== "object" || args === null || Object.values(args).some((v) => typeof v !== "string")) {
                throw new Error(`${where}: a function call has invalid arguments`);
            }
        }
        if (statement.type === "if" || statement.type === "while") {
            if (!Array.isArray(statement.conditions)) throw new Error(`${where}: "${statement.type}" has no conditions`);
            statement.conditions.forEach((c: unknown) => checkCondition(c, where));
        }
        for (const key of STATEMENT_LISTS[statement.type] ?? []) checkStatements(statement[key], where);
    }
}

function checkScript(script: any, where: string) {
    if (!Array.isArray(script)) throw new Error(`${where} has an invalid script`);
    for (const event of script) {
        if (typeof event?.id !== "string" || !EVENT_TYPES.includes(event.type)) {
            throw new Error(`${where} has an invalid script event`);
        }
        checkStatements(event.actions, where);
    }
}

function updateComponent(name: string, values: Record<string, Value>) {
    const updated: Record<string, Value> = {};
    for (const [field, arg] of Object.entries(COMPONENTS[name].args)) {
        const value = values[field];
        const valid = value !== undefined && (!arg.options || arg.options.some((option) => option.value === String(value)));
        updated[field] = valid ? value : arg.default;
    }
    return updated;
}

export function parseGame(text: string): Game {
    let data;
    try {
        data = JSON.parse(text);
    } catch {
        throw new Error("The game data isn't valid JSON");
    }

    if (typeof data !== "object" || data === null) throw new Error("The game data isn't an object");
    if (data.version > FORMAT_VERSION) throw new Error("This game was saved by a newer version of the editor");
    if (typeof data.name !== "string") throw new Error("The game has no name");
    if (!Array.isArray(data.scenes) || data.scenes.length === 0) throw new Error("The game has no scenes");

    data.scenes.forEach((scene: any, s: number) => {
        const sceneName = `Scene ${s + 1}`;
        if (typeof scene?.name !== "string") throw new Error(`${sceneName} has no name`);
        if (!Array.isArray(scene.entities)) throw new Error(`${sceneName} has no entities`);

        const ids = new Set();
        scene.entities.forEach((entity: any, e: number) => {
            const where = `${sceneName}, object ${e + 1}`;
            if (typeof entity?.id !== "string" || !entity.id) throw new Error(`${where} has no id`);
            if (ids.has(entity.id)) throw new Error(`${sceneName} has duplicate object ids`);
            ids.add(entity.id);
            if (typeof entity.name !== "string") throw new Error(`${where} has no name`);
            if (!Array.isArray(entity.tags) || entity.tags.some((tag: unknown) => typeof tag !== "string")) {
                throw new Error(`${where} has invalid tags`);
            }
            if (entity.script !== undefined) checkScript(entity.script, where);
            if (typeof entity.components !== "object" || entity.components === null) {
                throw new Error(`${where} has no components`);
            }

            for (const [name, values] of Object.entries(entity.components)) {
                if (!(name in COMPONENTS)) throw new Error(`${where} uses an unknown component "${name}"`);
                if (typeof values !== "object" || values === null) throw new Error(`${where}: "${name}" is malformed`);
                for (const [field, value] of Object.entries(values)) {
                    if (typeof value !== "string" && typeof value !== "number") {
                        throw new Error(`${where}: "${name}.${field}" must be a number or text`);
                    }
                }
            }
        });
    });

    for (const scene of data.scenes) {
        for (const entity of scene.entities) {
            entity.script ??= [];
            for (const [name, values] of Object.entries<Record<string, Value>>(entity.components)) {
                entity.components[name] = updateComponent(name, values);
            }
        }
    }
    return { name: data.name, scenes: data.scenes };
}
