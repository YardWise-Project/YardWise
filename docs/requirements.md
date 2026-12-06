# Requirements

## Problem statement
Gardeners often struggle to keep track of their plants and watering schedules, especially when managing multiple gardens. Yardwise is a web app that centralizes garden information and helps users stay on top of plant care.

## Functional requirements
Priority labels use MoSCoW: product necessity, not build order.

- **FR-1 (Must):** Users can create, edit, and delete properties and associated projects. Acceptance: created and edited properties and projects retain their saved values after refreshing or reopening the web app, and deleted records no longer appear.
- **FR-2 (Must):** Users can search for plants using a third-party plant information API or an application-local plant database and add them to their projects. Acceptance: plant information and available watering recommendations are retrieved when a plant is added.
- **FR-3 (Must):** Retrieved plant information is stored in Yardwise's cloud database. Acceptance: saved plants can be accessed without requesting their information from an external source again.
- **FR-4 (Must):** Users can view, edit, and remove plants within their projects. Acceptance: changes are saved and displayed in the correct project.
- **FR-5 (Must):** Users can track watering schedules based on retrieved plant recommendations. Acceptance: the next watering date is calculated using the last watered date and applicable watering interval.
- **FR-6 (Must):** Users can mark plants as watered. Acceptance: the last watered date is recorded and the next watering date updates.
- **FR-7 (Must):** The web app communicates with Yardwise's backend API to manage user data. Acceptance: create, read, update, and delete requests successfully persist data in the cloud database.
- **FR-8 (Should):** Users can view upcoming and overdue watering tasks. Acceptance: plants are correctly categorized based on their watering schedules.
- **FR-9 (Must):** Users can opt in to or out of daily watering reminders. Acceptance: users who enable reminders receive daily reminders for scheduled watering tasks, and users who disable reminders do not.

## Non-functional requirements
- **NFR-1 (Must):** Property, project, garden, plant, and watering data is stored in a cloud-hosted database and persists across sessions. Acceptance: saved records remain available after signing out and signing back in.
- **NFR-2 (Must):** Users can only access and modify their own property, project, garden, and plant care data. Acceptance: authorization tests verify that a second user cannot read or modify another user’s records.
- **NFR-3 (Should):** Common API requests complete within 2 seconds under normal operating conditions. Acceptance: measure elapsed response time for representative garden and plant API requests using typical test data; each measured request completes within 2 seconds.
- **NFR-4 (Must):** Frontend-to-backend communication uses HTTPS in deployed environments. Acceptance: browser network inspection confirms deployed API requests use HTTPS.
- **NFR-5 (Must):** Yardwise is accessible through a stable, publicly available production URL. Acceptance: external users can access the deployed web application without assistance from the development team.

## Design Constraints
- **C-1:** Yardwise is a web application with a separate backend API.
- **C-2:** The backend manages all database operations; the frontend does not connect directly to the database.
- **C-3:** Plant information and watering recommendations originate from a third-party plant API or an application-local plant database.
- **C-4:** Plant information is stored in Yardwise's cloud database when a user adds a plant.

## Constraints
- **C-5:** Available plant information and watering recommendations are limited by the data provided by the selected plant information source.
- **C-6:** If a third-party plant API is used, usage is subject to provider-defined rate limits and service availability.
- **C-7:** Cloud hosting and database usage are subject to provider-defined resource limits.
- **C-8:** Project development and delivery must follow the capstone course timeline.

## Success metrics

The following proposed success metrics align with the Definition of Shipped v0 and are pending team and mentor agreement.

| Metric | Target | Measurement method | Instrumentation live by |
| --- | --- | --- | --- |
| External user adoption | At least 10 unique external users independently use Yardwise to manage their gardens or plants. | Application usage-event tracking that excludes development team and test accounts. | Before winter real-user sessions. |
| Core workflow completion | At least 80% of external test participants independently create a garden, add a plant, and manage its watering schedule. | Structured usability testing and task-completion records. | First winter real-user session. |
| User satisfaction | Average satisfaction rating of at least 4 out of 5. | Post-use survey of external users. | First winter real-user session. |

### Release acceptance criteria
- All Must acceptance criteria pass before MVP release.
- Plant information is successfully retrieved from the selected data source and stored when a plant is added.
- User data persists after refreshing and signing back into the app.
- Users cannot access another user's data in authorization tests.

## Non-goals
- Weather-based watering recommendations.
- AI plant identification.
- Automatic irrigation systems.
- Social or shared garden features.

## Open questions
- Will plant information come from a third-party API or an application-local plant database?
- What authentication method will users use?
- Should users be able to override recommended watering intervals?
- How should the app handle unavailable or incomplete plant information?
- How will daily watering reminders be delivered?
- How will external user activity be tracked while minimizing personal data collection?
- How will gardens be organized within properties and projects?

---

*This document evolves with Yardwise. Git history serves as the change log.*
