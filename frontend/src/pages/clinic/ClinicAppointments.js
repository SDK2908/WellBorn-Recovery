
import React from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import AppointmentManager from "../../components/AppointmentManager";

function ClinicAppointments() {

    return (

        <DashboardLayout>

            <AppointmentManager role="CLINIC" />

        </DashboardLayout>

    );
}

export default ClinicAppointments;
