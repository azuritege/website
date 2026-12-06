import type { ComponentDef } from "./types";

export const COMPONENTS: Record<string, ComponentDef> = {
    position: {
        label: "Position",
        description: "Where the object is in the world, in pixels from the top-left corner.",
        args: {
            x: { type: "number", label: "X Position", default: 0 },
            y: { type: "number", label: "Y Position", default: 0 },
        },
    },
    rectangle: {
        label: "Rectangle",
        description: "Draws the object as a rectangle. An object can only have one shape.",
        shape: true,
        args: {
            width: { type: "number", label: "Width", default: 50 },
            height: { type: "number", label: "Height", default: 50 },
        },
    },
    circle: {
        label: "Circle",
        description: "Draws the object as a circle, filled or just an outline. An object can only have one shape.",
        shape: true,
        args: {
            radius: { type: "number", label: "Radius", default: 25 },
            fill: {
                type: "select",
                label: "Style",
                default: "true",
                options: [
                    { value: "true", label: "Filled" },
                    { value: "false", label: "Hollow" },
                ],
            },
        },
    },
    text: {
        label: "Text",
        description: "Draws the object as text. An object can only have one shape.",
        shape: true,
        args: {
            text: { type: "text", label: "Text", default: "Text" },
            size: { type: "number", label: "Size", default: 24 },
        },
    },
    behavior: {
        label: "Behavior",
        description:
            "Gives the object a script: events that run when it is created, every frame and when it is destroyed, with if, while and for blocks, variables and input checks.",
        args: {},
    },
    camera: {
        label: "Camera",
        description: "Sets how zoomed in the view is. A zoom of 1 is normal size; larger values zoom in.",
        args: {
            zoom: { type: "number", label: "Zoom", default: 1 },
        },
    },
    anchor: {
        label: "Anchor",
        description: "Which point of the shape sits at the object's position, such as its center or a corner.",
        args: {
            anchor: {
                type: "select",
                label: "Origin",
                default: "topleft",
                options: [
                    { value: "topleft", label: "Top Left" },
                    { value: "top", label: "Top" },
                    { value: "topright", label: "Top Right" },
                    { value: "left", label: "Left" },
                    { value: "center", label: "Center" },
                    { value: "right", label: "Right" },
                    { value: "botleft", label: "Bottom Left" },
                    { value: "bot", label: "Bottom" },
                    { value: "botright", label: "Bottom Right" },
                ],
            },
        },
    },
    outline: {
        label: "Outline",
        description: "Adds a coloured border around the object's shape.",
        args: {
            width: { type: "number", label: "Width", default: 2 },
            color: { type: "text", label: "Color", default: "#ffffff", pattern: /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i },
        },
    },
    scale: {
        label: "Scale",
        description: "Stretches or shrinks the object horizontally and vertically.",
        args: {
            x: { type: "number", label: "X", default: 1 },
            y: { type: "number", label: "Y", default: 1 },
        },
    },
    rotation: {
        label: "Rotation",
        description: "Turns the object around its anchor, in degrees.",
        args: {
            angle: { type: "number", label: "Angle", default: 0 },
        },
    },
    opacity: {
        label: "Opacity",
        description: "How see-through the object is, from 0 (invisible) to 1 (solid).",
        args: {
            opacity: { type: "number", label: "Opacity", default: 1 },
        },
    },
    area: {
        label: "Area",
        description: "Gives the object a collision area so it can touch other objects. Needs a position and a shape.",
        requires: ["position", ["rectangle", "circle", "text"]],
        args: {},
    },
    body: {
        label: "Body",
        description:
            "Makes the object part of the physics simulation. Dynamic bodies fall under gravity and move at their velocity, in pixels per second; static ones stay put. Give both bodies an area to make them solid: a moving body is stopped by solid objects and can jump while standing on one. Needs a position.",
        requires: ["position"],
        args: {
            isStatic: {
                type: "select",
                label: "Type",
                default: "false",
                options: [
                    { value: "true", label: "Static" },
                    { value: "false", label: "Dynamic" },
                ],
            },
            velocityX: { type: "number", label: "X Velocity", default: 0 },
            velocityY: { type: "number", label: "Y Velocity", default: 0 },
            gravityScale: { type: "number", label: "Gravity Scale", default: 1 },
            jumpForce: { type: "number", label: "Jump Force", default: 640 },
        },
    },
};

export const HINT_NUMBER =
    "A number or a calculation, e.g. SW / 2 - 25. It's converted to its result when you press Enter or click away. SW and SH are the screen width and height; PI is also available.";
