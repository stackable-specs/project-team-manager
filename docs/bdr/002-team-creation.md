# BDR-002: Team Creation

## Status

Proposed

## Behavior

An authenticated user can create a new team and becomes its coach/admin.

## Context

A team is the central organizing unit of the application. All other features — rosters, schedules, announcements — belong to a team. At least one coach/admin must exist to set up and manage the team.

## Acceptance Criteria

1. An authenticated user who submits a valid team name receives confirmation that the team was created and is listed in their team dashboard.
2. The creator is automatically assigned the coach/admin role for the newly created team.
3. A team name that is blank or exceeds the maximum allowed length is rejected with a validation error; no team is created.
4. A user can create more than one team and each appears independently in their team list.

## Verification

**Scenario 1 — Successful team creation**
- Given an authenticated user
- When they submit a valid team name
- Then the system returns a success response and the new team appears in their team list with them as coach/admin

**Scenario 2 — Creator assigned coach role**
- Given an authenticated user who just created a team
- When the team detail is fetched
- Then the creator's membership record shows the coach/admin role

**Scenario 3 — Blank team name**
- Given an authenticated user
- When they submit a team creation request with a blank team name
- Then the system returns a validation error and no team is persisted

**Scenario 4 — Multiple teams**
- Given an authenticated user who already owns one team
- When they create a second team with a different name
- Then both teams appear in their team list as separate entries
