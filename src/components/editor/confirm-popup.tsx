import Popup from "./popup";

interface ConfirmPopupProps {
    open: boolean;
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
    onCancel: () => void;
}

function ConfirmPopup({ open, title, message, confirmLabel, onConfirm, onCancel }: ConfirmPopupProps) {
    return (
        <Popup open={open} title={title} onClose={onCancel}>
            <p className="popup-message">{message}</p>
            <div className="popup-footer">
                <button type="button" className="button" onClick={onCancel}>
                    Cancel
                </button>
                <button type="button" className="button button-danger" onClick={onConfirm}>
                    {confirmLabel}
                </button>
            </div>
        </Popup>
    );
}

export default ConfirmPopup;
