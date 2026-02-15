function About() {
  return (
    <div className="about">
      <h1>ℹ️ אודות</h1>

      <div className="about-section">
        <h2>🌐 על האתר</h2>
        <p>אפליקציית מזג אוויר מתקדמת לישראל.</p>
        <p>בחרו יישוב מהרשימה וקבלו מידע מעודכן על מזג האוויר הנוכחי בזמן אמת.</p>
        <p>📡 רשימת היישובים מגיעה מ-data.gov.il.</p>
        <p>🌐 נתוני מזג האוויר מגיעים מ-WeatherAPI.com.</p>
      </div>

      <div className="about-section">
        <h2>👨‍💻 על המפתח</h2>
        <p>👤 <strong>איתמר הלל</strong></p>
        <p>🌱 מתכנת מתחיל</p>
        <p>🧠 מתמחה בשימוש AI בתיכנות</p>
      </div>

      <div className="about-section">
        <h2>🛠️ טכנולוגיות</h2>
        <div className="tech-list">
          <span className="tech-badge">⚛️ React</span>
          <span className="tech-badge">📝 TypeScript</span>
          <span className="tech-badge">⚡ Vite</span>
          <span className="tech-badge">🚦 React Router</span>
          <span className="tech-badge">🌐 WeatherAPI</span>
          <span className="tech-badge">📊 data.gov.il</span>
        </div>
      </div>
    </div>
  );
}

export default About;
