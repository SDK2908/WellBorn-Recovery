
import React from "react";
import { FaBars } from "react-icons/fa";

const roleLabels = {
  DOCTOR: "Doctor",
  MOTHER: "Mother",
  CLINIC: "Clinic Administrator",
  NURSE: "Nurse",
  FAMILY: "Family Member"
};

function Navbar({ menuOpen = false, onToggleMenu }) {

  const username =
    localStorage.getItem("username") || "User";

  const role =
    localStorage.getItem("role") || "";

  const displayRole =
    roleLabels[role] || "User";

  const initials = username
    .trim()
    .split(/[\s._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0).toUpperCase())
    .join("") || "U";

  return (

    <header className="wb-navbar">

      <div className="wb-navbar-user">

        <button
          type="button"
          className="wb-menu-toggle"
          onClick={onToggleMenu}
          aria-label={
            menuOpen
              ? "Close navigation"
              : "Open navigation"
          }
          aria-expanded={menuOpen}
          aria-controls="wb-sidebar"
        >
          <FaBars aria-hidden="true" />
        </button>

        <div style={{ minWidth: 0 }}>

          <p>Welcome back,</p>

          <h3 style={{
            overflowWrap: "anywhere"
          }}>
            {username}
          </h3>

        </div>

      </div>

      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        flexShrink: 0
      }}>

        <span className="wb-role">
          {displayRole}
        </span>

        <div
          className="wb-avatar"
          aria-hidden="true"
        >
          {initials}
        </div>

      </div>

    </header>

  );
}

export default Navbar;
