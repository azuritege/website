import { useRef, useState } from "react";

import { AZR_EXTENSION, downloadAzr, readAzr } from "../../game/file";
import * as store from "../../game/store";
import type { Game } from "../../game/types";
import ConfirmPopup from "./confirm-popup";
import Popup from "./popup";

function FileMenu() {
    const fileInput = useRef<HTMLInputElement>(null);
    const [naming, setNaming] = useState(false);
    const [replacing, setReplacing] = useState<{ message: string; replace: () => void } | null>(null);
    const [error, setError] = useState<string | null>(null);

    const replaceGame = (message: string, replace: () => void) =>
        store.getState().dirty ? setReplacing({ message, replace }) : replace();

    const create = (name: string) => {
        setNaming(false);
        replaceGame("Start a new game? Changes you haven't saved to a file will be lost.", () => store.newGame(name));
    };

    const open = async (file: File) => {
        let game: Game;
        try {
            game = await readAzr(file);
        } catch (e) {
            setError(e instanceof Error ? e.message : "The file couldn't be read");
            return;
        }
        replaceGame(`Open "${game.name}"? Changes you haven't saved to a file will be lost.`, () => store.loadGame(game));
    };

    const save = () => {
        downloadAzr(store.getState().game);
        store.markSaved();
    };

    return (
        <div className="file-menu">
            <button type="button" className="button" onClick={() => setNaming(true)}>
                New
            </button>
            <button type="button" className="button" onClick={() => fileInput.current?.click()}>
                Open
            </button>
            <button type="button" className="button" onClick={save}>
                Save
            </button>
            <input
                ref={fileInput}
                hidden
                type="file"
                accept={AZR_EXTENSION}
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) void open(file);
                }}
            />

            <Popup open={naming} title="New game" onClose={() => setNaming(false)}>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        create(new FormData(e.currentTarget).get("name") as string);
                    }}
                >
                    {naming && <input name="name" className="popup-input" autoFocus placeholder="Game name" aria-label="Game name" />}
                    <div className="popup-footer">
                        <button type="button" className="button" onClick={() => setNaming(false)}>
                            Cancel
                        </button>
                        <button type="submit" className="button">
                            Create
                        </button>
                    </div>
                </form>
            </Popup>

            <ConfirmPopup
                open={replacing !== null}
                title="Unsaved changes"
                message={replacing?.message ?? ""}
                confirmLabel="Discard changes"
                onCancel={() => setReplacing(null)}
                onConfirm={() => {
                    replacing?.replace();
                    setReplacing(null);
                }}
            />

            <Popup open={error !== null} title="Couldn't open file" onClose={() => setError(null)}>
                <p className="popup-message">{error}</p>
                <div className="popup-footer">
                    <button type="button" className="button" onClick={() => setError(null)}>
                        OK
                    </button>
                </div>
            </Popup>
        </div>
    );
}

export default FileMenu;
