import { http, HttpResponse, delay } from 'msw';
import type { Announcement, PlayerProfile, Team, TeamEvent } from '../types/api';

export const mockUser = {
  id: 'user-1',
  email: 'coach@example.com',
  displayName: 'Coach Smith',
};

export const mockAuthTokens = {
  accessToken: 'mock-access-token',
  user: mockUser,
};

export const mockTeam: Team = {
  id: 'team-1',
  name: 'Thunder Hawks',
  sport: 'Soccer',
  createdAt: '2026-01-01T00:00:00.000Z',
};

export const mockTeams: Team[] = [
  mockTeam,
  {
    id: 'team-2',
    name: 'Lightning Bolts',
    sport: 'Basketball',
    createdAt: '2026-01-15T00:00:00.000Z',
  },
];

export const mockAnnouncements: Announcement[] = [
  {
    id: 'ann-1',
    teamId: 'team-1',
    authorUserId: 'user-1',
    title: 'Practice cancelled Friday',
    body: 'Due to field maintenance, practice this Friday is cancelled. See you next week!',
    audience: 'all',
    urgent: false,
    publishedAt: '2026-04-20T10:00:00.000Z',
  },
  {
    id: 'ann-2',
    teamId: 'team-1',
    authorUserId: 'user-1',
    title: 'Emergency kit inspection',
    body: 'All players must bring their equipment bag to Tuesday practice for inspection.',
    audience: 'players',
    urgent: true,
    publishedAt: '2026-04-22T08:00:00.000Z',
  },
];

export const mockEvents: TeamEvent[] = [
  {
    id: 'evt-1',
    teamId: 'team-1',
    seasonId: 'season-1',
    type: 'game',
    title: 'vs. River FC',
    startsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Home Field',
    opponent: 'River FC',
  },
  {
    id: 'evt-2',
    teamId: 'team-1',
    seasonId: 'season-1',
    type: 'practice',
    title: 'Tuesday Practice',
    startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Training Ground',
  },
  {
    id: 'evt-3',
    teamId: 'team-1',
    seasonId: 'season-1',
    type: 'game',
    title: 'vs. City United',
    startsAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    location: 'Away',
    opponent: 'City United',
  },
];

export const mockRoster: PlayerProfile[] = [
  {
    id: 'pp-1',
    teamId: 'team-1',
    userId: 'user-2',
    jerseyNumber: 10,
    position: 'Forward',
    user: {
      id: 'user-2',
      email: 'alice@example.com',
      displayName: 'Alice Johnson',
      createdAt: '2026-01-05T00:00:00.000Z',
    },
  },
  {
    id: 'pp-2',
    teamId: 'team-1',
    userId: 'user-3',
    jerseyNumber: 5,
    position: 'Midfielder',
    user: {
      id: 'user-3',
      email: 'bob@example.com',
      displayName: 'Bob Williams',
      createdAt: '2026-01-06T00:00:00.000Z',
    },
  },
  {
    id: 'pp-3',
    teamId: 'team-1',
    userId: 'user-4',
    jerseyNumber: 1,
    position: 'Goalkeeper',
    user: {
      id: 'user-4',
      email: 'carol@example.com',
      displayName: 'Carol Davis',
      createdAt: '2026-01-07T00:00:00.000Z',
    },
  },
];

export const authHandlers = {
  loginSuccess: http.post('/api/auth/login', () => HttpResponse.json(mockAuthTokens)),
  loginSlow: http.post('/api/auth/login', async () => {
    await delay(2000);
    return HttpResponse.json(mockAuthTokens);
  }),
  loginFailure: http.post('/api/auth/login', () =>
    HttpResponse.json({ message: 'Invalid email or password' }, { status: 401 }),
  ),
  registerSuccess: http.post('/api/auth/register', () =>
    HttpResponse.json(mockAuthTokens, { status: 201 }),
  ),
  registerFailure: http.post('/api/auth/register', () =>
    HttpResponse.json({ message: 'Email already in use' }, { status: 409 }),
  ),
};

export const teamHandlers = {
  listEmpty: http.get('/api/teams', () => HttpResponse.json([])),
  listWithTeams: http.get('/api/teams', () => HttpResponse.json(mockTeams)),
  listLoading: http.get('/api/teams', async () => {
    await delay('infinite');
    return HttpResponse.json([]);
  }),
  getTeam: http.get('/api/teams/:teamId', () => HttpResponse.json(mockTeam)),
  getTeamLoading: http.get('/api/teams/:teamId', async () => {
    await delay('infinite');
    return HttpResponse.json(mockTeam);
  }),
  createTeam: http.post('/api/teams', () => HttpResponse.json(mockTeam, { status: 201 })),
};

export const announcementHandlers = {
  empty: http.get('/api/teams/:teamId/announcements', () => HttpResponse.json([])),
  withAnnouncements: http.get('/api/teams/:teamId/announcements', () =>
    HttpResponse.json(mockAnnouncements),
  ),
};

export const mockSeasons = [
  {
    id: 'season-1',
    teamId: 'team-1',
    name: 'Spring 2026',
    startDate: '2026-03-01',
    endDate: '2026-06-30',
    archived: false,
  },
];

export const eventHandlers = {
  empty: http.get('/api/teams/:teamId/events', () => HttpResponse.json([])),
  withEvents: http.get('/api/teams/:teamId/events', () => HttpResponse.json(mockEvents)),
  loading: http.get('/api/teams/:teamId/events', async () => {
    await delay('infinite');
    return HttpResponse.json([]);
  }),
  create: http.post('/api/teams/:teamId/events', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const event = {
      id: `evt-${Date.now()}`,
      teamId: 'team-1',
      seasonId: body.seasonId as string,
      type: body.type as string,
      title: body.title as string,
      startsAt: body.startsAt as string,
      endsAt: body.endsAt as string | undefined,
      location: body.location as string | undefined,
      notes: body.notes as string | undefined,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      warnings: [],
    };
    return HttpResponse.json(event, { status: 201 });
  }),
  update: http.patch('/api/teams/:teamId/events/:id', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const updated = {
      ...mockEvents[0],
      ...body,
      warnings: [],
      version: (body.version as number) + 1,
    };
    return HttpResponse.json(updated);
  }),
  delete: http.delete(
    '/api/teams/:teamId/events/:id',
    () => new HttpResponse(null, { status: 204 }),
  ),
  createWithConflict: http.post('/api/teams/:teamId/events', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    const event = {
      id: `evt-${Date.now()}`,
      teamId: 'team-1',
      seasonId: body.seasonId as string,
      type: body.type as string,
      title: body.title as string,
      startsAt: body.startsAt as string,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      warnings: ['Schedule conflict: overlaps with "vs. River FC" on May 3, 2026'],
    };
    return HttpResponse.json(event, { status: 201 });
  }),
};

export const seasonHandlers = {
  withSeasons: http.get('/api/teams/:teamId/seasons', () => HttpResponse.json(mockSeasons)),
  empty: http.get('/api/teams/:teamId/seasons', () => HttpResponse.json([])),
};

export const rosterHandlers = {
  empty: http.get('/api/teams/:teamId/roster', () => HttpResponse.json([])),
  withPlayers: http.get('/api/teams/:teamId/roster', () => HttpResponse.json(mockRoster)),
  loading: http.get('/api/teams/:teamId/roster', async () => {
    await delay('infinite');
    return HttpResponse.json([]);
  }),
};
