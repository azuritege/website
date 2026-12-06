import { allStatements } from "./script-ops";
import type { Entity } from "./types";

const READ_ONLY = new Set(["body.isStatic", "outline.color", "anchor.anchor"]);

export const writtenName = (name: string) => name.replace(/ /g, "_");

export function targetSuggestions(entities: Entity[], self: Entity): string[] {
    const out: string[] = [];

    const statements = entities.flatMap((entity) => allStatements(entity.script));
    for (const statement of allStatements(self.script)) {
        if (statement.type === "set" && !statement.target.includes(".")) out.push(statement.target);
        if (statement.type === "for") out.push(statement.variable);
    }
    for (const statement of statements) {
        if (statement.type === "set" && statement.target.startsWith("global.")) out.push(statement.target);
    }

    for (const entity of entities) {
        const who = entity.id === self.id ? "self" : writtenName(entity.name);
        for (const [component, values] of Object.entries(entity.components)) {
            for (const field of Object.keys(values)) {
                if (!READ_ONLY.has(`${component}.${field}`)) out.push(`${who}.${component}.${field}`);
            }
        }
    }
    return [...new Set(out)];
}

export const objectSuggestions = (entities: Entity[], self: Entity) =>
    ["self", ...entities.filter((entity) => entity.id !== self.id).map((entity) => writtenName(entity.name))];

