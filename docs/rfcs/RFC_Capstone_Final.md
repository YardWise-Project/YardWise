# Request for Comments

## Choosing YardWise Initial Development Platform

Project 64: YardWise

James Beene

beenej@oregonstate.edu

November 2026

## RFC Status

**Status:** Accepted

**Decision:** Responsive web application first

**Alternatives considered:** PWA-first, mobile-first, defer

**Decision authority:** YardWise development team

## 1 Problem and Context

Our team is developing YardWise, a landscaping and gardening management application designed to support gardens of varying sizes, from apartment balcony gardens to multiple garden sites across a college campus. YardWise will help users organize garden locations, manage watering schedules, record plant-specific needs, and plan seasonal maintenance. Its intended users may work in very different settings: someone checking a single plant’s watering schedule on a phone, or someone organizing several garden sites on a larger screen.

Before platform-specific development proceeded, the team needed to decide whether to prioritize a responsive web application, an installable Progressive Web App (PWA), or a dedicated mobile application, or to postpone the choice. This decision directly affects the frontend architecture, interface design, testing workload, deployment, and how reliably users can access information while working outdoors. It does not decide the cloud backend, which the team currently plans to use, although any chosen frontend must communicate with that backend.

The team made this decision at this stage because early screens, data-loading behavior, and notification assumptions depend on the client platform. If we do nothing, we can continue gathering requirements, but implementation of core workflows may stall or require rework. The stakes are practical rather than hypothetical: YardWise must work for both quick mobile checks and more involved garden management. The team has not yet measured which workflow users perform most often, so the implementation assumptions still require validation.

## 2 Options

### 2.1 Option 1: Responsive Web Application First

Develop a browser-based application with layouts that adapt to desktop, tablet, and phone screens. One primary frontend can serve users without an app-store installation. This is useful for editing garden records on a computer and checking watering schedules on a phone. The costs include responsive design, cross-browser testing, hosting, and maintaining an accessible interface. Basic web access does not guarantee offline functionality or dependable background reminders; those capabilities may require later engineering. This option is right if broad device access and delivery of core online workflows matter more than advanced offline features at launch.

### 2.2 Option 2: Progressive Web App First

Build the web frontend with installability, service workers, and an explicit offline strategy as initial requirements. A PWA could allow previously synchronized plant records to remain available when a user enters an area with poor connectivity. On supported configurations, it may also provide push notifications. These features are not automatic: the team must implement caching rules, local persistence, synchronization and conflict handling, permission flows, and platform-specific tests [3]. This option costs more engineering and validation time than a basic responsive website. It is right if offline access is a launch requirement and a prototype demonstrates that the required notification and synchronization behavior works on the devices we intend to support.

### 2.3 Option 3: Mobile Application First

Prioritize a native or cross-platform mobile application. Mobile-first could make garden-side workflows convenient and offer more direct access to operating-system features, including local storage and notification facilities. Its costs include device and operating-system testing, application distribution, updates, and potentially a separate desktop interface. A cross-platform framework may share code but does not eliminate those responsibilities. This option is right if user research shows that most important YardWise tasks happen on phones and essential capabilities cannot be delivered reliably by the supported web configurations.

### 2.4 Option 4: Defer the Decision (Do Nothing)

Continue requirements gathering and backend planning without committing to a frontend. Deferral may prevent a premature choice if major user needs are unresolved. However, it delays screen implementation and compatibility testing and could create rework if assumptions about notifications or offline data prove wrong. This option is right only if missing requirements are important enough that choosing a platform now would likely waste more work than a short, time-boxed investigation. It is not a cost-free default.

## 3 Technical Analysis

The comparison below describes expected engineering tradeoffs, not measured YardWise results. The original RFC contains no prototype benchmarks, completed user studies, or implementation tests. We therefore distinguish documented platform capabilities from assumptions about our own application.

### 3.1 Comparison

| Criterion | Web | PWA | Mobile | Defer |
| --- | --- | --- | --- | --- |
| Device access | Desktop and mobile browsers | Browsers plus supported installation | Phone-focused initially | Unselected |
| Offline data | Not assumed | Explicit caching and sync work | Local storage design needed | Unresolved |
| Reminders | Browser restrictions | Push and permission restrictions | OS integration, still requires testing | Unresolved |
| Development cost | Responsive UI and browser tests | Web costs plus offline engineering | Device tests and distribution | Delay and possible rework |
| Maintenance | Hosted client updates | Cache and service-worker updates | App releases and OS changes | Decision remains open |

*Table 1: Qualitative comparison; no project-specific cost measurements are available.*

### 3.2 Development Complexity and Maintainability

A responsive web application lets the team work on one main client, but the same code must still be checked across browsers, screen sizes, and input methods. MDN’s testing guidance supports deliberate compatibility testing rather than assuming that one successful browser run is sufficient [1]. A PWA adds service-worker lifecycle behavior, cache invalidation, offline state, and synchronization. Those features can be useful, but errors may leave users viewing stale schedules or believing a change has been saved when it has not. A mobile application changes the maintenance burden toward operating-system compatibility, distribution, and release management. None of these costs has been estimated in team-hours yet; the comparison is directional.

### 3.3 Cross-Device Accessibility and User Likelihood

YardWise’s scope suggests two distinct use cases. A balcony gardener may want a fast mobile check, while a campus garden coordinator may want to review several locations and edit records on a desktop. A responsive web frontend supports both without a second initial interface. StatCounter publishes general desktop, mobile, and tablet web-use figures [2], but those figures are not evidence of YardWise users’ preferences. Before treating device preference as settled, the team should ask representative users which tasks they would perform on each device and observe whether the core workflows are usable on both.

### 3.4 Notifications, Offline Access, and Performance

Watering reminders and limited connectivity are the largest uncertainties in a web-first decision. MDN describes how service workers support offline and background operations, subject to implementation and browser constraints [3]. This makes PWA capabilities plausible, not proven for YardWise. For example, cached plant details may remain readable after disconnecting, but a new watering entry must not silently disappear when the connection returns. Likewise, notification delivery depends on user permission and supported device/browser behavior; an internet outage may prevent a server-originated push message from arriving on time. The team should not promise guaranteed reminders without testing the actual delivery mechanism.

Performance also matters when a user opens a schedule on a slow connection. A lightweight responsive interface may reduce initial work, while offline caching may improve repeat access after the first successful load. Those benefits depend on asset sizes, cache strategy, and backend responses, none of which has been measured. We should record initial page-load and task-completion times on representative devices during prototyping rather than inventing performance figures now.

### 3.5 Security, Data Integrity, and Cost

YardWise will hold user-created garden information. All options need authentication, authorization checks on backend requests, and secure transport. A PWA or mobile client that stores records locally also needs rules for cached information, sign-out, and synchronization conflicts. A particularly damaging failure would be one user’s garden records becoming visible to another user, or a disconnected edit overwriting a newer record without warning. Platform selection cannot replace backend access controls.

The initial web option avoids app-store distribution but still requires hosting and browser testing. PWA-first adds cache and offline maintenance; mobile-first adds release and device-testing work. Deferral consumes schedule time without producing a validated client. Because our team has not selected and priced a complete frontend stack, exact dollar and labor estimates would be guesses. A short implementation spike should track hours spent on the same representative workflow under any alternative seriously considered.

### 3.6 Evidence Gap: Comparable Applications

The peer reviewer asked whether similar gardening applications or services have been researched. The original RFC did not document such a comparison, and this revision does not claim that one was completed. As follow-up research after accepting the platform decision, the team should examine at least two relevant products or services and record which reminder, offline, and multi-garden features are actually documented or observed. That research may change feature priorities, but it should not substitute for testing YardWise itself.

## 4 Recommendation and Verification Plan

### 4.1 Accepted Recommendation

The YardWise development team has decided to build YardWise as a responsive web application first, while avoiding design decisions that would prevent a later PWA enhancement. This supports both desktop organization and mobile access, concentrates initial effort on garden records and schedules, and leaves a path to richer offline behavior if it proves necessary. PWA-first remains a serious alternative, not simply a synonym for web-first: it commits the team to implementing and validating offline storage and background behavior in the first release. Mobile-first should be reconsidered if web-based reminders or required garden-side workflows fail on the devices our users need.

The platform decision is accepted, but its implementation has not yet been validated. The rationale rests on the project’s multi-device scope, not on a completed benchmark or user survey. The following criteria are proposed implementation test targets for team confirmation, not results already achieved.

### 4.2 Verification Plan and Failure Conditions

1. **Core garden management.** On the supported desktop and phone browsers, create, view, edit, and delete a garden site and plant record; refresh and sign in again. Pass: every change is

accurately persisted and displayed. Fail: a core action is blocked, lost, or applied to the wrong record.

2. **Responsive and accessible workflows.** Run the same tasks at representative phone, tablet, and desktop sizes using touch and keyboard input where applicable. Pass: all required controls are visible, operable, and readable. Fail: clipping, overlap, or navigation prevents task completion. Record device, viewport, browser, and defect.

3. **Reminder delivery.** Schedule multiple short-interval watering reminders on each supported notification configuration, including foreground, background, and permission-denied cases. Proposed pass: every reminder on a supported, permission-granted, connected configuration arrives within five minutes of its scheduled time. Fail: any qualifying reminder is missing or late. Unsupported or permission-denied cases must show clear in-app guidance rather than silently promising delivery.

4. **Limited connectivity.** Load garden information, then simulate slow service and full disconnection. Pass for the initial web release: the application clearly reports unavailable operations and never represents unsaved edits as synchronized. If offline reading is made a launch requirement, previously synchronized records must remain readable while disconnected. Fail: misleading success messages, corrupt records, or missing required cached information.

5. **Offline synchronization, if implemented.** Edit a test record offline, reconnect, and compare the local and server versions. Include a conflicting update from a second session. Pass: no change is silently lost or duplicated, and conflicts follow a documented rule. Fail: data loss, unintended duplication, or silent overwrite. If this feature is deferred, label it out of scope rather than reporting a pass.

6. **Authorization and regression.** With two test accounts, attempt to read and change another account’s garden records; repeat core workflows after any platform enhancement. Pass: unauthorized requests are denied and existing data remains intact. Fail: any cross-account access or regression affecting a required workflow.

The team should keep a test matrix with browser and operating-system versions, device, connectivity condition, expected result, observed result, and issue reference. For any data migration or offline synchronization change, compare record counts and representative record contents before and after; where practical, use exported checksums to detect unexpected changes. A failed required test blocks declaring the implementation validated until the issue is fixed or the requirement is explicitly revised.

The team has accepted the web-first platform choice; it will record implementation results and any later change to that decision in this RFC. If new evidence requires a different platform, the team will document a superseding decision.

## 5 Constraints

**Licensing and intellectual property.** Before selecting a frontend framework, notification library, or third-party asset, the team must inspect its license and any attribution or redistribution obligations. An incompatible dependency would require a replacement or a change to the implementation plan. No specific dependency license has yet been established in this RFC.

**User data and confidentiality.** YardWise stores user-created garden information, potentially including location descriptions and maintenance history. Access controls must prevent one account from viewing another account’s records without authorization. The team must decide what data may be cached on shared devices and what should be cleared on sign-out. A PWA-first or mobile-first choice increases the importance of a local-data policy.

**Third-party processing.** Hosting and notification services may process or transmit application data. Before integrating them, the team must check applicable project rules and service terms. A service that cannot meet those requirements must be excluded; notification tests must not use real user data without permission.

**Schedule and scope.** The team has limited implementation and testing capacity. Choosing PWA-first or mobile-first means explicitly allocating time to offline and platform-specific behavior. If that work displaces core garden-management functionality, the team should reconsider the launch scope rather than assume the added features are free.

## 6 AI Delegation and Validation

ChatGPT was used to help organize and revise this RFC, format LaTeX, compare the platform options, identify research questions, and propose verification cases. In particular, AI assistance helped turn the reviewer’s general request for stronger offline and notification testing into concrete scenarios and proposed pass/fail conditions. Those conditions are recommendations for team review, not evidence that tests have run.

The original RFC cited MDN’s testing and offline-operation documentation and StatCounter’s device-use data [1, 3, 2]. These sources can support general technical claims, but they cannot establish that YardWise’s own implementation is reliable. Before submission, the author should personally open the cited pages, confirm that each claim is supported, and note any limitations. This revision does not assert that new prototypes, benchmarks, competitor studies, or security tests have been completed.

The highest-risk points for personal validation are notification delivery, offline synchronization, account authorization, and the baseline performance of core workflows. For each, the author and team should inspect the test setup, observe actual results, and review failures before concluding that the accepted approach works as intended. AI-generated text and test suggestions must not be represented as independent project measurements. The team remains responsible for the final engineering judgment and for updating this decision record when evidence changes.

## Decision

**Status:** Accepted. The YardWise development team has decided to prioritize a responsive

web application for initial development. This decision favors a single browser-based frontend that supports both desktop organization and mobile garden-side access, while concentrating the first implementation effort on garden records, watering schedules, and maintenance workflows.

The team considered PWA-first, mobile-first, and deferral. PWA-first would introduce offline caching and synchronization requirements immediately; mobile-first would add device distribution and platform testing; deferral would delay frontend implementation. The team judged the responsive web approach the most practical initial balance of cross-device access, development scope, and future flexibility. This is an accepted platform choice, not a claim that reminder delivery, offline behavior, or performance has already passed testing.

The verification plan in Section 4 will determine whether the implementation meets the team’s requirements. PWA features may be added later if validated needs justify them. If essential workflows cannot be supported adequately in the chosen web environment, the team will revisit the choice and record a new decision. This RFC remains the decision record as its status or rationale changes.

## References

[1] Mozilla Developer Network, “Strategies for Carrying Out Testing,” https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Testing/Testing_strategies, accessed October 25, 2026.

[2] StatCounter GlobalStats, “Desktop vs Mobile vs Tablet Market Share,” https://gs.statcounter.com/platform-market-share/desktop-mobile-tablet, accessed October 25, 2026.

[3] Mozilla Developer Network, “Offline and Background Operation,” https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation, accessed October 25, 2026.

## Revision Log (Submission Copy Only)

| Source | Feedback | Decision | Where or why |
| --- | --- | --- | --- |
| Peer reviewer | Project purpose and platform stakes are clear. | No change | Section 1 retains the project framing; clarified why the decision is needed now. |
| Peer reviewer | Consider a PWA as its own option. | Changed | Section 2.2 adds PWA-first with costs and selection conditions; Sections 3–4 compare it against basic web-first. |
| Peer reviewer | Verification needs explicit failure conditions, including limited connectivity. | Changed | Section 4.2 defines pass/fail conditions for disconnected access, unsaved changes, and synchronization. |
| Peer reviewer | Make notification and offline tests more specific. | Changed | Section 4.2 specifies permission, background, connectivity, reminder timing, and supported-device tests. |
| Peer reviewer | Ask whether comparable applications have been researched. | Deferred | Section 3.6 records the missing evidence and proposes a documented comparison; no completed research is claimed. |
