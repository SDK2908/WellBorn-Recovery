
import React from "react";

import {
  FaHome,
  FaUserFriends,
  FaClipboardList,
  FaCalendarAlt,
  FaChartBar,
  FaSignOutAlt,
  FaNotesMedical,
  FaAppleAlt,
  FaBookMedical,
  FaHospitalUser,
  FaUserNurse,
  FaBell,
  FaCog,
  FaShieldAlt,
  FaPills,
  FaExclamationTriangle,
  FaHeartbeat,
  FaUserMd,
  FaTimes
} from "react-icons/fa";

import {
  Link,
  useLocation,
  useNavigate
} from "react-router-dom";

const menus = {

  DOCTOR: [
    ["Dashboard", "/doctor/dashboard", FaHome],
    ["Patients", "/doctor/mothers", FaUserFriends],
    ["Assessments", "/doctor/assessments", FaClipboardList],
    ["Care Plans", "/doctor/careplans", FaNotesMedical],
    ["Medications", "/doctor/medications", FaPills],
    ["Check-Ins", "/doctor/checkins", FaClipboardList],
    ["Appointments", "/doctor/appointments", FaCalendarAlt],
    ["Red Flag Alerts", "/doctor/alerts", FaExclamationTriangle],
    ["Notifications", "/doctor/notifications", FaBell],
    ["Reports", "/doctor/reports", FaChartBar]
  ],

  MOTHER: [
    ["Dashboard", "/mother/dashboard", FaHome],
    ["Appointments", "/mother/appointments", FaCalendarAlt],
    ["Assessments", "/mother/assessments", FaClipboardList],
    ["Care Plans", "/mother/careplans", FaNotesMedical],
    ["Medications", "/mother/medications", FaPills],
    ["Check-Ins", "/mother/checkins", FaClipboardList],
    ["My Recovery Alerts", "/mother/notifications", FaBell],
    ["Health Education", "/mother/health", FaBookMedical],
    ["Nutrition", "/mother/nutrition", FaAppleAlt],
    ["Family & Consent", "/mother/family", FaUserFriends]
  ],

  CLINIC: [
    ["Dashboard", "/clinic/dashboard", FaHome],
    ["Doctors", "/clinic/doctors", FaUserMd],
    ["Nurses", "/clinic/nurses", FaUserNurse],
    ["Patients", "/clinic/mothers", FaHospitalUser],
    ["Appointments", "/clinic/appointments", FaCalendarAlt],
    ["Alert Oversight", "/clinic/alerts", FaExclamationTriangle],
    ["Reports", "/clinic/reports", FaChartBar],
    ["Settings", "/clinic/settings", FaCog],
    ["Red Flag Rules", "/clinic/rules", FaShieldAlt]
  ],

  NURSE: [
    ["Dashboard", "/nurse/dashboard", FaHome],
    ["Assigned Patients", "/nurse/patients", FaUserFriends],
    ["Recovery Monitoring", "/nurse/checkins", FaClipboardList],
    ["Patient Alerts", "/nurse/alerts", FaExclamationTriangle]
  ],

  FAMILY: [
    ["Dashboard", "/family/dashboard", FaHome],
    ["Appointments", "/family/appointments", FaCalendarAlt],
    ["Care Plans", "/family/careplans", FaNotesMedical]
  ]
};

const roleLabels = {
  DOCTOR: "Doctor workspace",
  MOTHER: "Mother workspace",
  CLINIC: "Clinic administration",
  NURSE: "Nurse workspace",
  FAMILY: "Family workspace"
};

function Sidebar({ open = false, onClose }) {

  const location = useLocation();
  const navigate = useNavigate();

  const role = localStorage.getItem("role") || "";
  const menu = menus[role] || [];

  const handleLogout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");

    navigate("/", { replace: true });
  };

  const isActive = (path) =>
    location.pathname === path ||
    location.pathname.startsWith(`${path}/`);

  return (

    <aside
      id="wb-sidebar"
      className={`wb-sidebar ${open ? "is-open" : ""}`}
    >

      <div className="wb-brand">

        <div className="wb-brand-icon">
          <FaHeartbeat aria-hidden="true" />
        </div>

        <div>
          <div className="wb-brand-name">
            WellBorn
          </div>

          <div className="wb-brand-subtitle">
            Recovery
          </div>
        </div>

      </div>

      <button
        type="button"
        className="wb-mobile-close"
        onClick={onClose}
      >
        <FaTimes aria-hidden="true" /> Close Menu
      </button>

      <div className="wb-nav-label">
        {roleLabels[role] || "Workspace"}
      </div>

      <nav
        className="wb-navigation"
        aria-label="Dashboard navigation"
      >

        {menu.map(([label, path, Icon]) => (

          <Link
            key={path}
            to={path}
            className={
              `wb-nav-link ${isActive(path) ? "active" : ""}`
            }
            aria-current={
              isActive(path) ? "page" : undefined
            }
            onClick={onClose}
          >

            <Icon aria-hidden="true" />

            <span>{label}</span>

          </Link>

        ))}

      </nav>

      <div className="wb-sidebar-footer">

        <button
          type="button"
          className="wb-logout"
          onClick={handleLogout}
        >
          <FaSignOutAlt aria-hidden="true" />
          Sign Out
        </button>

        <p style={{
          textAlign: "center",
          color: "var(--text-secondary)",
          fontSize: "11px",
          margin: "16px 0 0"
        }}>
          WellBorn Recovery · v1.0
        </p>

      </div>

    </aside>

  );
}

export default Sidebar;
