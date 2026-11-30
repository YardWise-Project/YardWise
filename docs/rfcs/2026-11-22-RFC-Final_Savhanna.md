# RFC: Database Schema Design

Project 64: YardWise

Savhanna Beene  
beenes@oregonstate.edu

| Field | Value |
| --- | --- |
| Author | Savhanna Beene|
| Date | 2026-11-18 |
| Status | Proposed |
| Decision Date | (fill when decided) |
| Deciders | (who agreed to the outcome) |
| Superseded By | 2026-10-25-RFC_Draft_Savhanna.md |

## Problem and Context

YardWise is a landscaping and gardening management application designed to help users plan, organize, and maintain gardens and outdoor improvement projects of different sizes. An important decision is how YardWise should organize its database schema. It needs to manage information about users, properties, landscaping projects, tasks, plants, materials, and project expenses. For example, one property may have multiple projects, and each project may contain multiple tasks and materials. The database needs to maintain these relationships while supporting future features and projects.

YardWise uses Supabase PostgreSQL for its database. The decision is how much of the database structure to plan and finalize before implementing the main project management features.

This is a hard-to-reverse decision because changing table structures and relationships after users enter data may require complicated migrations, updates, and conversions. Poor initial design could lead to duplicate information, inaccurate budgets, missing records, or security problems. Changing database schemas can be time-consuming and may negatively affect existing projects.

We are planning the schema before implementing the main project management features. If the team does nothing, development can continue temporarily, but the database may contain inconsistencies, creating additional integration work later.

## Options

### Option A: Fully Structured Relational Schema

Design the core tables, relationships, constraints, and validation rules before implementation.

Benefits: PostgreSQL can reject invalid relationships and values before they become stored records. This makes the database easier to understand because each table has a defined responsibility.

Costs: Disadvantages include more planning, more structured migrations, and coordinating schema changes across the team. Adding new relationships or changing required fields may mean updating multiple parts of the application. This option would work best if the team already understands the requirements for all planned features. ### Option B: Incremental Relational Schema Begin with essential tables and introduce additional relationships and constraints as features are developed. Instead of designing all tables and relationships upfront, the team would begin with essential tables such as profiles, properties, and projects. Additional tables for tasks, materials, and expenses would be introduced when those features are ready for implementation. Benefits: The main advantage is that the team would spend less time designing database structures for features that may change. Database migrations could introduce new tables and relationships as the application grows. Costs: Adding relationships or constraints later could require modifying existing records and code. The team would also need to coordinate migrations carefully to avoid inconsistencies. This option would work best if the team is still trying to decide which features to add. ### Option C: Hybrid Supabase PostgreSQL Schema This approach would combine planning the primary database relationships first while leaving the option to add additional features later. The team would first define the relationships between users, properties, and projects in Supabase PostgreSQL. We would also establish important constraints and Row Level Security (RLS) policies to protect user information. We would continue adding or modifying tables for features like materials, expenses, and maintenance reminders as those features develop. Benefits: This approach would give the team a clear structure for the most important parts of the database without requiring every feature to be planned in advance. It would also allow us to make changes as the project develops while keeping essential relationships and security rules consistent. Costs: The team would still need to plan and coordinate database changes as new features are introduced. Adding tables or relationships later could require migrations and updates to existing code. There is also a risk that features added later may not fit as expected. This option would work best if the team understands the main relationships but is still deciding how additional features should work. ### Option D: Do Nothing

If we do nothing, the team would continue development without finalizing the database schema. This could cost the team time and resources throughout the project, and communication could get confusing. There may be conflicting expectations about what team members should build.

Benefits: The team could focus on other features for now and avoid spending time on database details that may change.

Costs: The team may overlook requirements or find them more expensive to integrate later. Different members could make conflicting assumptions about how data should be stored. Conflicting code and files could negatively affect documentation and the project workflow. Fixing these issues may require migrations and rework, which could delay completion.

This option would be best if the team wants to work on other aspects of the project first, such as interface design or features that do not require database changes. However, it would only be a temporary solution because the main project management features depend on the database structure.

## Analysis

| Criteria | Option A: Fully Structured | Option B: Incremental | Option C: Hybrid | Option D: Do Nothing |
| --- | --- | --- | --- | --- |
| Data Integrity | Defines relationships and constraints early to prevent invalid or duplicate data. | Adds relationships and constraints as features are developed. Existing data may need changes later. | Establishes essential relationships and constraints early, while adding others later. | Could lead to inconsistent or duplicate information without an agreed structure. |
| Complexity and Maintainability | Requires more planning upfront but gives the team clear structure. | Allows smaller changes throughout development but may require updating existing code. | Balances upfront planning with flexibility for future features. | Saves planning time now but could create confusion and additional work later. |
| Performance | Allows the team to plan indexes and queries early to improve data retrieval [1]. | Allows the team to improve queries and add indexes as features are developed. | Plans performance for core features early and optimizes additional features later. | Performance issues may not be discovered until later in development. |
| Security | Allows the team to plan user permissions and Row Level Security (RLS) early [2]. | Security rules must be added and tested as new tables are created. | Establishes RLS policies for essential tables early and extends them to future tables. | Security requirements may remain unclear, increasing the risk of mistakes. |
| Cost | Requires more time at the beginning but may reduce future problems. | Spreads work throughout the project but may require additional changes. | Reduces unnecessary upfront planning while protecting essential relationships. | Saves time initially but could result in more work and higher costs later. |
| Migration Risk | Allows the team to plan and test database changes before implementing major features. | Requires migrations as new features are developed, which could affect existing data. | Establishes stable core relationships while requiring migrations for additional features. | Delaying the schema decision could require larger database changes later. |

The main difference between these options is how much of the database structure the team would decide before implementing the main features. Option A provides the most complete structure upfront, which could help prevent problems with relationships between properties, projects, tasks, and expenses. However, this also requires more planning for features that may change. Option B lets the team develop the database gradually, but important relationships and security rules may need updating later. Option C balances this by establishing the essential relationships and Row Level Security policies early while allowing additional features to be added later. This could reduce unnecessary planning without leaving the main database structure undefined. Option D requires the least initial effort but creates the greatest risk of inconsistent data and additional work later. Since YardWise uses Supabase PostgreSQL, all three design approaches can use foreign key constraints, indexes, and Row Level Security. The main technical tradeoff is not which database system performs better, but when the team establishes and validates these features. PostgreSQL documentation explains how indexes can improve data retrieval [1], while Supabase documentation explains how RLS policies can restrict access to database records [2]. This is important for YardWise because users should only be able to access the properties and projects they are authorized to view.

YardWise's planned features include properties, landscaping projects, tasks, and expenses. These features require relationships between different data types, which supports establishing the main database structure early. However, the team has not yet completed performance or migration tests, so it is still uncertain how the different approaches would affect query speed and development time. The ERD below shows YardWise's current database schema in Supabase, showing only the primary and foreign keys. Constraints are currently listed in Supabase and have been verified. This supports Option C because the team can build on the existing database structure instead of designing every future feature upfront. For example, the ERD shows that the projects table uses property_id as a foreign key referencing properties.id, while the tasks and expenses tables use project_id to reference projects.id. These relationships connect projects to the correct properties and link tasks and expenses to projects. The ERD is subject to change based on project needs, feature changes, or other team decisions.

![YardWise Supabase ERD](yardwise-erd.png)

(Source: YardWise Supabase ERD, November 2026 [3].) ## Recommendation and Verification Plan

I would select Option C, the Hybrid Supabase PostgreSQL Schema. Although it would require some planning upfront, it would provide a clear structure for implementing the database without requiring every feature to be fully figured out in advance.

We would verify the database structure, security, data retrieval, and migrations through testing. I would test the relationships between properties, projects, tasks, and materials to make sure they connect correctly. I would also try to add a project to a non-existent property to ensure it isn't added. The test would pass if the invalid input could not be stored. I would also test required fields and status values to confirm that invalid data is rejected.

For security, I would use two test accounts with separate properties and projects to make sure users cannot access each other's information. The tests would attempt to read, update, and delete data from another account. These should be denied unless the user has authorization. We would also test that each user can still access their own records. Another important test would be database migrations. We would create sample records before a migration and check that the records and relationships are still correct afterward. We would also test restoring a backup in a separate environment if a migration fails. The test would pass if the database could be restored without losing any records or relationships. We would test how the database handles multiple projects and expenses. For example, we could create five projects for one property and add three expenses to each project. For one project, the expenses could be $25.50, $40.00, and $14.50, totaling $80.00. The test would pass if all five projects were returned, each project's expenses were calculated correctly, and no expenses from another project were included. I would also test whether the frontend correctly displays projects retrieved from the database. When a user opens a property, all projects associated with that property should be accessible. The test would pass if 100% of the projects the user is authorized to access were displayed with the correct information from the database. We would compare the projects shown on the frontend with the database records to confirm that none were missing, duplicated, or displayed incorrectly. We could use Postman to send GET requests to the Supabase API and compare the returned project data with the records stored in the database. We would then check that the frontend accurately displays the same projects.

If any tests fail, we would fix the problems and test again. The database changes should also be reviewed through GitHub pull requests before being merged. These database tests are planned and have not yet been completed.

## Constraints

Licensing:  PostgreSQL uses an open-source license. Supabase and other tools used by the project have their own licensing terms. We need to follow the rules when using outside tools, code, and other resources. This means reviewing the licenses of any additional database tools before adding them to YardWise.

Data use and security: YardWise may store personal information, property details, yard photos, and budgets. We should use sample data when testing and avoid uploading private information to public repositories. We should also keep database passwords and private keys secure. Since YardWise uses Supabase, we need to establish and test Row-Level Security policies for tables containing private user information before those tables are used.

Intellectual property and confidentiality: Our team should not share private information in GitHub or AI tools without permission. We should also review any outside code or AI-generated suggestions before adding them to the project. This helps ensure the team follows licensing requirements and doesn't accidentally expose private information.

Database migrations: Changing database tables after users enter data can cause problems if existing records aren't handled correctly. Before applying major migrations, the team should test the changes with sample data and ensure a backup or recovery process is available. This is important for Option C because additional tables and relationships will be introduced as features are developed.

## Delegation and Validation

I used ChatGPT to research database options, compare their benefits and costs, review my RFC for errors/improvements, and ensure it met rubric requirements. We are still planning the schema, so we have not completed any database tests. Our team uses GitHub to manage code changes and reviews. We use pull requests to review database changes before merging them. I reviewed the suggestions against YardWise's existing database design and used the PostgreSQL and Supabase documentation [1][2] to verify technical details on indexes and Row-Level Security. The most important areas to validate are the database relationships, RLS policies, and migrations because mistakes could cause incorrect data relationships or unauthorized access. The tests would check these risks before the database changes are used. We can verify that users are created and deleted in Supabase and that their privileges align with their scope. I reviewed the Supabase ERD to confirm how projects, properties, tasks, and expenses connect through foreign keys. This was important to verify because incorrect foreign key relationships could cause tasks or expenses to be associated with the wrong project.

## Decision

Status: Proposed

I recommend Option C for YardWise because it establishes the essential tables and relationships before development while still allowing flexibility to add other features as needed. This will help prevent potential future difficulties without requiring the team to plan every feature in advance. It will also ensure the whole team is on the same page.

## References

[1]“Chapter 11. Indexes,” PostgreSQL Documentation, Aug. 08, 2024. https://www.postgresql.org/docs/current/indexes.html (accessed Oct. 25, 2026). [2] Supabase, “Row Level Security | Supabase Docs,” supabase, Oct. 13, 2026. https://supabase.com/docs/guides/database/postgres/row-level-security (accessed Oct. 25, 2026). [3] YardWise Project, “YardWise,” GitHub, 2026. https://github.com/YardWise-Project/YardWise (accessed Nov. 20, 2026). ## Revision Log:

| Source | Feedback | Decision | Where or why |
| --- | --- | --- | --- |
| Reviewer 1 | Add another option to compare instead of only comparing how much database planning to do. | Changed | I added Option C, the Hybrid Supabase PostgreSQL Schema, to provide another approach and updated the Analysis and Recommendation sections to compare it with the other options. |
| Reviewer 1 | Consider comparing different database systems, such as PostgreSQL and SQLite. | Declined | Our team already uses Supabase PostgreSQL, so this RFC focuses on organizing the database schema rather than selecting a different database system. |
| Reviewer 2 | Consider a hybrid approach that defines the main relationships early and adds other features later. | Changed | I added Option C, which establishes the relationships between users, properties, and projects while allowing additional tables to be introduced later. |
| Reviewer 2 | Include migration and rollback testing, along with a realistic performance test involving multiple projects and expenses. | Partially changed | I added migration testing, backup restoration, and a test involving five projects and three expenses per project to the Recommendation and Verification Plan. These tests check project relationships and expense calculations. I decided not to include performance testing at this stage because the current priority is verifying data accuracy and database relationships. |
| Reviewer 2 | Add a simple diagram showing the proposed tables, relationships, keys, and constraints. | Changed | Added the Supabase ERD to the Analysis section to show the database tables and their primary and foreign key relationships. |
