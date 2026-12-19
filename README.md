## 1. Project Overview

OpsPilot AI is an intelligent DevOps monitoring, incident management and automation platform designed to help development and operations teams manage system incidents efficiently.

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

### 4.2 Project Folder Structure

### 4.3 Important Files and Their Responsibilities









