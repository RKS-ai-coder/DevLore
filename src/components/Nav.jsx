import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import catImage from '../assets/cat.jpg';
import { useAuth } from '../context/authContext.js';

function Nav() {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const username = currentUser?.username || 'Profile';
  const [menuOpen, setMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setMenuOpen(false);
  }

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <nav className={`primary-nav ${menuOpen ? "nav-open" : ""}`}>
      <div className="logo">
        <h2>DevLore</h2>
      </div>
      <button
        type="button"
        className="nav-toggle"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="nav-toggle-bar" />
        <span className="nav-toggle-bar" />
        <span className="nav-toggle-bar" />
      </button>
      <ul className="pages">
        <li>
          <Link
            to="/"
            onClick={handleLinkClick}
            className={`page ${location.pathname === "/" ? "active" : ""}`} >
            Home
          </Link>
        </li>
        <li>
          <Link
            to="/quests"
            onClick={handleLinkClick}
            className={`page ${location.pathname === "/quests" ? "active" : ""}`} >
            Quests
          </Link>
        </li>
        <li>
          <Link
            to="/leaderboard"
            onClick={handleLinkClick}
            className={`page ${location.pathname === "/leaderboard" ? "active" : ""}`} >
            Leaderboard
          </Link>
        </li>
      </ul>
      <div className="settings">
        <div className="profile-name">{username}</div>
        <img src={catImage} alt="User profile avatar" className="profile-pic" width={40} height={40} loading="lazy" />
        <button
          className="logout-button"
          onClick={handleLogout}
        >Logout</button>
      </div>
    </nav>
  );
}

export default Nav;
