# WellBorn Recovery

### A Clinic-Based Postpartum Recovery Management System

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-Backend-6DB33F?logo=springboot)
![Java](https://img.shields.io/badge/Java-17-orange)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![JWT](https://img.shields.io/badge/JWT-Authentication-purple)
![Status](https://img.shields.io/badge/Status-Deployment_in_Progress-yellow)

## 📖 About the Project

**WellBorn Recovery** is a full-stack healthcare web application designed to support mothers throughout their postpartum recovery journey.

The platform connects mothers, doctors, nurses, clinic administrators and family members through a centralized recovery management system. It enables structured health monitoring, personalized care plans, appointment management, medication tracking and consent-based family involvement.

The system aims to improve continuity of postpartum care by helping healthcare professionals identify potential recovery concerns and coordinate timely follow-up.

## 🎯 Project Objectives

- Digitize postpartum recovery monitoring.
- Improve communication between mothers and healthcare professionals.
- Identify potential recovery concerns through rule-based screening.
- Support personalized recovery care plans.
- Enable coordinated clinical follow-up.
- Promote informed and consent-based family involvement.
- Protect sensitive health information through role-based access control.

## 👥 User Roles

| Role | Responsibilities |
|---|---|
| Clinic Administrator | Clinic management, staff management, patient enrollment, nurse assignments, reports and alert oversight |
| Doctor | Patient assessments, care plans, prescriptions, appointments and clinical alert resolution |
| Nurse | Assigned patient monitoring, recovery check-in review and alert acknowledgment |
| Mother | Daily recovery check-ins, medication tracking, care plans, appointments, nutrition and family consent |
| Family Member | Consent-authorized access to selected appointments and recovery care plans |

## ✨ Key Features

### 🏥 Clinic Management

- Clinic dashboard and operational metrics
- Doctor and nurse management
- Mother enrollment
- Nurse-patient assignments
- Clinic settings
- Operational reports
- Recovery alert oversight

### 👩‍⚕️ Doctor Portal

- Assigned patient management
- Recovery check-in monitoring
- Clinical recovery assessments
- Personalized care plans
- Medication prescriptions
- Appointment scheduling
- Red flag alert management
- Clinical reports and visualizations

### 🩺 Nurse Portal

- Assigned patient dashboard
- Patient recovery monitoring
- Recovery check-in history
- Potential recovery concern identification
- Clinical alert acknowledgment

### 🤱 Mother Portal

- Personalized recovery dashboard
- Daily recovery check-ins
- Pain, sleep, mood, bleeding and temperature tracking
- Recovery history and visualizations
- Care plan access
- Medication adherence tracking
- Appointment tracking
- Health education resources
- Nutrition information and food search
- Family access and consent management

### 👨‍👩‍👧 Family Portal

- Consent-based dashboard
- Authorized appointment access
- Authorized recovery care plan access
- Restricted access to sensitive clinical information

### 🚨 Red Flag Alert System

The application includes a rule-based recovery screening mechanism that identifies potential concerns from submitted recovery check-ins.

- Severe pain screening
- Elevated temperature screening
- Heavy bleeding screening
- Low sleep duration screening
- Very low mood screening
- Severity classification
- Scheduled escalation of overdue alerts
- Clinical acknowledgment and resolution
- Alert activity history

The alert lifecycle includes:

**OPEN → ACKNOWLEDGED → ESCALATED → RESOLVED**

Critical alerts may be escalated immediately. The lifecycle supports alternative transitions depending on severity and clinical action.

### 🔐 Security and Privacy

- JWT-based authentication
- BCrypt password hashing
- Role-based authorization
- Patient-specific access restrictions
- Clinic-specific data access
- Nurse assignment-based access
- Consent-based family access
- Family consent revocation
- Protected REST API endpoints
- Environment-based secret configuration
- Alert activity records

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML5, CSS3 |
| Backend | Java 17, Spring Boot, Spring MVC |
| Database | PostgreSQL 16 |
| ORM | Spring Data JPA, Hibernate |
| Authentication | Spring Security, JWT, BCrypt |
| API Architecture | REST APIs |
| Routing | React Router |
| Data Visualization | Recharts |
| Build Tools | Gradle, npm |
| Version Control | Git, GitHub |
| Development Tools | IntelliJ IDEA, Visual Studio Code, pgAdmin |

### External Integrations

- USDA FoodData Central — nutrition information
- MedlinePlus — health education resources
- YouTube Data API — educational videos
- News API — health-related articles
- Resend — email integration

Some integrations require separately configured API credentials.

## 🏗️ System Architecture

```text
          USERS
            |
  +-------------------+
  |  React Frontend   |
  |  Role-Based UI    |
  +-------------------+
            |
      REST API / JWT
            |
  +-------------------+
  | Spring Boot API   |
  | Spring Security   |
  | Business Logic    |
  +-------------------+
       |          |
       |          +---- External APIs
       |
  +-------------------+
  |    PostgreSQL     |
  |     Database      |
  +-------------------+
```

The application follows a layered architecture consisting of presentation, controller, service, repository and persistence layers.

## 📂 Project Structure

```text
WellBorn-Recovery/
|
|-- backend/
|   |-- src/
|   |   |-- main/
|   |   |   |-- java/
|   |   |   |   |-- config/
|   |   |   |   |-- controller/
|   |   |   |   |-- dto/
|   |   |   |   |-- entity/
|   |   |   |   |-- repository/
|   |   |   |   |-- security/
|   |   |   |   |-- service/
|   |   |   |-- resources/
|   |   |       |-- application.properties
|   |   |-- test/
|   |-- gradle/
|   |-- build.gradle
|   |-- gradlew
|   |-- settings.gradle
|
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- api/
|   |   |-- components/
|   |   |-- layouts/
|   |   |-- pages/
|   |   |   |-- clinic/
|   |   |   |-- doctor/
|   |   |   |-- nurse/
|   |   |   |-- mother/
|   |   |   |-- family/
|   |   |-- routes/
|   |   |-- App.js
|   |   |-- index.js
|   |-- package.json
|   |-- package-lock.json
|
|-- WellBorn_Recovery_SRS.pages
|-- WellBorn_Recovery-WorkFlow.png
|-- .gitignore
|-- README.md
```

## 🔄 Application Workflow

![WellBorn Recovery Workflow](./WellBorn_Recovery-WorkFlow.png)

The recovery workflow connects clinic enrollment, clinical assessment, daily recovery monitoring, care planning, alert management and family support.

## 🚀 Getting Started

### Prerequisites

- Java Development Kit 17
- Node.js and npm
- PostgreSQL 16
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/SDK2908/WellBorn-Recovery.git
cd WellBorn-Recovery
```

### 2. Configure PostgreSQL

Create a PostgreSQL database:

```sql
CREATE DATABASE wellborn_recovery;
```

### 3. Configure the Backend

```bash
cd backend
```

Create an `application-local.properties` file inside the backend root directory.

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/wellborn_recovery
DB_USERNAME=postgres
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_jwt_secret

USDA_API_KEY=your_usda_api_key
YOUTUBE_API_KEY=your_youtube_api_key
NEWS_API_KEY=your_news_api_key
RESEND_API_KEY=your_resend_api_key
DOCTOR_ALERT_EMAIL=your_configured_email
```

Use a securely generated JWT secret of at least 32 bytes.

Never commit actual credentials or local configuration files to GitHub.

### 4. Start the Backend

```bash
chmod +x gradlew
./gradlew bootRun
```

Backend URL:

```text
http://localhost:8080
```

### 5. Start the Frontend

Open another terminal from the repository root:

```bash
cd frontend
npm ci
npm start
```

Frontend URL:

```text
http://localhost:3000
```

The application requires appropriately provisioned user accounts and associated role profiles. A fresh database does not automatically contain demonstration accounts.

## 🌐 Deployment

The proposed cloud deployment architecture is:

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |

**Deployment status:** In progress.

Live application links will be added after successful deployment and integration testing.

## 📊 Development Status

- [x] Project requirements and system design
- [x] Database and backend development
- [x] Authentication and role-based authorization
- [x] Clinic management module
- [x] Doctor portal
- [x] Nurse portal
- [x] Mother portal
- [x] Family portal
- [x] Consent management
- [x] Red flag alerts and escalation
- [x] Dashboard and reporting interfaces
- [x] Frontend and backend integration
- [x] GitHub source code management
- [ ] Cloud database deployment
- [ ] Backend deployment
- [ ] Frontend deployment
- [ ] Final cloud integration and regression testing

## 🔮 Future Enhancements

- Real-time push notifications
- Mobile application support
- Multilingual accessibility
- Teleconsultation integration
- Wearable health device integration
- Advanced recovery analytics
- Enhanced clinical reporting
- Secure password recovery and account verification
- Automated testing and CI/CD pipelines
- Clinically validated recovery screening protocols
- Enhanced audit logging and data protection

## 📚 Project Documentation

- [Software Requirements Specification](./WellBorn_Recovery_SRS.pages)
- [Application Workflow](./WellBorn_Recovery-WorkFlow.png)

## ⚠️ Disclaimer

WellBorn Recovery is an academic healthcare software prototype.

It is not a medical diagnostic tool, a substitute for professional medical advice or an emergency response system. Recovery screening rules require clinical validation before real-world use.

The application should be demonstrated using synthetic patient data. Production healthcare use would require additional security, privacy, regulatory and clinical validation.

## 👩‍💻 Developer

**Samyuktha Dheepthi K**

Full-Stack Application Development | Healthcare Technology

GitHub: [@SDK2908](https://github.com/SDK2908)

---

### 🌷 Supporting mothers. Connecting caregivers. Improving recovery.

**WellBorn Recovery — Because postpartum care matters.**
