import type { Option } from "./types";

export interface FunctionArg {
    name: string;
    label: string;
    options?: Option[];
    default: string;
}

export interface ComponentFunction {
    label: string;
    description: string;
    args: FunctionArg[];
}

const op = (): FunctionArg => ({
    name: "op",
    label: "Operation",
    default: "add",
    options: [
        { value: "set", label: "set to" },
        { value: "add", label: "add" },
        { value: "sub", label: "subtract" },
        { value: "mul", label: "multiply by" },
        { value: "div", label: "divide by" },
    ],
});

const axis = (x: string, y: string): FunctionArg => ({
    name: "axis",
    label: "Direction",
    default: "x",
    options: [
        { value: "x", label: x },
        { value: "y", label: y },
        { value: "both", label: "both" },
    ],
});

const amount = (value: string, label = "Amount"): FunctionArg => ({ name: "amount", label, default: value });

export const FUNCTIONS: Record<string, Record<string, ComponentFunction>> = {
    position: {
        move: {
            label: "Move",
            description: "Change the position by an amount. The object jumps there; use a body's Move to push it with physics.",
            args: [axis("horizontally", "vertically"), op(), amount("1")],
        },
        moveTo: {
            label: "Move to",
            description: "Put the object at a position.",
            args: [
                { name: "x", label: "X", default: "0" },
                { name: "y", label: "Y", default: "0" },
            ],
        },
    },
    body: {
        move: {
            label: "Move",
            description:
                "Set the body's velocity (pixels per second). It keeps moving at that speed until something stops it.",
            args: [axis("horizontally", "vertically"), amount("200", "Speed")],
        },
        jump: {
            label: "Jump",
            description: "Launch the body upwards at its Jump Force. It only works while the body is standing on something solid.",
            args: [],
        },
        stop: {
            label: "Stop",
            description: "Set the body's velocity to zero in both directions.",
            args: [],
        },
    },
    rectangle: {
        resize: {
            label: "Resize",
            description: "Change the width and / or height.",
            args: [axis("width", "height"), op(), amount("10")],
        },
    },
    circle: {
        resize: {
            label: "Resize",
            description: "Change the radius.",
            args: [op(), amount("5")],
        },
    },
    text: {
        resize: {
            label: "Resize",
            description: "Change the text size.",
            args: [op(), amount("2")],
        },
        setText: {
            label: "Set text",
            description: "Change what the text says. Write text in quotes, or use a calculation or variable.",
            args: [{ name: "text", label: "Text", default: '"Hello"' }],
        },
    },
    outline: {
        resize: {
            label: "Resize",
            description: "Change the outline width.",
            args: [op(), amount("1")],
        },
    },
    scale: {
        scale: {
            label: "Scale",
            description: "Stretch or shrink the object.",
            args: [axis("horizontally", "vertically"), op(), amount("1.1")],
        },
    },
    rotation: {
        rotate: {
            label: "Rotate",
            description: "Turn the object, in degrees.",
            args: [op(), amount("90", "Degrees")],
        },
    },
    opacity: {
        fade: {
            label: "Fade",
            description: "Change how see-through the object is, from 0 (invisible) to 1 (solid).",
            args: [op(), amount("0.1")],
        },
    },
    camera: {
        zoom: {
            label: "Zoom",
            description: "Change how zoomed in the view is. It has to stay above 0.",
            args: [op(), amount("0.1")],
        },
    },
};

export const getFunction = (component: string, name: string): ComponentFunction | undefined => FUNCTIONS[component]?.[name];

export function defaultArgs(fn: ComponentFunction): Record<string, string> {
    return Object.fromEntries(fn.args.map((arg) => [arg.name, arg.default]));
}
