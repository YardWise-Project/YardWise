# Design

## Overview

YardWise is a gardening and landscaping application designed to help users manage their yards, organize landscaping projects, track materials and expenses, receive plant recommendations, and schedule routine maintenance.

The system consists of a React front end, a Node.js API, and a PostgreSQL database. Users will be able to create accounts, register properties, plan landscaping projects, manage tasks, upload photos, and monitor yard maintenance activities.

## Current Implementation

The current walking skeleton consists of a React frontend, a Node.js and Express backend API, and a Supabase PostgreSQL database.

The application currently supports authenticated project management through GET, POST, PATCH, and DELETE requests. Plant API endpoints are initialized, but plant database integration remains under development.

The nine core database tables have been created in Supabase. The remaining application features described in this document represent planned functionality unless otherwise identified as implemented.

## Architecture

The current architecture consists of the React frontend, Express backend API, and Supabase PostgreSQL database. The component responsibilities below describe both current and planned functionality.

- **Web App (React):** Provides the user interface for managing properties, landscaping projects, task checklists, materials, plant recommendations, photos, and maintenance reminders.
- **API (Node.js, Express):** Handles user authentication, property management, project operations, task tracking, cost calculations, plant recommendations, and maintenance reminder logic.
- **Database (PostgreSQL):** Stores user accounts, properties, projects, project tasks, materials, plants, plant recommendations, photos, and maintenance reminders.
- **Image Storage:** Stores uploaded yard and landscaping project images. The database maintains references to these images through URLs.
- **Notification Service:** Supports scheduled maintenance reminders and future notification functionality.

The React application communicates with the Node.js API, which processes requests, and interacts with the PostgreSQL database.

### System Architecture

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B <-->|REST API / JSON| C[Node.js / Express API]
    C <-->|Database Operations| D[Supabase PostgreSQL]
```

## Interfaces

### Current API Interfaces

The Express backend exposes REST API endpoints that accept and return JSON.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Returns the backend health status and confirmation message. |
| GET | `/api/projects` | Retrieves all projects belonging to the authenticated user. |
| GET | `/api/projects/:id` | Retrieves a specific project belonging to the authenticated user. |
| POST | `/api/projects` | Creates a project using the JSON request body and authenticated user's ID. |
| PATCH | `/api/projects/:id` | Updates an existing project using the JSON request body. |
| DELETE | `/api/projects/:id` | Deletes a project belonging to the authenticated user. |
| GET | `/api/plants` | Returns a placeholder plant API response. |
| GET | `/api/plants/:plantId` | Returns a placeholder response containing the requested plant ID. |

Project endpoints require authentication and use the authenticated user's ID to associate and filter database records.

Project creation requires a title according to the current database schema. Requests targeting an individual project require its ID. POST and PATCH requests accept JSON request bodies containing project fields.

Successful project operations return HTTP status 200 and the corresponding database records.

Unmatched requests and project operations that return no data receive HTTP status 404 with a JSON error response.

Plant database integration, plant search, filtering, and detailed plant information retrieval remain under development.

### Planned Interfaces

- REST API using JSON for communication between the React front end and Node.js back end.
- API endpoints will support user management, property registration, landscaping projects, tasks, materials, plant recommendations, photos, and maintenance reminders.
- Users can create, retrieve, update, and delete their properties and landscaping projects.
- Project tasks can be updated to track progress and completion dates.
- Material records allow users to estimate landscaping expenses and track purchased supplies.
- Plant recommendations use property characteristics, including hardiness zone, sunlight level, and soil type, alongside plant information.
- Photo upload functionality stores image references associated with users, properties, or projects.
- Maintenance reminders allow users to track recurring gardening activities.

The API will validate incoming requests and enforce user access permissions to prevent unauthorized changes to another user's data.

## Data

Supabase PostgreSQL serves as the primary relational database.

### Current Data Model

The current Supabase PostgreSQL database contains nine core tables, described below. The walking skeleton supports project management through the backend API.

The database schema will continue to evolve as additional application features are implemented.

### Data Model

The current YardWise database defines nine core entities:

- **Users:** Stores user account information, including unique identifiers, email addresses, and full names.
- **Properties:** Stores yard information, including location, hardiness zone, yard size, sunlight exposure, and soil type. Each property belongs to a user.
- **Projects:** Stores landscaping project details, including title, description, project type, status, budget, estimated cost, priority, and project dates. Projects can reference a property and user.
- **Project_tasks:** Stores project checklists and milestones, including task descriptions, statuses, due dates, and completion timestamps. Tasks can reference a project.
- **Materials:** Stores landscaping supplies, quantities, units, estimated costs, and purchase status. Each material belongs to a project.
- **Plants:** Stores reusable plant information, including common and scientific names, hardiness zones, sunlight and water requirements, maintenance levels, and environmental characteristics.
- **Plant_recommendations:** Connects recommended plants to properties and landscaping projects. Each recommendation can include an explanation of why the plant is suitable.
- **Photos:** Stores image URLs, captions, and photo types associated with users, properties, or projects.
- **Maintenance_reminders:** Stores recurring gardening and landscaping maintenance schedules, including reminder type, frequency, due dates, completion dates, and active status.

The data model uses primary keys and reference fields to represent relationships.

In the current data model, all core entities use UUID primary keys. User email addresses must be unique, and required fields such as project titles, task titles, material names, photo URLs, and reminder titles cannot be null.

Two additional tables are identified for possible future development:

- **Weather_logs:** Stores property-specific weather information, including forecast dates, temperatures, and precipitation data.
- **Notifications:** Stores notification information associated with users and optionally maintenance reminders.

These future tables are not required for the initial implementation.

## Deployment

- The React front end will be deployed through a web hosting service.
- The Node.js and Express API will run on a server or cloud hosting platform.
- Supabase PostgreSQL provides persistent storage for application data.
- Uploaded photos will be stored through an image or object storage service, with their URLs saved in PostgreSQL.
- Environment variables will manage database credentials, authentication secrets, and external service configurations.
- Development, testing, and production environments will be separated to support reliable updates.
- Database migrations will manage changes to the YardWise data structure.
- Deployment procedures will include backups and rollback options to reduce the risk of data loss or application downtime.
- Changes involving database schemas, authentication, migrations, or deployment require teammate review and testing in a non-production environment before reaching production. Staging and rollback procedures are documented in [README.md](../README.md).
- **Production Target for Fall:** Our walking skeleton will handle basic requests to our backend API and these requests will be handled using a basic frontend web application. An example of this would be a user wanting to create a project (garden) and adding a plant to it. The types of requests handled will be GET, POST, PATCH, DELETE on these, and when requested, the web app can display accurately a user’s information about their projects that has been retrieved.
- **Current Deployment Status:** The walking skeleton operates in a local development environment. The backend API supports authenticated GET, POST, PATCH, and DELETE requests for managing projects. Plant API endpoints currently return placeholder responses. Production hosting has not yet been configured, and the application is not currently accessible through a production URL.

## Open Questions

- How will user registration and login be completed using Supabase Auth?
- Which hosting platform should be selected for the React frontend and Node.js API?
- Will the proposed Supabase Storage service meet the requirements for uploaded property and project photos?
- Will plant information and watering recommendations come from a third-party plant information API or an application-local plant database?
- Should plant recommendations initially use rule-based matching with hardiness zones and sunlight requirements?
- Should maintenance reminders initially appear only inside the application, or should email notifications also be supported?
- How will plant information be populated and maintained in the Plants table?
- How will gardens be organized within properties and projects?
- Should weather information be integrated into the initial application or added in a later release?

## Deferred Decisions

- **Weather integration:** Weather forecasting and historical weather records will be considered in a future release using the optional Weather_logs table.
- **Notification history:** A dedicated Notifications table may be implemented when the application requires stored notification records and delivery tracking.
- **Advanced plant recommendations:** Initial recommendations can use stored plant characteristics and property conditions. More advanced recommendation algorithms may be introduced later.
- **Automated maintenance scheduling:** Basic recurring reminders will be supported initially, with more advanced scheduling and notification automation considered as the application grows.
- **Additional landscaping features:** Features such as interactive yard design, advanced cost analytics, and third-party landscaping service integrations may be evaluated for future development.