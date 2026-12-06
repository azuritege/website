import { useState } from "react";

import { PANELS, type EditorLayoutProps, type PanelName } from "./panels";
import Hierarchy from "./hierarchy";
import SettingsButton from "./settings-button";
import Viewport from "./viewport";

function MobileEditor({ onOpenSettings }: EditorLayoutProps) {
    const [active, setActive] = useState<PanelName>(PANELS[1]);

    return (
        <div className="editor mobile-editor">
            <section className="panel panel-fill" role="tabpanel" aria-label={PANELS[0]} hidden={active !== PANELS[0]}>
                <h2>{PANELS[0]}</h2>
                <Hierarchy />
            </section>
            <section
                className="panel panel-fill viewport-panel"
                role="tabpanel"
                aria-label={PANELS[1]}
                hidden={active !== PANELS[1]}
            >
                <h2>{PANELS[1]}</h2>
                <Viewport />
            </section>
            <div className="tab-bar">
                <div className="tabs" role="tablist">
                    {PANELS.map((name) => (
                        <button
                            key={name}
                            type="button"
                            role="tab"
                            aria-selected={name === active}
                            className="tab"
                            onClick={() => setActive(name)}
                        >
                            {name}
                        </button>
                    ))}
                </div>
                <SettingsButton onClick={onOpenSettings} />
            </div>
        </div>
    );
}

export default MobileEditor;
