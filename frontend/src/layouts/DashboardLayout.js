
import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function DashboardLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="wb-shell">

      <a
        href="#main-content"
        className="wb-skip-link"
      >
        Skip to main content
      </a>

      <Sidebar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="wb-workspace">

        <Navbar
          menuOpen={menuOpen}
          onToggleMenu={() =>
            setMenuOpen(previous => !previous)
          }
        />

        <main
          id="main-content"
          className="wb-content"
          tabIndex={-1}
        >
          {children}
        </main>

      </div>

    </div>
  );
}

export default DashboardLayout;
