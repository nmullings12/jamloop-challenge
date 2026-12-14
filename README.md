# JamLoop SDET Challenge

**Author:** Natasha Mullings  
**Framework:** Playwright with TypeScript

I implemented eight end-to-end tests following risk-based exploratory testing, focusing on customer access, campaign management and data integrity. I preserved the original application code so that identified defects remain reproducible.

## A. Setup and Execution

### Prerequisites

- Git
- Node.js 22 LTS
- pnpm

### Installation

```bash
git clone https://github.com/nmullings12/jamloop-challenge.git
cd jamloop-challenge
pnpm install
pnpm exec playwright install chromium
```

### Running the Tests

Run the complete test suite:

```bash
pnpm exec playwright test
```

Run tests with the browser visible:

```bash
pnpm exec playwright test --headed
```

Run an individual test case:

```bash
pnpm exec playwright test --grep "TC-5"
```

View the HTML report:

```bash
pnpm exec playwright show-report
```

Playwright automatically starts the application at `http://localhost:3000`. Alternatively, the application can be started manually:

```bash
pnpm dev
```

On Windows PowerShell, use `pnpm.cmd` instead of `pnpm` if script execution is restricted.

## B. Workflow Selection

I prioritized workflows based on business risk, customer impact and regression value.

| Workflow                                       | Rationale                                                                           |
| ---------------------------------------------- | ----------------------------------------------------------------------------------- |
| Authentication and session management (TC-1–4) | Verify valid and invalid login, input validation and protected access after logout. |
| Campaign creation and editing (TC-5–6)         | Validate the core business workflow, including displayed and persisted data.        |
| Campaign validation (TC-7)                     | Prevent invalid financial and scheduling configurations.                            |
| Cross-customer authorization (TC-8)            | Protect customer data from unauthorized access.                                     |

I used the Page Object Model, reusable methods and centralized test data to reduce duplication and improve maintainability.

Tests run sequentially to minimize conflicts with shared mock data. Screenshots, videos and traces are retained on failure to support investigation.

## C. Additional Tests With More Time

I would prioritize expanding coverage in the following areas:

- **Security:** Server-side authorization, unauthorized campaign updates and session expiration.
- **Boundary testing:** Budget limits, currency precision, date boundaries and time zones.
- **Campaign targeting:** Publisher, device, demographic and geographic targeting combinations and persistence.
- **API and integration testing:** Business rules, error handling and backend data integrity.
- **Customer onboarding:** Registration and password recovery, once the intended workflows are clarified.
- **Campaign lifecycle:** Campaign deletion or archival, including confirmation, authorization and persistence, if supported by the intended requirements.
- **Usability:** Unsaved changes, navigation and recovery from interrupted workflows.
- **Compatibility and accessibility:** Cross-browser execution, responsive layouts, keyboard navigation and screen-reader accessibility.
- **Performance:** Application responsiveness and concurrent customer activity.

I would collaborate with product stakeholders to clarify budget limits, same-day campaign scheduling, geographic validation and the intended campaign lifecycle before expanding coverage.

Registration and campaign deletion are potential functional gaps requiring clarification rather than established requirements violations.

## D. Scaling the Test Suite

As the suite grows to hundreds of tests, I would organize coverage by business domain and testing layer, separating UI, API and integration tests.

### Proposed Framework Structure

```text
tests/
├── e2e/
│   ├── authentication/
│   ├── authorization/
│   └── campaigns/
│       ├── creation/
│       ├── modification/
│       ├── validation/
│       └── targeting/
├── api/
├── integration/
├── pages/
├── components/
├── fixtures/
├── test-data/
└── utilities/
```

This is a proposed future structure rather than the current implementation.

To support scalability, I would:

- Expand reusable page objects, shared components, fixtures and test data utilities.
- Classify tests using smoke, regression, critical and security tags for selective execution.
- Implement data-driven testing for scenarios with multiple input combinations.
- Maintain independent tests with controlled data setup and cleanup.
- Introduce parallel execution and sharding once test data is sufficiently isolated.
- Maintain traceability between requirements, automated tests and reported defects.

I would validate business rules at the appropriate testing layer rather than relying exclusively on UI automation. This would improve execution efficiency, maintainability and release confidence.

## E. CI/CD Integration

I would integrate the automation suite using GitHub Actions or the organization's existing CI/CD platform.

| Pipeline Stage    | Proposed Coverage                                            |
| ----------------- | ------------------------------------------------------------ |
| Pull request      | Linting, type checking, unit tests and critical smoke tests. |
| Merge to main     | Broader regression and integration testing.                  |
| Nightly execution | Full regression and cross-browser testing.                   |
| Pre-production    | Critical business workflows, security and data integrity.    |

The pipeline would automate dependency installation, environment setup, application startup, test execution and report publication.

I would implement quality gates to prevent critical failures from progressing into subsequent environments. Reports, screenshots, videos and traces would be retained as pipeline artifacts to support root cause investigation.

Environment-specific configurations and credentials would be managed securely.

CI/CD integration is proposed and was not implemented as part of this exercise.

## Execution Summary

**Execution date:** December 13, 2026  
**Browser:** Chromium

| Metric         | Result |
| -------------- | -----: |
| Tests executed |      8 |
| Passed         |      4 |
| Failed         |      4 |
| Flaky          |      0 |
| Skipped        |      0 |
| Pass rate      |    50% |

All authentication tests passed. The remaining tests exposed issues involving campaign date accuracy, device targeting, budget validation and cross-customer authorization.

TC-6 also reached its execution timeout, leaving some persistence checks inconclusive.

The assertions were retained to reflect expected application behavior rather than accommodate existing defects.

## Quality Findings and Release Readiness

Exploratory testing identified additional observations beyond the five prioritized findings below. I selected these five because of their potential impact on customer confidentiality, financial integrity, campaign scheduling and audience targeting.

| Finding                                             | Severity           | Automated Evidence |
| --------------------------------------------------- | ------------------ | ------------------ |
| QF-011: Unauthorized cross-customer campaign access | High               | TC-8               |
| QF-002: Negative budget accepted                    | High               | TC-7               |
| QF-003: Start and end dates reversed after editing  | High               | TC-6               |
| QF-004: Campaign list dates shifted by one day      | Medium             | TC-5, TC-6         |
| QF-008: Device targeting discrepancy                | High (provisional) | TC-6               |

Other exploratory observations included:

- Unresponsive password recovery link.
- Inconsistent same-day date validation.
- Geographic input validation concerns.
- Campaign naming and input validation concerns.
- Campaign navigation and unsaved changes.
- No visible customer registration workflow.

Campaign deletion or archival also warrants clarification.

These additional observations were not selected for detailed reporting to keep the submission focused on the highest-priority risks.

I would not recommend production release until authorization, budget validation and date integrity defects are resolved and regression-tested. Device targeting requires further investigation before sign-off.

Detailed descriptions, reproduction steps, expected and actual behavior, severity classifications and supporting evidence are available in the [Quality Findings Document](docs/NatashaMullings_Quality_Findings.docx).
