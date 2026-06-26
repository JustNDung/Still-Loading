import { useState } from "react";
import { createDailyReport } from "../DailyReportSystem";
import { GameState } from "../../../types/game";

interface DailyReportModalProps {
  gameState: GameState;
  onClose: () => void;
}

export function DailyReportModal({ gameState, onClose }: DailyReportModalProps) {
  const [copied, setCopied] = useState(false);
  const report = createDailyReport(gameState);

  const copyReport = async () => {
    try {
      await navigator.clipboard.writeText(report.text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="daily-report-modal" role="dialog" aria-modal="true" aria-label="Daily report">
      <div className="daily-report-modal__panel">
        <div className="daily-report-modal__header">
          <h2>Daily Report</h2>
          <button type="button" onClick={onClose}>
            X
          </button>
        </div>
        <pre>{report.text}</pre>
        <div className="daily-report-modal__actions">
          <button type="button" onClick={copyReport}>
            {copied ? "Copied" : "Copy Report Text"}
          </button>
          <button type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
