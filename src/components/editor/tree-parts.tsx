import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

import { COMPONENTS, HINT_NUMBER } from "../../game/components";
import type { Option, Value } from "../../game/types";
import ConfirmPopup from "./confirm-popup";
import Popup from "./popup";

const stop = (e: { stopPropagation: () => void }) => e.stopPropagation();

interface LabelProps {
    label: string;
    onRename?: (name: string) => void;
}

export function TreeLabel({ label, onRename }: LabelProps) {
    const [editing, setEditing] = useState(false);
    const done = useRef(false);

    if (!onRename) return <>{label}</>;

    if (!editing) {
        return (
            <span
                className="tree-label"
                title="Double-click to rename"
                onDoubleClick={(e) => {
                    e.preventDefault();
                    done.current = false;
                    setEditing(true);
                }}
            >
                {label}
            </span>
        );
    }

    const finish = (value: string | null) => {
        if (done.current) return;
        done.current = true;
        setEditing(false);
        if (value?.trim()) onRename(value.trim());
    };

    return (
        <input
            className="tree-rename"
            autoFocus
            defaultValue={label}
            aria-label={`Rename ${label}`}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => finish(e.currentTarget.value)}
            onClick={(e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
            }}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                e.stopPropagation();
                if (e.key === "Enter") finish(e.currentTarget.value);
                if (e.key === "Escape") finish(null);
            }}
            onKeyUp={stop}
        />
    );
}

export function DragHandle({ label, ...props }: { label: string } & React.HTMLAttributes<HTMLSpanElement>) {
    return <span className="drag-handle" title={`Drag to move ${label}`} aria-hidden="true" {...props} />;
}

interface RemoveProps {
    label: string;
    kind: string;
    note?: string;
    onRemove: () => void;
}

export function RemoveButton({ label, kind, note, onRemove }: RemoveProps) {
    const [confirming, setConfirming] = useState(false);

    return (
        <>
            <button
                type="button"
                className="tree-remove"
                aria-label={`Remove ${label}`}
                title={`Remove ${label}`}
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setConfirming(true);
                }}
            />
            <ConfirmPopup
                open={confirming}
                title={`Remove ${kind}`}
                message={`Remove "${label}"?${note ? ` ${note}` : ""}`}
                confirmLabel="Remove"
                onCancel={() => setConfirming(false)}
                onConfirm={() => {
                    setConfirming(false);
                    onRemove();
                }}
            />
        </>
    );
}

interface ValueFieldProps {
    component: string;
    field: string;
    value: Value;
    onChange: (raw: string) => void;
}

export function ValueField({ component, field, value, onChange }: ValueFieldProps) {
    const def = COMPONENTS[component].args[field];
    const label = `${def.label} value`;

    if (def.type === "select") {
        return (
            <select
                className="tree-value"
                defaultValue={String(value)}
                aria-label={label}
                onChange={(e) => onChange(e.target.value)}
                onClick={stop}
                onKeyDown={stop}
                onKeyUp={stop}
            >
                {def.options?.map((o) => (
                    <option key={o.value} value={o.value}>
                        {o.label}
                    </option>
                ))}
            </select>
        );
    }

    return (
        <input
            className="tree-value"
            type="text"
            defaultValue={String(value)}
            title={def.type === "number" ? HINT_NUMBER : undefined}
            aria-label={label}
            onChange={(e) => onChange(e.target.value)}
            onBlur={(e) => (e.currentTarget.value = String(value))}
            onClick={stop}
            onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key === "Enter") {
                    e.currentTarget.value = String(value);
                    e.currentTarget.blur();
                }
            }}
            onKeyUp={stop}
        />
    );
}

export interface AddActionDef {
    id: string;
    label: string;
    text?: boolean;
    options?: Option[];
}

interface AddActionProps {
    action: AddActionDef;
    onAdd: (value?: string) => void;
}

export function AddAction({ action, onAdd }: AddActionProps) {
    const [open, setOpen] = useState(false);
    const close = () => setOpen(false);

    if (open && action.text) {
        return (
            <input
                autoFocus
                placeholder={`${action.label}…`}
                aria-label={action.label}
                onBlur={close}
                onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === "Escape") close();
                    if (e.key === "Enter" && e.currentTarget.value.trim()) {
                        onAdd(e.currentTarget.value.trim());
                        close();
                    }
                }}
                onKeyUp={stop}
            />
        );
    }

    return (
        <>
            <button
                type="button"
                className="tree-add"
                onClick={() => (action.options || action.text ? setOpen(true) : onAdd())}
            >
                + {action.label}
            </button>
            {action.options && (
                <Popup open={open} title={action.label} onClose={close}>
                    <ul className="popup-options">
                        {action.options.map((o) => (
                            <li key={o.value}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        onAdd(o.value);
                                        close();
                                    }}
                                >
                                    <span className="popup-option-label">{o.label}</span>
                                    {o.description && <span className="popup-option-description">{o.description}</span>}
                                </button>
                            </li>
                        ))}
                    </ul>
                </Popup>
            )}
        </>
    );
}
