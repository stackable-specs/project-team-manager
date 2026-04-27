# BDR-005: Event Scheduling

## Status

Proposed

## Behavior

A coach/admin can create a scheduled event — game, practice, or other — with a date, time, location, and optional notes, and all team members can view it.

## Context

Coordinating a team requires a shared, authoritative schedule. Members need to know when, where, and what type of activity is upcoming so they can plan attendance and RSVPs.

## Acceptance Criteria

1. A coach/admin can create an event by providing a title, type (game/practice/other), date, time, and location; the event appears in the team schedule for all team members.
2. A coach/admin can edit an existing event's title, date, time, location, or notes; the updated values are reflected in the schedule for all members.
3. A coach/admin can delete an event; it no longer appears in the team schedule.
4. An event submitted without a title, date, or time is rejected with a validation error.
5. All team members (coach, player, parent) can retrieve the team schedule in both list and calendar formats.

## Verification

**Scenario 1 — Create event**
- Given a coach/admin on a team
- When they create an event with title, type, date, time, and location
- Then the event appears in the team schedule endpoint for all member roles

**Scenario 2 — Edit event**
- Given an existing event with a known location
- When the coach updates the location to a new value
- Then the event returned from the schedule endpoint shows the new location

**Scenario 3 — Delete event**
- Given an existing event
- When the coach deletes it
- Then the event no longer appears in the team schedule for any member

**Scenario 4 — Missing required fields**
- Given a coach/admin
- When they submit an event creation request with no date
- Then the system returns a validation error and no event is created

**Scenario 5 — Member schedule access**
- Given a user with the player role
- When they request the team schedule
- Then the response includes all events and the system returns HTTP 200
