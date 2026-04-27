import type { Meta, StoryObj } from '@storybook/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { mockTeam, mockUser, rosterHandlers } from '../mocks/handlers';
import { RosterPage } from './RosterPage';

const setAuthState = () => {
  localStorage.setItem('accessToken', 'mock-token');
  localStorage.setItem('user', JSON.stringify(mockUser));
};

const meta: Meta<typeof RosterPage> = {
  component: RosterPage,
  tags: ['autodocs'],
  beforeEach: setAuthState,
  decorators: [
    (Story) => (
      <MemoryRouter initialEntries={[`/teams/${mockTeam.id}/roster`]}>
        <Routes>
          <Route path="/teams/:teamId/roster" element={<Story />} />
        </Routes>
      </MemoryRouter>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof RosterPage>;

export const Loading: Story = {
  parameters: {
    msw: { handlers: [rosterHandlers.loading] },
  },
};

export const Empty: Story = {
  parameters: {
    msw: { handlers: [rosterHandlers.empty] },
  },
};

export const WithPlayers: Story = {
  parameters: {
    msw: { handlers: [rosterHandlers.withPlayers] },
  },
};
