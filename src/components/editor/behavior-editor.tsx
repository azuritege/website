import { createContext, useContext, useId, useState, type ReactNode } from "react";

import { COMPONENTS } from "../../game/components";
import { FUNCTIONS } from "../../game/functions";
import { objectSuggestions, targetSuggestions } from "../../game/references";
import {
    COMPARE_OPS,
    EVENT_TYPES,
    GAMEPAD_BUTTONS,
    KEY_STATES,
    KEYS,
    SET_OPS,
    listsOf,
    newCall,
    newCondition,
    newEvent,
    newStatement,
    type Condition,
    type EventType,
    type KeyState,
    type Script,
    type Statement,
} from "../../game/script";
import { addEvent, addStatement, findStatement, listKeys, moveEvent, moveStatement, moveStatementTo, removeEvent, removeStatement, updateStatement } from "../../game/script-ops";
import * as store from "../../game/store";
import Popup from "./popup";
import { useReorder } from "./reorder";
import { DragHandle } from "./tree-parts";

const EXPRESSION_HINT =
    "A number, text in quotes, or a calculation. You can use variables (score), global.score, other objects' values (Player.position.x), mouse.x, mouse.y, gamepad.leftX, gamepad.leftY, gamepad.rightX, gamepad.rightY (sticks, -1 to 1), gamepad.leftTrigger, gamepad.rightTrigger (0 to 1), dt (seconds since the last frame), time, SW, SH, PI and functions like abs, min, max, round, random.";

interface EditorContext {
    selected: string | null;
    select: (key: string) => void;
    change: (patch: (script: Script) => Script) => void;
    targetsId: string;
    objectsId: string;
}

const Editor = createContext<EditorContext>(null!);

export function EditEventsButton({ entityId }: { entityId: string }) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button
                type="button"
                className="tree-edit"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setOpen(true);
                }}
            >
                Edit events
            </button>
            <Popup open={open} title="Behavior" className="popup-wide" onClose={() => setOpen(false)}>
                {open && <BehaviorEditor entityId={entityId} />}
            </Popup>
        </>
    );
}

function BehaviorEditor({ entityId }: { entityId: string }) {
    const state = store.useGameState();
    const entities = store.getCurrentScene(state).entities;
    const entity = entities.find((e) => e.id === entityId);
    const [picked, setPicked] = useState<string | null>(null);
    const targetsId = useId();
    const objectsId = useId();
    const events = useReorder(
        entity?.script.map((event) => event.id) ?? [],
        (from, to) => store.editScript(entityId, (s) => moveEvent(s, from, to)),
    );

    if (!entity) return null;
    const script = entity.script;
    const change: EditorContext["change"] = (patch) => store.editScript(entityId, patch);

    const keys = listKeys(script);
    const selected = picked && (keys.includes(picked) || findStatement(script, picked)) ? picked : (script.at(-1)?.id ?? null);
    const selectedStatement = selected ? findStatement(script, selected) : undefined;
    const addsTo = selected && keys.includes(selected) ? selected : null;
    const conditional = selectedStatement && (selectedStatement.type === "if" || selectedStatement.type === "while") ? selectedStatement : null;

    const functions = Object.entries(FUNCTIONS)
        .filter(([component]) => component in entity.components)
        .flatMap(([component, byName]) => Object.entries(byName).map(([name, fn]) => ({ component, name, fn })));

    const addAction = (type: Exclude<Statement["type"], "call">) => addStatementOf(newStatement(type));
    const addCall = (component: string, name: string) => addStatementOf(newCall(component, name));

    const addStatementOf = (statement: Statement) => {
        if (!addsTo) return;
        change((s) => addStatement(s, addsTo, statement));
        setPicked(statement.type === "if" ? `${statement.id}/then` : statement.type === "while" || statement.type === "for" ? `${statement.id}/body` : addsTo);
    };

    const addCondition = (type: Condition["type"]) => {
        if (!conditional) return;
        change((s) => updateStatement(s, conditional.id, { conditions: [...conditional.conditions, newCondition(type)] }));
    };

    const addNewEvent = (type: EventType) => {
        const event = newEvent(type);
        change((s) => addEvent(s, event));
        setPicked(event.id);
    };

    return (
        <Editor.Provider value={{ selected, select: setPicked, change, targetsId, objectsId }}>
            <datalist id={targetsId}>
                {targetSuggestions(entities, entity).map((name) => (
                    <option key={name} value={name} />
                ))}
            </datalist>
            <datalist id={objectsId}>
                {objectSuggestions(entities, entity).map((name) => (
                    <option key={name} value={name} />
                ))}
            </datalist>

            <div className="behavior">
                <aside className="toolbox" aria-label="Toolbox">
                    <ToolGroup title="Events">
                        {(Object.keys(EVENT_TYPES) as EventType[]).map((type) => (
                            <button key={type} type="button" title={EVENT_TYPES[type].description} onClick={() => addNewEvent(type)}>
                                {EVENT_TYPES[type].label}
                            </button>
                        ))}
                    </ToolGroup>
                    <ToolGroup title="Flow">
                        <button type="button" disabled={!addsTo} onClick={() => addAction("if")} title="Run actions only when conditions hold, and others when they don't">
                            If / Else
                        </button>
                        <button type="button" disabled={!addsTo} onClick={() => addAction("while")} title="Repeat actions while conditions hold">
                            While
                        </button>
                        <button type="button" disabled={!addsTo} onClick={() => addAction("for")} title="Repeat actions for each number from one value to another">
                            For
                        </button>
                    </ToolGroup>
                    <ToolGroup title="Actions">
                        <button type="button" disabled={!addsTo} onClick={() => addAction("set")} title="Change a variable, or a component value of this or another object">
                            Set value
                        </button>
                        <button type="button" disabled={!addsTo} onClick={() => addAction("destroy")} title="Remove an object from the game">
                            Destroy object
                        </button>
                        <button type="button" disabled={!addsTo} onClick={() => addAction("log")} title="Write a message to the browser console">
                            Log message
                        </button>
                    </ToolGroup>
                    <ToolGroup title="Functions">
                        {functions.length === 0 && <p className="toolbox-hint">Add components such as a body to this object to get functions for them.</p>}
                        {functions.map(({ component, name, fn }) => (
                            <button
                                key={`${component}.${name}`}
                                type="button"
                                disabled={!addsTo}
                                onClick={() => addCall(component, name)}
                                title={`${COMPONENTS[component].label}: ${fn.description}`}
                            >
                                {COMPONENTS[component].label}: {fn.label}
                            </button>
                        ))}
                    </ToolGroup>
                    <ToolGroup title="Conditions">
                        <button type="button" disabled={!conditional} onClick={() => addCondition("compare")} title="Compare two values">
                            Compare
                        </button>
                        <button type="button" disabled={!conditional} onClick={() => addCondition("key")} title="Check a keyboard key">
                            Key
                        </button>
                        <button type="button" disabled={!conditional} onClick={() => addCondition("mouse")} title="Check a mouse button">
                            Mouse button
                        </button>
                        <button type="button" disabled={!conditional} onClick={() => addCondition("gamepad")} title="Check a gamepad button">
                            Gamepad button
                        </button>
                    </ToolGroup>
                    <p className="toolbox-hint">
                        {addsTo
                            ? "Actions go into the highlighted block."
                            : conditional
                              ? "Conditions go into the selected block."
                              : "Add an event to begin."}{" "}
                        Click a block to aim at it.
                    </p>
                </aside>

                <div className="sheet" aria-label="Events">
                    {script.length === 0 && <p className="sheet-empty">No events yet. Add one from the toolbox.</p>}
                    {script.map((event) => (
                        <section key={event.id} className="event" data-selected={selected === event.id || undefined} {...events.item(event.id)}>
                            <header className="event-head" onClick={() => setPicked(event.id)}>
                                <DragHandle label={EVENT_TYPES[event.type].label} {...events.handle(event.id)} />
                                <strong>{EVENT_TYPES[event.type].label}</strong>
                                <span className="event-note">{EVENT_TYPES[event.type].description}</span>
                                <button type="button" className="tree-remove" aria-label={`Remove ${EVENT_TYPES[event.type].label} event`} onClick={() => change((s) => removeEvent(s, event.id))} />
                            </header>
                            <Actions listKey={event.id} actions={event.actions} />
                        </section>
                    ))}
                </div>
            </div>
        </Editor.Provider>
    );
}

function ToolGroup({ title, children }: { title: string; children: ReactNode }) {
    return (
        <div className="tool-group">
            <h3>{title}</h3>
            {children}
        </div>
    );
}

function Actions({ listKey, actions, label }: { listKey: string; actions: Statement[]; label?: string }) {
    const { selected, select, change } = useContext(Editor);
    const reorder = useReorder(
        actions.map((statement) => statement.id),
        (from, to) => change((s) => moveStatementTo(s, from, to)),
    );

    return (
        <div
            className="actions"
            data-selected={selected === listKey || undefined}
            onClick={(e) => {
                e.stopPropagation();
                select(listKey);
            }}
        >
            {label && <span className="actions-label">{label}</span>}
            <ul>
                {actions.map((statement) => (
                    <Row key={statement.id} statement={statement} reorder={reorder} />
                ))}
            </ul>
            {actions.length === 0 && <span className="actions-empty">No actions</span>}
        </div>
    );
}

function RowButtons({ id }: { id: string }) {
    const { change } = useContext(Editor);
    return (
        <span className="row-buttons">
            <button type="button" aria-label="Move up" title="Move up" onClick={() => change((s) => moveStatement(s, id, -1))}>
                ↑
            </button>
            <button type="button" aria-label="Move down" title="Move down" onClick={() => change((s) => moveStatement(s, id, 1))}>
                ↓
            </button>
            <button type="button" className="tree-remove" aria-label="Remove" title="Remove" onClick={() => change((s) => removeStatement(s, id))} />
        </span>
    );
}

function Text({ value, onChange, label, list, hint }: { value: string; onChange: (value: string) => void; label: string; list?: string; hint?: boolean }) {
    return (
        <input
            className="row-input"
            value={value}
            list={list}
            aria-label={label}
            title={hint ? EXPRESSION_HINT : undefined}
            spellCheck={false}
            onChange={(e) => onChange(e.target.value)}
            onClick={(e) => e.stopPropagation()}
        />
    );
}

function Row({ statement, reorder }: { statement: Statement; reorder: ReturnType<typeof useReorder> }) {
    const { change, selected, select, targetsId, objectsId } = useContext(Editor);
    const update = (patch: Record<string, unknown>) => change((s) => updateStatement(s, statement.id, patch));

    let head: ReactNode;
    switch (statement.type) {
        case "set":
            head = (
                <>
                    <b>Set</b>
                    <Text value={statement.target} label="Variable or value to change" list={targetsId} onChange={(target) => update({ target })} />
                    <select aria-label="Operation" value={statement.op} onChange={(e) => update({ op: e.target.value })}>
                        {SET_OPS.map((op) => (
                            <option key={op.value} value={op.value}>
                                {op.label}
                            </option>
                        ))}
                    </select>
                    <Text value={statement.value} label="Value" hint onChange={(value) => update({ value })} />
                </>
            );
            break;
        case "if":
        case "while":
            head = (
                <>
                    <b>{statement.type === "if" ? "If" : "While"}</b>
                    <Conditions statement={statement} />
                </>
            );
            break;
        case "for":
            head = (
                <>
                    <b>For</b>
                    <Text value={statement.variable} label="Counter variable" onChange={(variable) => update({ variable })} />
                    <span>from</span>
                    <Text value={statement.from} label="From" hint onChange={(from) => update({ from })} />
                    <span>to</span>
                    <Text value={statement.to} label="To (included)" hint onChange={(to) => update({ to })} />
                </>
            );
            break;
        case "call": {
            const fn = FUNCTIONS[statement.component]?.[statement.function];
            head = (
                <>
                    <b title={fn?.description}>
                        {COMPONENTS[statement.component]?.label}: {fn?.label}
                    </b>
                    {fn?.args.map((arg) => {
                        const value = statement.args[arg.name] ?? arg.default;
                        const set = (next: string) => update({ args: { ...statement.args, [arg.name]: next } });
                        return arg.options ? (
                            <select key={arg.name} aria-label={arg.label} value={value} onChange={(e) => set(e.target.value)} onClick={(e) => e.stopPropagation()}>
                                {arg.options.map((option) => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <span key={arg.name} className="row-arg">
                                <span>{arg.label}</span>
                                <Text value={value} label={arg.label} hint onChange={set} />
                            </span>
                        );
                    })}
                    <span>on</span>
                    <Text value={statement.target} label="Object to change" list={objectsId} onChange={(target) => update({ target })} />
                </>
            );
            break;
        }
        case "destroy":
            head = (
                <>
                    <b>Destroy</b>
                    <Text value={statement.target} label="Object to destroy" list={objectsId} onChange={(target) => update({ target })} />
                </>
            );
            break;
        case "log":
            head = (
                <>
                    <b>Log</b>
                    <Text value={statement.message} label="Message" hint onChange={(message) => update({ message })} />
                </>
            );
            break;
    }

    const lists = listsOf(statement);
    const isPicked = selected === statement.id;
    return (
        <li className={`row row-${statement.type}`} {...reorder.item(statement.id)}>
            <div
                className="row-line"
                data-selected={isPicked || undefined}
                onClick={(e) => {
                    e.stopPropagation();
                    if (statement.type === "if" || statement.type === "while") select(statement.id);
                }}
            >
                <DragHandle label="this action" {...reorder.handle(statement.id)} />
                {head}
                <RowButtons id={statement.id} />
            </div>
            {lists.map(({ key, list }) => (
                <Actions key={key} listKey={key} actions={list} label={key.endsWith("/else") ? "Else" : undefined} />
            ))}
        </li>
    );
}

function Conditions({ statement }: { statement: Statement & { conditions: Condition[] } }) {
    const { change } = useContext(Editor);
    const set = (conditions: Condition[]) => change((s) => updateStatement(s, statement.id, { conditions }));
    const edit = (index: number, patch: Partial<Condition>) =>
        set(statement.conditions.map((c, i) => (i === index ? ({ ...c, ...patch } as Condition) : c)));

    return (
        <span className="conditions">
            {statement.conditions.length === 0 && <span className="actions-empty">always</span>}
            {statement.conditions.map((c, i) => (
                <span key={i} className="condition">
                    {i > 0 && <span>and</span>}
                    <label className="condition-not" title="Hold when this is NOT true">
                        <input type="checkbox" checked={c.negate} onChange={(e) => edit(i, { negate: e.target.checked })} onClick={(e) => e.stopPropagation()} />
                        not
                    </label>
                    {c.type === "compare" && (
                        <>
                            <Text value={c.left} label="Left value" hint onChange={(left) => edit(i, { left })} />
                            <select aria-label="Comparison" value={c.op} onChange={(e) => edit(i, { op: e.target.value as typeof c.op })} onClick={(e) => e.stopPropagation()}>
                                {COMPARE_OPS.map((op) => (
                                    <option key={op}>{op}</option>
                                ))}
                            </select>
                            <Text value={c.right} label="Right value" hint onChange={(right) => edit(i, { right })} />
                        </>
                    )}
                    {c.type === "key" && (
                        <>
                            <span>key</span>
                            <select aria-label="Key" value={c.key} onChange={(e) => edit(i, { key: e.target.value })} onClick={(e) => e.stopPropagation()}>
                                {KEYS.map((key) => (
                                    <option key={key.value} value={key.value}>
                                        {key.label}
                                    </option>
                                ))}
                            </select>
                            <StateSelect value={c.state} onChange={(state) => edit(i, { state })} />
                        </>
                    )}
                    {c.type === "mouse" && (
                        <>
                            <select aria-label="Mouse button" value={c.button} onChange={(e) => edit(i, { button: e.target.value as typeof c.button })} onClick={(e) => e.stopPropagation()}>
                                <option value="left">Left</option>
                                <option value="middle">Middle</option>
                                <option value="right">Right</option>
                            </select>
                            <span>button</span>
                            <StateSelect value={c.state} onChange={(state) => edit(i, { state })} />
                        </>
                    )}
                    {c.type === "gamepad" && (
                        <>
                            <select aria-label="Gamepad button" value={c.button} onChange={(e) => edit(i, { button: e.target.value })} onClick={(e) => e.stopPropagation()}>
                                {GAMEPAD_BUTTONS.map((button) => (
                                    <option key={button.value} value={button.value}>
                                        {button.label}
                                    </option>
                                ))}
                            </select>
                            <span>on gamepad</span>
                            <StateSelect value={c.state} onChange={(state) => edit(i, { state })} />
                        </>
                    )}
                    <button type="button" className="tree-remove" aria-label="Remove condition" title="Remove condition" onClick={(e) => { e.stopPropagation(); set(statement.conditions.filter((_, j) => j !== i)); }} />
                </span>
            ))}
        </span>
    );
}

function StateSelect({ value, onChange }: { value: KeyState; onChange: (state: KeyState) => void }) {
    return (
        <select aria-label="State" value={value} onChange={(e) => onChange(e.target.value as KeyState)} onClick={(e) => e.stopPropagation()}>
            {KEY_STATES.map((state) => (
                <option key={state.value} value={state.value}>
                    {state.label}
                </option>
            ))}
        </select>
    );
}
