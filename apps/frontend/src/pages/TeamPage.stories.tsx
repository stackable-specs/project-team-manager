import type { Meta, StoryObj } from '@storybook/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { announcementHandlers, mockTeam, mockUser, teamHandlers } from '../mocks/handlers';
import { TeamPage } from './TeamPage';

const setAuthState = () => {
  localStorage.setItem('accessToken', 'mock-token');
  localStorage.setItem('user', JSON.stringify(mockUser));
};

const meta: Meta<typeof TeamPage> = {
  component: TeamPage,
  tags: ['autodocs'],
  beforeEach: setAuthState,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={[`/teams/${mockTeam.id}`]}>
        <Routes>
          <Route path="/teams/:teamId" element={<Story />} />
        </Routes>
      </MemoryRouter>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof TeamPage>;

export const Loading: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.getTeamLoading, announcementHandlers.empty] },
  },
};

export const Default: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.getTeam, announcementHandlers.withAnnouncements] },
  },
};

export const Empty: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.getTeam, announcementHandlers.empty] },
  },
};

export const WithUrgentAnnouncement: Story = {
  parameters: {
    msw: {
      handlers: [
        teamHandlers.getTeam,
        http.get('/api/teams/:teamId/announcements', () =>
          HttpResponse.json([
            {
              id: 'ann-urgent',
              teamId: mockTeam.id,
              authorUserId: 'user-1',
              title: 'Game rescheduled — must read',
              body: "Saturday's game has been moved to Sunday at 2pm. New venue: North Park.",
              audience: 'all',
              urgent: true,
              publishedAt: new Date().toISOString(),
            },
          ]),
        ),
      ],
    },
  },
};
