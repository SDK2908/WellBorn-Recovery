
import React from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import AppointmentManager from "../../components/AppointmentManager";

function Appointments() {

    return (

        <DashboardLayout>

            <AppointmentManager role="DOCTOR" />

        </DashboardLayout>

    );
}

export default Appointments;
