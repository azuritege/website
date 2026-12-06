import type { Script } from "./script";

export type Value = string | number;

export interface Entity {
    id: string;
    name: string;
    components: Record<string, Record<string, Value>>;
    tags: string[];
    script: Script;
}

export interface Scene {
    name: string;
    entities: Entity[];
}

export interface Game {
    name: string;
    scenes: Scene[];
}

export interface Option {
    value: string;
    label: string;
    description?: string;
}

export interface ArgDef {
    type: "number" | "text" | "select";
    label: string;
    default: Value;
    options?: Option[];
    pattern?: RegExp;
}

export interface ComponentDef {
    label: string;
    description: string;
    shape?: boolean;
    requires?: (string | string[])[];
    args: Record<string, ArgDef>;
}
