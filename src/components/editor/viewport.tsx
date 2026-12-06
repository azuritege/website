import { useEffect, useRef } from "react";
import * as fluorite from "@azuritege/fluorite";

import { toFluoriteScene } from "../../game/runtime";
import { getCurrentScene, useGameState } from "../../game/store";

const initialized = new WeakSet<HTMLCanvasElement>();

function Viewport() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { game, sceneIndex } = useGameState();
    const errorRef = useRef<HTMLParagraphElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || initialized.has(canvas)) return;

        initialized.add(canvas);
        fluorite.initialize(canvas);
    }, []);

    useEffect(() => {
        const showError = (message: string | null) => {
            if (!errorRef.current) return;
            errorRef.current.textContent = message;
            errorRef.current.hidden = !message;
        };
        try {
            fluorite.setScene(toFluoriteScene(getCurrentScene({ game, sceneIndex })));
            showError(null);
        } catch (error) {
            showError(String(error));
            console.error("fluorite rejected the scene:", error);
        }
    }, [game, sceneIndex]);

    return (
        <div className="viewport">
            <canvas ref={canvasRef} className="viewport-canvas" />
            <p ref={errorRef} className="viewport-error" role="alert" hidden />
        </div>
    );
}

export default Viewport;
