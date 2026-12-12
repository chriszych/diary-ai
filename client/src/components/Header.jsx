import React, { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { UserContext } from "../context/userContext";
import HighlightIcon from "@mui/icons-material/Highlight";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import SettingsIcon from "@mui/icons-material/Settings";
import NoteAltIcon from "@mui/icons-material/NoteAlt";
import AutoStoriesIcon from '@mui/icons-material/AutoStories';

function Header() {
  const { user, loadingUser, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isSettingsPage = location.pathname === "/settings";

  function settings() {
    navigate("/settings");
  }

  function goEntries() {
    navigate("/entries");
  }

  if (loadingUser) return null;

  return (
    <header
      className="header-bar"
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 20px",
      }}
    >
      <h1>
        {/* <HighlightIcon /> */}
        <AutoStoriesIcon/>
        My diary
      </h1>

      <div
        className="header-user-nav"
        style={{ color: "white", display: "flex", gap: "15px", alignItems: "center" }}
      >
        {user ? (
          <>
            <PersonIcon />
            <span>
              <strong>{user.email}</strong>
            </span>

            <button
              onClick={isSettingsPage ? goEntries : settings}
              title={isSettingsPage ? "Entries" : "Settings"}
            >
              {isSettingsPage ? <NoteAltIcon /> : <SettingsIcon />}
            </button>

            <button onClick={logout} className="logout-btn" title="Logout">
              <LogoutIcon />
            </button>
          </>
        ) : null }
      </div>
    </header>
  );
}

export default Header;
