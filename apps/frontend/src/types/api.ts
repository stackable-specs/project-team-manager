export type Role =
  | 'coach'
  | 'assistant_coach'
  | 'team_manager'
  | 'scorekeeper'
  | 'player'
  | 'parent';
export type EventType = 'game' | 'practice' | 'meeting' | 'other';
export type RsvpStatus = 'going' | 'not_going' | 'maybe';
export type AnnouncementAudience = 'all' | 'players' | 'parents';
export type NotificationType =
  | 'event_reminder'
  | 'schedule_change'
  | 'announcement'
  | 'score_update';
export type GameOutcome = 'win' | 'loss' | 'tie';

export interface User {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
}

export interface Team {
  id: string;
  name: string;
  sport?: string;
  createdAt: string;
  memberships?: Membership[];
}

export interface Membership {
  id: string;
  teamId: string;
  userId: string;
  role: Role;
  joinedAt: string;
  user?: User;
}

export interface Season {
  id: string;
  teamId: string;
  name: string;
  startDate: string;
  endDate: string;
  archived: boolean;
}

export interface TeamEvent {
  id: string;
  teamId: string;
  seasonId: string;
  type: EventType;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  opponent?: string;
  notes?: string;
  recurrenceRule?: string;
  parentEventId?: string;
  createdAt?: string;
  updatedAt?: string;
  version?: number;
  warnings?: string[];
}

export interface PlayerProfile {
  id: string;
  teamId: string;
  userId: string;
  jerseyNumber?: number;
  position?: string;
  user?: User;
}

export interface Rsvp {
  id: string;
  eventId: string;
  playerProfileId: string;
  respondedByUserId: string;
  status: RsvpStatus;
  respondedAt: string;
}

export interface AttendanceRecord {
  id: string;
  eventId: string;
  playerProfileId: string;
  present: boolean;
  recordedByUserId: string;
  recordedAt: string;
}

export interface GameResult {
  id: string;
  eventId: string;
  homeScore: number;
  opponentScore: number;
  outcome: GameOutcome;
  notes?: string;
}

export interface Announcement {
  id: string;
  teamId: string;
  authorUserId: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  urgent: boolean;
  publishedAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  referenceId: string;
  read: boolean;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  user: { id: string; email: string; displayName: string };
}
