interface SettingsButtonProps {
    onClick: () => void;
}

function SettingsButton({ onClick }: SettingsButtonProps) {
    return (
        <button type="button" className="settings-button" aria-label="Settings" aria-haspopup="dialog" onClick={onClick}>
            <span className="icon icon-settings" aria-hidden="true"></span>
        </button>
    );
}

export default SettingsButton;
