import { COMPONENTS } from "./components";
import { evaluate } from "./expression";
import { moveItem } from "./move";
import type { Entity, Value } from "./types";

function updateEntity(entities: Entity[], id: string, change: (entity: Entity) => Entity) {
    return entities.map((entity) => (entity.id === id ? change(entity) : entity));
}

function isMet(requirement: string | string[], present: string[]) {
    if (Array.isArray(requirement)) return requirement.some((name) => present.includes(name));
    return present.includes(requirement);
}

export function canAdd(entity: Entity, name: string) {
    const present = Object.keys(entity.components);
    const def = COMPONENTS[name];

    if (present.includes(name)) return false;
    if (def.shape && present.some((other) => COMPONENTS[other].shape)) return false;

    for (const requirement of def.requires ?? []) {
        if (Array.isArray(requirement) && !isMet(requirement, present)) return false;
    }
    return true;
}

export function dependents(entity: Entity, name: string) {
    let remaining = Object.keys(entity.components).filter((other) => other !== name);
    const removed: string[] = [];

    let changed = true;
    while (changed) {
        changed = false;
        for (const other of [...remaining]) {
            const requirements = COMPONENTS[other].requires ?? [];
            if (!requirements.every((requirement) => isMet(requirement, remaining))) {
                remaining = remaining.filter((r) => r !== other);
                removed.push(other);
                changed = true;
            }
        }
    }
    return removed;
}

export function addEntity(entities: Entity[]) {
    let number = entities.length + 1;
    while (entities.some((entity) => entity.id === `object-${number}`)) number++;

    const entity: Entity = { id: `object-${number}`, name: `Object ${number}`, components: {}, tags: [], script: [] };
    return [...entities, entity];
}

export function removeEntity(entities: Entity[], id: string) {
    return entities.filter((entity) => entity.id !== id);
}

export const reorderEntities = (entities: Entity[], from: string, to: string) =>
    moveItem(entities, entities.findIndex((e) => e.id === from), entities.findIndex((e) => e.id === to));

export function reorderComponents(entities: Entity[], id: string, from: string, to: string) {
    return updateEntity(entities, id, (entity) => {
        const names = Object.keys(entity.components);
        const moved = moveItem(names, names.indexOf(from), names.indexOf(to));
        if (moved === names) return entity;
        return { ...entity, components: Object.fromEntries(moved.map((name) => [name, entity.components[name]])) };
    });
}

export function renameEntity(entities: Entity[], id: string, name: string) {
    name = name.trim();
    if (!name) return entities;
    return updateEntity(entities, id, (entity) => ({ ...entity, name }));
}

function withRequirements(entity: Entity, name: string, list: string[] = []) {
    for (const requirement of COMPONENTS[name].requires ?? []) {
        if (typeof requirement === "string") withRequirements(entity, requirement, list);
    }
    if (!(name in entity.components) && !list.includes(name)) list.push(name);
    return list;
}

export function addComponent(entities: Entity[], id: string, name: string) {
    return updateEntity(entities, id, (entity) => {
        if (!canAdd(entity, name)) return entity;

        const components = { ...entity.components };
        for (const added of withRequirements(entity, name)) {
            const values: Record<string, Value> = {};
            for (const [field, arg] of Object.entries(COMPONENTS[added].args)) {
                values[field] = arg.default;
            }
            components[added] = values;
        }
        return { ...entity, components };
    });
}

export function removeComponent(entities: Entity[], id: string, name: string) {
    return updateEntity(entities, id, (entity) => {
        const toRemove = [name, ...dependents(entity, name)];
        const components = { ...entity.components };
        for (const removed of toRemove) delete components[removed];
        return { ...entity, components, script: "behavior" in components ? entity.script : [] };
    });
}

export function addTag(entities: Entity[], id: string, tag: string) {
    tag = tag.trim();
    if (!tag) return entities;
    return updateEntity(entities, id, (entity) => {
        if (entity.tags.includes(tag)) return entity;
        return { ...entity, tags: [...entity.tags, tag] };
    });
}

export function removeTag(entities: Entity[], id: string, tag: string) {
    return updateEntity(entities, id, (entity) => ({ ...entity, tags: entity.tags.filter((t) => t !== tag) }));
}

export function parseValue(component: string, field: string, typed: string): Value | undefined {
    const arg = COMPONENTS[component].args[field];

    if (arg.type === "select") {
        return arg.options?.some((option) => option.value === typed) ? typed : undefined;
    }
    if (arg.type === "text") {
        return arg.pattern && !arg.pattern.test(typed) ? undefined : typed;
    }

    try {
        const result = evaluate(typed.trim());
        const plain = Number(typed.trim());
        return Number.isNaN(plain) ? Math.round(result * 10000) / 10000 : plain;
    } catch {
        return undefined;
    }
}

export function setValue(entities: Entity[], id: string, component: string, field: string, typed: string) {
    const value = parseValue(component, field, typed);
    if (value === undefined) return entities;

    return updateEntity(entities, id, (entity) => ({
        ...entity,
        components: { ...entity.components, [component]: { ...entity.components[component], [field]: value } },
    }));
}
