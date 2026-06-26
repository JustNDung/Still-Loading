interface SettingsPanelProps {
  offlineMessage: string | null;
  onDismissOfflineMessage: () => void;
  onOpenDailyReport: () => void;
  onOpenSettings: () => void;
}

export function SettingsPanel({
  offlineMessage,
  onDismissOfflineMessage,
  onOpenDailyReport,
  onOpenSettings,
}: SettingsPanelProps) {
  return (
    <section className="panel-section settings-panel" aria-labelledby="settings-title">
      <h2 id="settings-title">Settings</h2>
      {offlineMessage ? (
        <div className="offline-message">
          <span>{offlineMessage}</span>
          <button type="button" onClick={onDismissOfflineMessage}>
            OK
          </button>
        </div>
      ) : null}
      <div className="settings-actions">
        <button type="button" onClick={onOpenDailyReport}>
          Daily Report
        </button>
        <button type="button" onClick={onOpenSettings}>
          Settings
        </button>
      </div>
    </section>
  );
}
