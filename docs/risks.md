# Risks

**Objective:** Identify, track, and mitigate business, technical, and team risks that may affect YardWise's development, deployment, and delivery.

**Rank Scale:** Likelihood and Impact (High, Medium, Low) with a brief reason. Act on the top 3–5.

---

## Active Risks

* **R-1 team, H/H** (loss of shared knowledge; silent regressions).
  * **Statement:** Limited shared knowledge of complex changes may delay regression fixes when the original author is unavailable.
  * **Owner:** Anthony Lucero
  * **Response:** Mitigate: Require at least one approving code review from a domain expert before merging any changes.
  * **Trigger:** A complex feature or bug fix is merged with zero peer comments or reviews.

* **R-2 technical, H/H** (unreviewed code; gates system stability).
  * **Statement:** If branch protection rules or required CI checks are incorrectly configured or bypassed, unreviewed changes may reach the main branch and affect application stability.
  * **Owner:** Savhanna Beene
  * **Response:** Mitigate: Maintain branch protection rules on main requiring pull requests, teammate approval, and passing CI checks.
  * **Trigger:** A commit reaches main without an associated approved PR or passing required CI checks.

* **R-3 business, M/H** (broken compliance or audit trail).
  * **Statement:** Changes without documented rationale, linked issues, or review history may reduce traceability and make security incidents or regressions more difficult to investigate.
  * **Owner:** Anthony Lucero
  * **Response:** Mitigate: Enforce PR linkage to issues/tickets and require status checks to pass.
  * **Trigger:** A change lands in production that lacks a linked issue, rationale, or review history.

* **R-4 technical, M/M** (untested edge cases reaching production).
  * **Statement:** Changes that bypass local testing or CI may introduce build failures on the main branch.
  * **Owner:** Brandon Beene
  * **Response:** Mitigate: Require passing CI status checks as a mandatory prerequisite for merging code.
  * **Trigger:** A failed build or broken test suite occurs on the main branch.

* **R-5 team, L/M** (friction and lowered code standards).
  * **Statement:** Inconsistent adherence to code review and testing procedures may reduce code quality and increase technical debt.
  * **Owner:** Dristi Patel
  * **Response:** Mitigate: Follow the team's documented code review and testing procedures for all changes.
  * **Contingency:** Revert problematic changes through a reviewed pull request.
  * **Trigger:** Code style or bug frequency degrades noticeably over two consecutive sprints.

---

## External Prerequisites

| Prerequisite | Estimated Lead Time | Owner | Start By | Requested By | Date Requested | Status |
|---|---|---|---|---|---|---|
| Production hosting access | 1–2 weeks | Brandon | Jan 4, 2027 | Not yet requested | N/A | Verify |
| Third-party plant API access and usage permissions | 1–2 weeks | Savhanna | Jan 4, 2027 | Not yet requested | N/A | Verify |
| External user recruitment | 2–3 weeks | Anthony | Jan 4, 2027 | Not yet requested | N/A | Pending |
| Any required approval for user testing, data collection, and analytics | 2–4 weeks | Dristi | Jan 4, 2027 | Not yet requested | N/A | Verify |

External prerequisites will be tracked until resolved. Prerequisite work will begin at the start of winter term. Requesters and request dates will be recorded when requests are made.

Activities dependent on these prerequisites will be scheduled to accommodate their estimated lead times.

## Closed

* **R-6** Unrestricted push permissions to the main branch: restricted and migrated to branch-protected pull requests.

## Approval

* Not Applicable
