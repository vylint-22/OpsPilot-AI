## 1. Project Overview

OpsPilot AI is an intelligent DevOps monitoring, incident management and automation platform designed to help development and operations teams manage system incidents efficiently.

OpsPilot AI is an AI-powered DevOps platform that helps teams detect, track and manage technical problems in their applications and services. It monitors incidents, identifies their severity, sends automatic alerts through Slack, supports incident escalation and resolution, and generates daily incident summaries. This helps teams respond to problems faster, reduce manual work and keep their systems running smoothly.

The platform provides a central dashboard where users can view incident statistics, monitor system connectivity and track incident activity.

The dashboard displays:

- **Total Incidents:** Shows the total number of recorded incidents.
- **Open Incidents:** Displays incidents that are waiting for action.
- **Critical Incidents:** Highlights unresolved critical incidents.
- **Resolved Incidents:** Shows successfully resolved incidents.
- **Incident Activity:** Displays incident creation activity over time.
- **System Connectivity:** Shows the connection status of the backend API and MongoDB Atlas.

The platform also provides separate pages for managing incidents, services, monitoring and automation.
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 28 48 PM" src="https://github.com/user-attachments/assets/210d26e7-f907-4790-8c88-72f44cafd726" />
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 29 05 PM" src="https://github.com/user-attachments/assets/7331ef1d-1a65-43aa-a32f-b681b410e656" />
### Incident Management

The Incident Management page allows users to view, search, filter and manage infrastructure incidents from one place.

Key features include:

- **Incident Summary:** Displays total, open and resolved incidents.
- **Search Incidents:** Helps users find incidents using relevant details.
- **Severity Filter:** Allows users to filter incidents by severity.
- **Status Filter:** Helps users view incidents based on their current status.
- **Incident Records:** Displays service names, incident IDs, severity, status and assigned teams.
- **Manage Action:** Allows users to open an incident and perform management actions such as escalation and resolution.

This page helps operations teams identify important incidents and take appropriate action.
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 29 49 PM" src="https://github.com/user-attachments/assets/32bcae8f-6bd0-465f-9215-5cac41c5abf5" />
### Service Management

The Service Management page helps operations teams monitor the health of different infrastructure services and identify services that may need attention.

Key features include:

- **Total Services:** Displays the total number of registered services.
- **Healthy Services:** Shows services operating within acceptable conditions.
- **Critical Services:** Highlights services experiencing serious issues.
- **Search Services:** Helps users find a particular service.
- **Infrastructure Services:** Displays service name, environment, error rate, threshold, incident count, assigned team and health status.

The error rate and threshold help teams identify services that may be experiencing performance problems. This makes it easier to detect potential issues and take action before they affect business operations.
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 30 25 PM" src="https://github.com/user-attachments/assets/30747490-0786-4177-9969-7deedc206795" />
### Infrastructure Monitoring

The Infrastructure Monitoring page helps operations teams track service performance, identify abnormal error rates and monitor active incidents.

Key features include:

- **Monitored Services:** Displays the total number of services being monitored.
- **Active Incidents:** Shows the number of incidents that are currently open.
- **Critical Incidents:** Displays incidents that require urgent attention.
- **Threshold Breaches:** Shows how many services have crossed their configured error rate thresholds.
- **Service Error Rate:** A bar chart comparing service error rates against their configured thresholds.
- **Active Incident Severity:** A pie chart showing the distribution of active incidents by severity.
- **Service Monitoring Status:** Provides additional information about the monitoring condition of individual services.

This page helps teams identify performance problems early and understand which services need immediate investigation.
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 30 57 PM" src="https://github.com/user-attachments/assets/bdd604a9-d63b-424f-af2b-abcda3847405" />
### Automation Center

The Automation Center provides a central place to monitor backend connectivity and view the incident response workflows configured in n8n.

**Key features:**

1. **Backend API:** Displays whether the Express backend is connected.
2. **Database:** Shows the MongoDB connection status.
3. **Total Workflows:** Displays the total number of configured workflows.
4. **Webhook Workflows:** Shows workflows triggered through webhooks.
5. **Scheduled Workflows:** Shows workflows that run automatically based on a schedule.

**Configured workflows:**

- **Incident Detection:** Receives monitoring alerts, validates incidents and sends Slack notifications.
- **Incident Escalation:** Checks unresolved incidents and escalates them based on severity thresholds.
- **Incident Resolution:** Handles incident resolution and sends notifications.
- **Daily Incident Summary:** Generates a scheduled summary of incident activity.

The page helps operations teams understand the automation setup and check the connectivity of important backend services.
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 31 20 PM" src="https://github.com/user-attachments/assets/b7e780b2-6efb-485a-b788-81b5f0f11e62" />
## 2. Project Demo Video


https://github.com/user-attachments/assets/fcb7aacf-5a4e-4886-bf7f-2f9988d48594




### Complete Walkthrough of the OpsPilot AI Platform

## 3. Technology Stack

OpsPilot AI is developed using modern web technologies, backend services and workflow automation tools.

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- Recharts
- React Router
- Lucide React

### Backend
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

### Automation and Integration
- n8n for workflow automation
- Slack for incident notifications
- Webhooks for communication between services

### Development Tools
- Visual Studio Code
- Git and GitHub
- Postman for API testing
- Docker for running n8n locally
- Code0 for AI-assisted development

## 4. Project Architecture

### 4.1 System Architecture
OpsPilot AI follows a client-server architecture. The frontend communicates with the backend through REST APIs. The backend processes incident information and stores records in MongoDB Atlas.

The n8n workflows automate incident detection, escalation, resolution notifications and daily reports. Slack is used to send real-time incident notifications to the operations team.

**System Flow**

1. User interacts with the React dashboard.
2. Frontend sends requests to the Express backend.
3. Backend processes requests and manages incident records.
4. MongoDB Atlas stores incident information.
5. n8n runs automated workflows.
6. Slack sends notifications to the operations team.
### 4.2 Project Folder Structure
The project is organised into two main folders: Backend and Frontend.

**Backend Folder**

Contains the server-side code, API routes, controllers, database models, middleware and automation services.

<img width="292" height="634" alt="Screenshot 2026-12-19 at 3 58 00 PM" src="https://github.com/user-attachments/assets/52632b33-547b-419d-8218-0e59f8fd607b" />


**Frontend Folder**

Contains the user interface, dashboard pages, reusable components, styling and API connection files.

<img width="288" height="575" alt="Screenshot 2026-12-19 at 3 58 29 PM" src="https://github.com/user-attachments/assets/7669fe4c-7a61-4b30-b6fe-043f1662d3be" />

### 4.3 Important Files and Their Responsibilities
The following files are important for the development and operation of OpsPilot AI.

**Backend Files**

| File | Responsibility |
|---|---|
| `index.js` | Starts the backend server and connects routes. |
| `incident.controller.js` | Handles incident creation, updates, escalation and resolution. |
| `incident.routes.js` | Defines incident API endpoints. |
| `incident.model.js` | Defines the incident database structure. |
| `report.controller.js` | Handles incident report generation. |
| `n8n.service.js` | Connects the backend with n8n workflows. |
| `deduplication.service.js` | Prevents duplicate incident records. |
| `validateIncident.js` | Validates incoming incident data. |
| `errorHandler.js` | Handles backend errors. |
| `db.config.js` | Manages MongoDB Atlas connection. |

**Frontend Files**

| File | Responsibility |
|---|---|
| `App.jsx` | Main React application and routing. |
| `Overview.jsx` | Displays the main dashboard. |
| `Incidents.jsx` | Displays and manages incidents. |
| `Services.jsx` | Displays infrastructure service information. |
| `Monitoring.jsx` | Displays monitoring statistics and charts. |
| `Automations.jsx` | Displays automation and connectivity information. |
| `api.js` | Connects the frontend with backend APIs. |
| `App.css` | Contains application styling. |

These files work together to provide incident monitoring, management and automated response.
## 5. Code0 Assisted Development

Code0 was used as an AI-assisted development tool during the development of OpsPilot AI. It helped with understanding requirements, writing code, fixing errors and improving the project.

Instead of writing every part manually, we used prompts to explain the required functionality and received coding assistance.

### 5.1 Prompts and Their Implementation

**Prompt 1: Backend Development**

"Create a Node.js and Express backend for an incident management system with APIs to create, view, update, escalate and resolve incidents."

**What it helped us do:**

It helped us develop the backend API structure and incident management functionality.

**Prompt 2: Database Integration**

"Help me connect MongoDB Atlas with my Express backend and create a Mongoose model for storing incident details."

**What it helped us do:**

It helped us configure the database connection and create the incident data model.

**Prompt 3: Frontend Dashboard**

"Create a React dashboard for a DevOps incident management platform with pages for Overview, Incidents, Services, Monitoring and Automations."

**What it helped us do:**

It helped us build the dashboard layout and individual frontend pages.

**Prompt 4: Error Fixing and Testing**

"Review the incident API code, identify possible errors and help me test the API endpoints."

**What it helped us do:**

It helped us identify coding issues, improve API handling and test backend functionality.
<img width="1440" height="900" alt="Screenshot 2026-12-18 at 10 41 11 AM" src="https://github.com/user-attachments/assets/c81f5c1e-6997-44d2-817a-ef9b762a8a13" />

### 5.2 Independent Verification and Final Outcomes

After receiving assistance from Code0, the generated code and changes were reviewed and tested to verify that they worked as expected.

**Activity 1: Backend API Development**

- **Independent verification:** Tested the incident API endpoints to check incident creation, retrieval, escalation and resolution.
- **Final outcome:** Successfully implemented the incident management APIs.

**Activity 2: MongoDB Integration**

- **Independent verification:** Checked the MongoDB Atlas connection and verified that incident records could be stored and retrieved.
- **Final outcome:** Successfully connected the backend to MongoDB Atlas.

**Activity 3: Frontend Dashboard Development**

- **Independent verification:** Ran the React application and checked the Overview, Incidents, Services, Monitoring and Automations pages.
- **Final outcome:** Developed a functional dashboard connected to the backend APIs.

**Activity 4: Debugging and Testing**

- **Independent verification:** Tested API responses, checked application behaviour and ran the backend automated test suite.
- **Final outcome:** Fixed identified issues and verified that all 14 backend tests passed.

Code0 supported the development process, while testing and verification helped ensure that the implemented features worked correctly.

## 6. n8n Workflows and Slack Integration

OpsPilot AI uses n8n to automate incident management tasks. These workflows reduce manual work and help the operations team respond to incidents faster.

### 6.1 Incident Detection Workflow
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 46 20 PM" src="https://github.com/user-attachments/assets/3ae4b1e3-981a-467d-a7ab-a12f2502d55b" />
This workflow receives monitoring alerts through a webhook, validates the alert details and processes the incident. It also sends a notification to Slack.

### 6.2 Incident Escalation Workflow
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 46 36 PM" src="https://github.com/user-attachments/assets/e31699e8-b101-430c-8d22-cb4ad4dd2e44" />
This workflow helps escalate unresolved incidents based on their severity. It sends escalation details to the operations team through Slack.

### 6.3 Incident Resolution Workflow
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 47 20 PM" src="https://github.com/user-attachments/assets/a96db78e-abd1-4eb8-93ce-6ef9fcb1bb2f" />
This workflow handles incident resolution notifications and informs the operations team when an incident is resolved.

### 6.4 Daily Incident Summary Workflow
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 47 36 PM" src="https://github.com/user-attachments/assets/4a543519-18fa-4bc3-abab-fff382397998" />

This workflow runs on a daily schedule and collects incident information from the backend. It prepares a summary report and sends it to Slack.

### 6.5 Slack Integration
<img width="1440" height="900" alt="Screenshot 2026-12-19 at 3 47 53 PM" src="https://github.com/user-attachments/assets/b678184a-7c6b-4357-a62c-83dd8c95d9bf" />

Slack is integrated with n8n to deliver incident alerts, escalation notifications, resolution updates and daily reports to the `#ops-alerts` channel.

This helps the operations team stay informed about important incidents.

## 7. Real-World Business Examples and Outputs

OpsPilot AI is designed to address common problems faced by companies that manage applications, servers and online services.

### 7.1 Real-World Business Scenario

Consider an e-commerce company that operates an online payment service.

If the payment service starts experiencing a high number of API errors, customers may face failed transactions and payment delays.

Without automated monitoring, the operations team may take time to identify the problem and notify the responsible team.

OpsPilot AI helps address this situation by monitoring incident information and automating the response process.

### 7.2 Incident Detection

**Business Problem:**

A sudden increase in payment failures can affect customer experience and business revenue.

**OpsPilot Solution:**

The system receives an alert when the error rate crosses the configured threshold. It creates an incident and notifies the operations team through Slack.

### 7.3 Incident Escalation

**Business Problem:**

An unresolved critical issue may require immediate attention from senior technical staff.

**OpsPilot Solution:**

The operations team can escalate an incident from HIGH to CRITICAL. The updated severity is saved, and an automated Slack notification is sent.

### 7.4 Incident Resolution

**Business Problem:**

After fixing an issue, team members need to update incident records and inform other stakeholders.

**OpsPilot Solution:**

The team can resolve an incident through the dashboard by providing a resolution summary. The system updates its status and sends a resolution notification.

### 7.5 Daily Incident Summary

**Business Problem:**

Operations teams need a regular overview of incident activity to understand system performance and pending issues.

**OpsPilot Solution:**

The daily summary workflow collects incident information, prepares a report and sends it to the Slack channel.

### 7.6 Project Outputs

The main outputs of OpsPilot AI include:

- Centralised incident monitoring dashboard.
- Incident creation and management.
- Severity escalation and tracking.
- Automated Slack notifications.
- Incident resolution records.
- Daily incident summary reports.
- n8n workflow automation.

These features help companies reduce manual monitoring work, improve incident visibility and support faster incident response.

## 8. Setup and Installation

Follow these steps to set up OpsPilot AI on your local machine.

### 8.1 Prerequisites

Make sure the following tools are installed:

- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code
- Docker Desktop (for running n8n locally)

### 8.2 Clone the Repository

Clone the project from GitHub:

```bash
git clone https://github.com/vylint-22/OpsPilot-AI.git
cd OpsPilot-AI
```

### 8.3 Install Backend Dependencies

Open the terminal and run:

```bash
cd backend
npm install
```

### 8.4 Install Frontend Dependencies

Open another terminal from the project root and run:

```bash
cd frontend
npm install
```

### 8.5 Environment Configuration

Configure the environment variables required by the backend.

Create a `.env` file inside the `backend` folder and add the required settings:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
```

Replace the MongoDB value with your own MongoDB Atlas connection string.

Configure the required n8n webhook URLs and authentication settings using your local environment values.

**Important:** Do not upload real database credentials, API keys or webhook secrets to GitHub.

## 9. Running the Application

After completing the installation and environment configuration, follow these steps to start OpsPilot AI.

### 9.1 Start the Backend Server

Open the first terminal and run:

```bash
cd backend
npm run dev
```

The backend API will run at:

`http://localhost:3000`

### 9.2 Start the Frontend Application

Open a second terminal from the project root and run:

```bash
cd frontend
npm run dev
```

The React application will be available at:

`http://localhost:5173`

Open this URL in your browser to access the OpsPilot AI dashboard.

### 9.3 Start n8n Automation

Start Docker Desktop and make sure the n8n container is running.

Open n8n in your browser:

`http://localhost:5678`

Make sure the required OpsPilot workflows are configured and active.

### 9.4 Access the Application

Once the backend, frontend and required n8n workflows are running, you can:

- View the incident monitoring dashboard.
- Create and manage incidents.
- Monitor infrastructure services.
- Escalate and resolve incidents.
- Receive automated Slack notifications.
- View daily incident summaries.

## 10. Testing and Known Limitations

### 10.1 Testing

OpsPilot AI was tested to verify its main application features and backend functionality.

**Backend Testing**
- Tested incident creation and retrieval APIs.
- Tested incident status updates.
- Tested incident escalation functionality.
- Tested incident resolution functionality.
- Verified MongoDB Atlas connectivity and database operations.
- Tested API responses and error handling.

**Frontend Testing**
- Verified dashboard data and statistics.
- Tested incident search and filtering.
- Checked service and monitoring pages.
- Verified incident escalation and resolution actions.
- Checked frontend communication with backend APIs.

**Automation Testing**
- Tested incident detection workflow.
- Verified escalation notifications through Slack.
- Tested incident resolution notifications.
- Tested the daily incident summary workflow.

**Automated Test Results**

The backend automated test suite completed successfully with 14 passing tests.

### 10.2 Known Limitations

The current version of OpsPilot AI has the following limitations:

- The platform currently focuses on incident monitoring and management rather than complete infrastructure observability.
- Monitoring alerts depend on configured inputs and integrations.
- n8n automation requires the n8n service and configured workflows to be running.
- Slack notifications require a valid Slack integration and configuration.
- The current application is designed as a development project and has not been deployed as a production-grade monitoring service.
- Authentication, role-based access control and advanced security features can be expanded in future versions.

### 10.3 Future Improvements

Potential improvements include:

- Integration with real-time monitoring tools such as Prometheus and Grafana.
- Advanced incident analytics and reporting.
- Role-based access control.
- Cloud deployment and scalable infrastructure.
- AI-assisted incident analysis and resolution recommendations.

These improvements can make OpsPilot AI more suitable for larger production environments.








