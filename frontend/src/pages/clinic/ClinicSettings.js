import React,
{
useState,
useEffect
}
from "react";

import DashboardLayout
from "../../layouts/DashboardLayout";

import {
apiFetch
}
from "../../api/api";

function ClinicSettings(){

const [clinic,
setClinic]=
useState(null);

useEffect(()=>{

loadClinic();

},[]);

const loadClinic=
async()=>{

const data=
await apiFetch(
"/clinic/me"
);

setClinic(data);

};

if(!clinic){

return(
<DashboardLayout>
Loading...
</DashboardLayout>
);
}

return(

<DashboardLayout>

<h1>
Clinic Settings
</h1>

<p>
Name:
{clinic.clinicName}
</p>

<p>
Email:
{clinic.email}
</p>

<p>
Phone:
{clinic.phoneNumber}
</p>

<p>
Address:
{clinic.address}
</p>

<p>
License:
{clinic.licenseNumber}
</p>

<p>
Type:
{clinic.hospitalType}
</p>

<p>
Program:
{clinic.programWeeks}
weeks
</p>

<p>
Status:
{clinic.status}
</p>

<p>
Go Live:
{clinic.goLive
? "Yes"
: "No"}
</p>

</DashboardLayout>

);

}

export default
ClinicSettings;