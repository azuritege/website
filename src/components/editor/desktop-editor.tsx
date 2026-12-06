import { useRef, useState, type PointerEvent } from "react";

import { PANELS, type EditorLayoutProps } from "./panels";
import Hierarchy from "./hierarchy";
import SettingsButton from "./settings-button";
import Viewport from "./viewport";

const MIN_SIDE = 160;
const MIN_CENTER = 200;
const HANDLE = 8;

function DesktopEditor({ onOpenSettings }: EditorLayoutProps) {
    const rootRef = useRef<HTMLDivElement>(null);
    const [left, setLeft] = useState(360);

    const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
        const root = rootRef.current;
        if (!root) return;

        const target = e.currentTarget;
        target.setPointerCapture(e.pointerId);

        const startX = e.clientX;
        const startSize = left;
        const max = root.clientWidth - MIN_CENTER - HANDLE;

        const onMove = (ev: globalThis.PointerEvent) => {
            const size = startSize + ev.clientX - startX;
            setLeft(Math.max(MIN_SIDE, Math.min(max, size)));
        };
        const onUp = () => {
            target.removeEventListener("pointermove", onMove);
            target.removeEventListener("pointerup", onUp);
            target.removeEventListener("pointercancel", onUp);
        };

        target.addEventListener("pointermove", onMove);
        target.addEventListener("pointerup", onUp);
        target.addEventListener("pointercancel", onUp);
    };

    return (
        <div className="editor desktop-editor" ref={rootRef}>
            <section className="panel" style={{ width: left }}>
                <div className="panel-header">
                    <h2>{PANELS[0]}</h2>
                </div>
                <Hierarchy />
            </section>
            <div
                className="anchor"
                role="separator"
                aria-orientation="vertical"
                onPointerDown={onPointerDown}
            />
            <section className="panel panel-fill viewport-panel">
                <div className="panel-header">
                    <h2>{PANELS[1]}</h2>
                    <SettingsButton onClick={onOpenSettings} />
                </div>
                <Viewport />
            </section>
        </div>
    );
}

export default DesktopEditor;
