import { Search, Bell, UserCircle, Menu } from "lucide-react";

export default function Topbar({ user, onMenuClick }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="mobile-menu"
        onClick={onMenuClick}
        aria-label="Toggle navigation menu"
      >
        <Menu size={22} />
      </button>

      <div className="topbar-search">
        <Search size={18} />
        <input type="text" placeholder="Search security events..." />
        <span className="search-shortcut">Ctrl K</span>
      </div>

      <div className="topbar-right">
        <button className="notification-button">
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        <div className="topbar-user">
          <UserCircle size={35} />
          <div className="topbar-user-info">
            <strong>{user?.name || "Security User"}</strong>
            <span>Security Analyst</span>
          </div>
        </div>
      </div>
    </header>
  );
}