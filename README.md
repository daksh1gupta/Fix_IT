
# FixIt – AI-Powered Issue Reporting and Resolution System

**Report. Resolve. Improve.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## About the Project

FixIt is an intelligent issue reporting and resolution management
system designed for educational institutions.

The platform provides a centralized environment where students can
report campus-related issues, administrators can manage complaints,
and maintenance staff can work towards resolving them efficiently.

The project aims to improve communication, transparency,
accountability, and the overall campus maintenance experience.

## Problem Statement

Educational institutions frequently face maintenance issues related
to electricity, water supply, internet connectivity, cleanliness,
and infrastructure.

Traditional complaint management processes may result in delayed
responses, limited status visibility, and repeated unresolved issues.

FixIt aims to address these challenges through a centralized
complaint management platform with planned AI-assisted capabilities.

## Project Objectives

- Simplify campus issue reporting.
- Improve communication between students and administration.
- Provide transparent complaint status tracking.
- Enable efficient task assignment and management.
- Identify recurring campus maintenance issues.
- Improve accountability through student-verified resolution.

## User Roles

### Student Portal

- User registration and login.
- Personalized dashboard.
- Submit campus-related complaints.
- Upload supporting images.
- Track complaint status.
- View complaint history.
- Confirm or reopen resolved complaints.
- Manage profile and notifications.

### Administrator Portal

- Monitor campus complaints.
- Review and categorize reported issues.
- Set complaint priorities.
- Assign tasks to maintenance staff.
- Monitor resolution deadlines.
- View staff workload and performance.
- Explore simulated AI insights.
- Access analytics and reports.

### Maintenance Staff Portal

- View assigned maintenance tasks.
- Accept and manage assigned complaints.
- Update work progress.
- Add resolution notes.
- Upload resolution proof.
- Mark complaints as resolved.
- View completed tasks.

## Planned AI Capabilities

- Automatic complaint categorization.
- Intelligent priority recommendations.
- Similar complaint identification.
- Recurring issue detection.
- Campus maintenance trend analysis.
- Preventive maintenance recommendations.

AI capabilities are currently represented through simulated
frontend functionality. Actual AI integration is planned
for a future development phase.

## Complaint Management Workflow

```mermaid
flowchart TD
    A[Student Reports an Issue] --> B[Administrator Reviews Complaint]
    B --> C[Complaint Assigned to Staff]
    C --> D[Staff Works on the Issue]
    D --> E[Staff Submits Resolution Proof]
    E --> F[Student Verifies Resolution]
    F --> G{Issue Resolved?}
    G -->|Yes| H[Complaint Closed]
    G -->|No| I[Complaint Reopened]
    I --> B
```

## Complaint Categories

- Wi-Fi and Internet
- Electricity
- Water Supply
- Cleanliness
- Hostel Maintenance
- Classroom Maintenance
- Infrastructure
- Other

## Technology Stack

### Current Frontend Technologies

| Technology | Purpose |
|------------|---------|
| React.js | User interface development |
| TypeScript | Type-safe application development |
| Tailwind CSS | Styling and responsive design |
| TanStack Router | Application routing |
| TanStack Start | Application framework |
| TanStack Query | Data state management |
| Vite | Development and build tooling |
| Radix UI | Accessible UI components |
| Lucide React | Icons |
| Recharts | Charts and data visualization |
| LocalStorage | Frontend demonstration data persistence |
| Vitest | Frontend testing |
| ESLint | Code quality and linting |
| Prettier | Code formatting |
| Git and GitHub | Version control and collaboration |

### Planned Backend and AI Technologies

| Technology | Purpose |
|------------|---------|
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| MongoDB | Database management |
| Python | AI and machine learning development |
| Natural Language Processing (NLP) | Complaint analysis and classification |

Backend, database, and AI technologies are planned for future
development phases. The final AI models and libraries will be
selected according to project requirements.

## Project Structure

The project follows a modular repository structure to separate
different development responsibilities and support future
integration, scalability, and team collaboration.

```text
Fix_IT/
│
├── Frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── fixit/
│   │   │   └── ui/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── routes/
│   │   ├── test/
│   │   ├── routeTree.gen.ts
│   │   ├── router.tsx
│   │   ├── server.ts
│   │   ├── start.ts
│   │   └── styles.css
│   ├── .prettierignore
│   ├── .prettierrc
│   ├── components.json
│   ├── eslint.config.js
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── vitest.config.ts
│
├── Backend/
│   └── .gitkeep
│
├── AI/
│   └── .gitkeep
│
├── Security/
│   └── .gitkeep
│
├── ui-ux/
│   └── .gitkeep
│
├── docs/
│   └── .gitkeep
│
├── .gitignore
├── AGENTS.md
├── LICENSE
├── roadmap.md
└── README.md
```

### Directory Overview

| Directory | Purpose | Status |
|-----------|---------|--------|
| Frontend | User interfaces, dashboards, routing, and client-side functionality | Under Development |
| Backend | REST APIs, business logic, authentication, and database integration | Planned |
| AI | Complaint classification, priority recommendations, and intelligent analysis | Planned |
| Security | Security planning, testing resources, and documentation | Planned |
| ui-ux | Interface designs, wireframes, prototypes, and design resources | Reserved |
| docs | Project reports, architecture diagrams, and technical documentation | Reserved |

### Database Organization

MongoDB integration is planned as part of the Backend module.

Database configuration, connection logic, schemas, and models
will be maintained within the Backend directory. A separate
database directory is not required.

## Installation and Setup

### Prerequisites

Ensure the following tools are installed on your system:

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

### Step 1: Clone the Repository

```bash
git clone https://github.com/daksh1gupta/Fix_IT.git
```

### Step 2: Navigate to the Project Directory

```bash
cd Fix_IT
```

### Step 3: Navigate to the Frontend Directory

```bash
cd Frontend
```

### Step 4: Install Dependencies

```bash
npm ci
```

### Step 5: Start the Development Server

```bash
npm run dev
```

Open the localhost URL displayed in the terminal.

The current development server is configured to run at:

```text
http://localhost:8080
```

### Step 6: Build the Application

To generate a production build, run:

```bash
npm run build
```

### Important Notes

- All frontend-related npm commands must be executed from
  the Frontend directory.
- The node_modules and dist directories are excluded from
  version control.
- The Backend, AI, Security, ui-ux, and docs directories are
  reserved for future development and documentation.
- No backend server or database configuration is required
  to run the current frontend prototype.

## Development Roadmap

### Phase 1 - Planning and Design

- Requirement analysis.
- System architecture planning.
- User interface design.
- Complaint management workflow design.

### Phase 2 - Frontend Development

- Authentication interfaces.
- Role selection.
- Student portal.
- Administrator portal.
- Maintenance staff portal.
- Simulated complaint management workflows.
- Responsive user interface development.
- Modular project organization.
- Frontend testing and UI improvements.

### Phase 3 - Backend Development

- REST API development.
- MongoDB database integration.
- Secure authentication.
- Role-based authorization.
- Complaint and task management APIs.
- Frontend and backend integration.

### Phase 4 - AI Integration

- Complaint classification.
- Priority recommendation.
- Recurring issue detection.
- Intelligent analytics.
- AI-assisted complaint management.

### Phase 5 - Testing and Deployment

- System integration.
- Functional testing.
- Performance optimization.
- Security testing.
- Bug fixing.
- Deployment and documentation.

## Current Development Status

The project is currently in the frontend development phase.

The initial frontend prototype has been developed with
authentication interfaces, role-based dashboards, complaint
management workflows, and simulated AI insights.

The repository has been successfully reorganized into separate
modules to support future backend development, AI integration,
security implementation, UI/UX improvements, and documentation.

The reorganized project structure has been tested locally
and successfully synchronized with the GitHub repository.

Authentication, complaint management, role-based workflows,
and AI insights are currently demonstrated using simulated
data and browser-based storage.

### Progress Overview

| Module | Status |
|--------|--------|
| Project Planning | Completed |
| Initial Frontend Prototype | Completed |
| Project Restructuring | Completed |
| Frontend Production Build | Successfully Verified |
| Frontend Functional Testing | Initial Testing Completed |
| Frontend Improvements | In Progress |
| MIT License | Added |
| Backend Development | Planned |
| Database Integration | Planned |
| AI Integration | Planned |
| Security Implementation | Planned |
| System Integration | Planned |
| Final Deployment | Planned |

The current prototype does not provide production-level
authentication, backend services, database connectivity,
or actual AI processing.

## Project Team

| Name | Role |
|------|------|
| Daksh Gupta | Project Team Leader |
| Digvijay Singh | Project Team Member |
| Akanksha Varshney | Project Team Member |
| Muskan Sharma | Project Team Member |
| Riya Sen Gupta | Project Team Member |

## Institution

**GLA University, Mathura**

Bachelor of Technology in Computer Science and Engineering

## Future Scope

- Real-time complaint notifications.
- Secure database integration.
- AI-powered complaint analysis.
- Automated deadline reminders.
- Advanced administrative analytics.
- Multi-institution support.
- Improved accessibility and user experience.
- Scalable complaint management infrastructure.

## License

This project is licensed under the MIT License.

Permission is granted to use, copy, modify, and distribute
the software in accordance with the terms of the MIT License.

See the [LICENSE](LICENSE) file for complete license terms
and conditions.

**Copyright (c) 2026 Daksh Gupta**

---

**FixIt — Report. Resolve. Improve.**
