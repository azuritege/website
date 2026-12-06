import { COMPONENTS } from "../../game/components";
import { canAdd, dependents } from "../../game/ops";
import * as store from "../../game/store";
import type { Entity } from "../../game/types";
import { EditEventsButton } from "./behavior-editor";
import FileMenu from "./file-menu";
import { useReorder } from "./reorder";
import { AddAction, DragHandle, RemoveButton, TreeLabel, ValueField, type AddActionDef } from "./tree-parts";

type Drag = ReturnType<typeof useReorder>;

interface EntityNodeProps {
    entity: Entity;
    selected: boolean;
    reorder: Drag;
}

function EntityNode({ entity, selected, reorder }: EntityNodeProps) {
    const { id } = entity;
    const components = useReorder(Object.keys(entity.components), (from, to) => store.reorderComponents(id, from, to));
    const addable = Object.keys(COMPONENTS).filter((name) => canAdd(entity, name));
    const actions: AddActionDef[] = [
        ...(addable.length
            ? [{ id: "component", label: "Add Component", options: addable.map((n) => ({ value: n, label: COMPONENTS[n].label, description: COMPONENTS[n].description })) }]
            : []),
        { id: "tag", label: "Add Tag", text: true },
    ];

    return (
        <li {...reorder.item(id)}>
            <details open>
                <summary className="tree-item object" aria-current={selected || undefined} onClick={() => store.selectEntity(id)}>
                    <DragHandle label={entity.name} {...reorder.handle(id)} />
                    <TreeLabel label={entity.name} onRename={(name) => store.renameEntity(id, name)} />
                    <RemoveButton
                        label={entity.name}
                        kind="object"
                        note="Its components and tags will be removed too."
                        onRemove={() => store.removeEntity(id)}
                    />
                </summary>
                <ul>
                    {Object.entries(entity.components).map(([name, values]) => (
                        <ComponentNode key={name} entity={entity} name={name} values={values} reorder={components} />
                    ))}
                    {entity.tags.map((tag) => (
                        <li key={tag} className="tree-item tree-leaf tag">
                            <TreeLabel label={tag} />
                            <RemoveButton label={tag} kind="tag" onRemove={() => store.removeTag(id, tag)} />
                        </li>
                    ))}
                    <li className="tree-actions">
                        {actions.map((action) => (
                            <AddAction
                                key={action.id}
                                action={action}
                                onAdd={(value) =>
                                    action.id === "component" ? store.addComponent(id, value!) : store.addTag(id, value!)
                                }
                            />
                        ))}
                    </li>
                </ul>
            </details>
        </li>
    );
}

interface ComponentNodeProps {
    entity: Entity;
    name: string;
    values: Entity["components"][string];
    reorder: Drag;
}

function ComponentNode({ entity, name, values, reorder }: ComponentNodeProps) {
    const label = COMPONENTS[name].label;
    const also = dependents(entity, name);
    const remove = (
        <RemoveButton
            label={label}
            kind="component"
            note={also.length ? `Also removes: ${also.map((other) => COMPONENTS[other].label).join(", ")}.` : undefined}
            onRemove={() => store.removeComponent(entity.id, name)}
        />
    );
    const fields = Object.entries(values);

    if (fields.length === 0) {
        return (
            <li className="tree-item tree-leaf component" {...reorder.item(name)}>
                <DragHandle label={label} {...reorder.handle(name)} />
                <TreeLabel label={label} />
                {name === "behavior" && <EditEventsButton entityId={entity.id} />}
                {remove}
            </li>
        );
    }

    return (
        <li {...reorder.item(name)}>
            <details open>
                <summary className="tree-item component">
                    <DragHandle label={label} {...reorder.handle(name)} />
                    <TreeLabel label={label} />
                    {remove}
                </summary>
                <ul>
                    {fields.map(([field, value]) => (
                        <li key={field} className="tree-item tree-leaf value">
                            <TreeLabel label={COMPONENTS[name].args[field].label} />
                            <ValueField
                                component={name}
                                field={field}
                                value={value}
                                onChange={(raw) => store.setValue(entity.id, name, field, raw)}
                            />
                        </li>
                    ))}
                </ul>
            </details>
        </li>
    );
}

function Hierarchy() {
    const state = store.useGameState();
    const scene = store.getCurrentScene(state);
    const objects = useReorder(
        scene.entities.map((entity) => entity.id),
        store.reorderEntities,
    );

    return (
        <div className="hierarchy" aria-label="Scene hierarchy">
            <FileMenu />
            <div className="hierarchy-game">
                <TreeLabel label={state.game.name} onRename={store.renameGame} />
                {state.dirty && <span className="hierarchy-unsaved" title="Unsaved changes" aria-label="Unsaved changes" />}
            </div>
            <div className="hierarchy-scene">{scene.name}</div>
            <ul className="tree">
                {scene.entities.map((entity) => (
                    <EntityNode key={entity.id} entity={entity} selected={entity.id === state.selectedEntity} reorder={objects} />
                ))}
                <li className="tree-actions">
                    <AddAction action={{ id: "object", label: "Add Object" }} onAdd={store.addEntity} />
                </li>
            </ul>
        </div>
    );
}

export default Hierarchy;
