import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface PopupProps {
    open: boolean;
    title: string;
    className?: string;
    onClose: () => void;
    children?: ReactNode;
}

function Popup({ open, title, className, onClose, children }: PopupProps) {
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) return;

        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    return createPortal(
        <dialog
            ref={ref}
            className={className ? `popup ${className}` : "popup"}
            aria-label={title}
            onClose={onClose}
            onClick={(e) => {
                e.stopPropagation();
                if (e.target === e.currentTarget) onClose();
            }}
            onKeyDown={(e) => e.stopPropagation()}
            onKeyUp={(e) => e.stopPropagation()}
        >
            <div className="popup-content">
                <div className="popup-header">
                    <h2>{title}</h2>
                    <button type="button" className="popup-close" aria-label="Close" onClick={onClose}>
                        ×
                    </button>
                </div>
                {children}
            </div>
        </dialog>,
        document.body,
    );
}

export default Popup;
