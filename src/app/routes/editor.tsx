import { useState } from "react";

import "../../style/editor.css";

import DesktopEditor from "../../components/editor/desktop-editor";
import MobileEditor from "../../components/editor/mobile-editor";
import Popup from "../../components/editor/popup";
import { useMediaQuery } from "../../hooks/use-media-query";

function Editor() {
    const isMobile = useMediaQuery("(max-width: 768px)");
    const [settingsOpen, setSettingsOpen] = useState(false);

    const openSettings = () => setSettingsOpen(true);

    return (
        <>
            {isMobile ? <MobileEditor onOpenSettings={openSettings} /> : <DesktopEditor onOpenSettings={openSettings} />}
            <Popup open={settingsOpen} title="Settings" onClose={() => setSettingsOpen(false)}>
                <p>Nothing to configure yet.</p>
            </Popup>
        </>
    );
}

export default Editor;
