import { Link } from "react-router-dom";

interface NavbarProps {
  dark: boolean;
  onToggle: () => void;
}

function Navbar({ dark, onToggle }: NavbarProps) {
  return (
    <nav className="navbar">
      <div className="nav-links">
        <Link to="/">🏠דף הבית</Link>
        <Link to="/history">📋 היסטוריה</Link>
        <Link to="/about">ℹ️ אודות</Link>
      </div>
      <div className="nav-left">
        <button className="theme-toggle" onClick={onToggle}>
          {dark ? "☀️" : "🌙"}
        </button>
        <h2 className="logo">⛅ מזג אוויר ישראל</h2>
      </div>
    </nav>
  );
}

export default Navbar;
