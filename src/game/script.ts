import { defaultArgs, getFunction } from "./functions";

export type EventType = "create" | "update" | "destroy";
export type KeyState = "down" | "pressed" | "released";
export type CompareOp = "==" | "!=" | "<" | ">" | "<=" | ">=";
export type SetOp = "=" | "+=" | "-=" | "*=" | "/=";

export type Condition = { negate: boolean } & (
    | { type: "compare"; left: string; op: CompareOp; right: string }
    | { type: "key"; key: string; state: KeyState }
    | { type: "mouse"; button: "left" | "middle" | "right"; state: KeyState }
    | { type: "gamepad"; button: string; state: KeyState }
);

export type Statement = { id: string } & (
    | { type: "set"; target: string; op: SetOp; value: string }
    | { type: "if"; conditions: Condition[]; then: Statement[]; else: Statement[] }
    | { type: "while"; conditions: Condition[]; body: Statement[] }
    | { type: "for"; variable: string; from: string; to: string; body: Statement[] }
    | { type: "call"; target: string; component: string; function: string; args: Record<string, string> }
    | { type: "destroy"; target: string }
    | { type: "log"; message: string }
);

export interface ScriptEvent {
    id: string;
    type: EventType;
    actions: Statement[];
}

export type Script = ScriptEvent[];

export const EVENT_TYPES: Record<EventType, { label: string; description: string }> = {
    create: { label: "On create", description: "Runs once when the game starts" },
    update: { label: "Every frame", description: "Runs every frame, with dt as the seconds since the last one" },
    destroy: { label: "On destroy", description: "Runs when the object is destroyed" },
};

export const COMPARE_OPS: CompareOp[] = ["==", "!=", "<", ">", "<=", ">="];
export const SET_OPS: { value: SetOp; label: string }[] = [
    { value: "=", label: "set to" },
    { value: "+=", label: "add" },
    { value: "-=", label: "subtract" },
    { value: "*=", label: "multiply by" },
    { value: "/=", label: "divide by" },
];
export const KEY_STATES: { value: KeyState; label: string }[] = [
    { value: "down", label: "is held" },
    { value: "pressed", label: "was just pressed" },
    { value: "released", label: "was just released" },
];

export const GAMEPAD_BUTTONS: { value: string; label: string }[] = [
    { value: "a", label: "A (bottom)" },
    { value: "b", label: "B (right)" },
    { value: "x", label: "X (left)" },
    { value: "y", label: "Y (top)" },
    { value: "lb", label: "Left bumper" },
    { value: "rb", label: "Right bumper" },
    { value: "lt", label: "Left trigger" },
    { value: "rt", label: "Right trigger" },
    { value: "up", label: "D-pad up" },
    { value: "down", label: "D-pad down" },
    { value: "left", label: "D-pad left" },
    { value: "right", label: "D-pad right" },
    { value: "start", label: "Start" },
    { value: "back", label: "Back" },
    { value: "leftstick", label: "Left stick (pressed)" },
    { value: "rightstick", label: "Right stick (pressed)" },
];

const letters = "abcdefghijklmnopqrstuvwxyz".split("");
const digits = "0123456789".split("");
export const KEYS: { value: string; label: string }[] = [
    ...["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "Enter", "Escape", "Shift", "Control", "Tab"].map(
        (key) => ({ value: key, label: key.replace(/^Arrow/, "") + (key.startsWith("Arrow") ? " arrow" : "") }),
    ),
    ...letters.map((key) => ({ value: key, label: key.toUpperCase() })),
    ...digits.map((key) => ({ value: key, label: key })),
];

let counter = 0;
export const newId = () => `${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const newEvent = (type: EventType): ScriptEvent => ({ id: newId(), type, actions: [] });

export function newCondition(type: Condition["type"]): Condition {
    if (type === "key") return { negate: false, type, key: "ArrowRight", state: "down" };
    if (type === "gamepad") return { negate: false, type, button: "a", state: "down" };
    if (type === "mouse") return { negate: false, type, button: "left", state: "down" };
    return { negate: false, type: "compare", left: "score", op: ">", right: "0" };
}

export function newCall(component: string, name: string): Statement {
    const fn = getFunction(component, name)!;
    return { id: newId(), type: "call", target: "self", component, function: name, args: defaultArgs(fn) };
}

export function newStatement(type: Exclude<Statement["type"], "call">): Statement {
    const id = newId();
    switch (type) {
        case "set":
            return { id, type, target: "score", op: "+=", value: "1" };
        case "if":
            return { id, type, conditions: [newCondition("compare")], then: [], else: [] };
        case "while":
            return { id, type, conditions: [{ negate: false, type: "compare", left: "i", op: "<", right: "10" }], body: [] };
        case "for":
            return { id, type, variable: "i", from: "1", to: "10", body: [] };
        case "destroy":
            return { id, type, target: "self" };
        case "log":
            return { id, type, message: '"Hello"' };
    }
}

export function listsOf(statement: Statement): { key: string; list: Statement[] }[] {
    switch (statement.type) {
        case "if":
            return [
                { key: `${statement.id}/then`, list: statement.then },
                { key: `${statement.id}/else`, list: statement.else },
            ];
        case "while":
        case "for":
            return [{ key: `${statement.id}/body`, list: statement.body }];
        default:
            return [];
    }
}
