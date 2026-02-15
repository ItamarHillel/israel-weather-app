import { useEffect, useState } from "react";
import type { HistoryEntry } from "../types/types";

function History() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const saved: HistoryEntry[] = JSON.parse(
      localStorage.getItem("searchHistory") || "[]"
    );
    // תיקון: המדינה תמיד "ישראל"
    const fixed = saved.map((entry) => ({
      ...entry,
      country: "ישראל",
    }));
    setHistory(fixed);
    localStorage.setItem("searchHistory", JSON.stringify(fixed));
  }, []);

  return (
    <div className="history">
      <h1>📋 היסטוריית חיפושים</h1>

      {history.length === 0 ? (
        <div className="empty-state">
          <p>🔍 אין חיפושים קודמים.</p>
          <p>חפשו מזג אוויר בדף הבית כדי לראות היסטוריה כאן.</p>
        </div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>🕐 זמן</th>
              <th>🏙️ יישוב</th>
              <th>🌍 מדינה</th>
            </tr>
          </thead>
          <tbody>
            {history.map((entry, index) => (
              <tr key={index}>
                <td>{entry.time}</td>
                <td>{entry.city}</td>
                <td>{entry.country}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default History;
