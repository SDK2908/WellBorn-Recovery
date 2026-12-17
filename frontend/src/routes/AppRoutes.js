
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "../pages/Login";
import ProtectedRoute from "./ProtectedRoute";

// Doctor
import DoctorDashboard from "../pages/doctor/Dashboard";
import Mothers from "../pages/doctor/Mothers";
import MotherDetails from "../pages/doctor/MotherDetails";
import Appointments from "../pages/doctor/Appointments";
import Assessments from "../pages/doctor/Assessments";
import CheckIns from "../pages/doctor/CheckIns";
import CarePlans from "../pages/doctor/CarePlans";
import Notifications from "../pages/doctor/Notifications";
import Reports from "../pages/doctor/Reports";
import Medications from "../pages/doctor/Medications";
import Alerts from "../pages/doctor/Alerts";

// Mother
import MotherDashboard from "../pages/mother/MotherDashboard";
import MyAppointments from "../pages/mother/MyAppointments";
import MyAssessments from "../pages/mother/MyAssessments";
import MyCarePlans from "../pages/mother/MyCarePlans";
import MyCheckIns from "../pages/mother/MyCheckIns";
import MyNotifications from "../pages/mother/MyNotifications";
import HealthEducation from "../pages/mother/HealthEducation";
import Nutrition from "../pages/mother/Nutrition";
import MyMedications from "../pages/mother/MyMedications";
import MotherFamily from "../pages/mother/MotherFamily";

// Clinic
import ClinicDashboard from "../pages/clinic/ClinicDashboard";
import Doctors from "../pages/clinic/Doctors";
import ClinicMothers from "../pages/clinic/ClinicMothers";
import ClinicAppointments from "../pages/clinic/ClinicAppointments";
import ClinicReports from "../pages/clinic/ClinicReports";
import ClinicSettings from "../pages/clinic/ClinicSettings";
import ClinicRules from "../pages/clinic/ClinicRules";
import ClinicNurses from "../pages/clinic/ClinicNurses";
import ClinicAlerts from "../pages/clinic/ClinicAlerts";

// Nurse
import NurseDashboard from "../pages/nurse/NurseDashboard";
import NursePatients from "../pages/nurse/NursePatients";
import NursePatientDetails from "../pages/nurse/NursePatientDetails";
import NurseCheckIns from "../pages/nurse/NurseCheckIns";
import NurseAlerts from "../pages/nurse/NurseAlerts";

// Family
import FamilyDashboard from "../pages/family/FamilyDashboard";
import FamilyAppointments from "../pages/family/FamilyAppointments";
import FamilyCarePlans from "../pages/family/FamilyCarePlans";

const doctorRoutes = [
  ["dashboard", DoctorDashboard],
  ["mothers", Mothers],
  ["mothers/:id", MotherDetails],
  ["appointments", Appointments],
  ["assessments", Assessments],
  ["checkins", CheckIns],
  ["careplans", CarePlans],
  ["medications", Medications],
  ["notifications", Notifications],
  ["reports", Reports],
  ["alerts", Alerts]
];

const motherRoutes = [
  ["dashboard", MotherDashboard],
  ["appointments", MyAppointments],
  ["assessments", MyAssessments],
  ["careplans", MyCarePlans],
  ["checkins", MyCheckIns],
  ["medications", MyMedications],
  ["notifications", MyNotifications],
  ["health", HealthEducation],
  ["nutrition", Nutrition],
  ["family", MotherFamily]
];

const clinicRoutes = [
  ["dashboard", ClinicDashboard],
  ["doctors", Doctors],
  ["nurses", ClinicNurses],
  ["mothers", ClinicMothers],
  ["mothers/:id", MotherDetails],
  ["appointments", ClinicAppointments],
  ["reports", ClinicReports],
  ["settings", ClinicSettings],
  ["rules", ClinicRules],
  ["alerts", ClinicAlerts]
];

const nurseRoutes = [
  ["dashboard", NurseDashboard],
  ["patients", NursePatients],
  ["patients/:id", NursePatientDetails],
  ["checkins", NurseCheckIns],
  ["alerts", NurseAlerts]
];

const familyRoutes = [
  ["dashboard", FamilyDashboard],
  ["appointments", FamilyAppointments],
  ["careplans", FamilyCarePlans]
];

function renderRoutes(prefix, role, routes) {
  return routes.map(([path, Component]) => (
    <Route
      key={`${prefix}/${path}`}
      path={`/${prefix}/${path}`}
      element={
        <ProtectedRoute allowedRole={role}>
          <Component />
        </ProtectedRoute>
      }
    />
  ));
}

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        {renderRoutes("doctor", "DOCTOR", doctorRoutes)}
        {renderRoutes("mother", "MOTHER", motherRoutes)}
        {renderRoutes("clinic", "CLINIC", clinicRoutes)}
        {renderRoutes("nurse", "NURSE", nurseRoutes)}
        {renderRoutes("family", "FAMILY", familyRoutes)}
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
