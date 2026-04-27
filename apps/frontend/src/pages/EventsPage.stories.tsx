import type { Meta, StoryObj } from '@storybook/react';
import { http, HttpResponse } from 'msw';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { eventHandlers, mockTeam, mockUser } from '../mocks/handlers';
import { EventsPage } from './EventsPage';

const setAuthState = () => {
  localStorage.setItem('accessToken', 'mock-token');
  localStorage.setItem('user', JSON.stringify(mockUser));
};

const meta: Meta<typeof EventsPage> = {
  component: EventsPage,
  tags: ['autodocs'],
  beforeEach: setAuthState,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={[`/teams/${mockTeam.id}/events`]}>
        <Routes>
          <Route path="/teams/:teamId/events" element={<Story />} />
        </Routes>
      </MemoryRouter>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof EventsPage>;

export const Loading: Story = {
  parameters: {
    msw: { handlers: [eventHandlers.loading] },
  },
};

export const Empty: Story = {
  parameters: {
    msw: { handlers: [eventHandlers.empty] },
  },
};

export const WithUpcoming: Story = {
  parameters: {
    msw: {
      handlers: [
        http.get('/api/teams/:teamId/events', () =>
          HttpResponse.json([
            {
              id: 'evt-1',
              teamId: mockTeam.id,
              seasonId: 'season-1',
              type: 'game',
              title: 'vs. River FC',
              startsAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
              location: 'Home Field',
              opponent: 'River FC',
            },
            {
              id: 'evt-2',
              teamId: mockTeam.id,
              seasonId: 'season-1',
              type: 'practice',
              title: 'Tuesday Practice',
              startsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
              location: 'Training Ground',
            },
          ]),
        ),
      ],
    },
  },
};

export const Mixed: Story = {
  parameters: {
    msw: { handlers: [eventHandlers.withEvents] },
  },
};
