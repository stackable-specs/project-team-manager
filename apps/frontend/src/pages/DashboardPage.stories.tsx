import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { mockUser, teamHandlers } from '../mocks/handlers';
import { DashboardPage } from './DashboardPage';

const setAuthState = () => {
  localStorage.setItem('accessToken', 'mock-token');
  localStorage.setItem('user', JSON.stringify(mockUser));
};

const meta: Meta<typeof DashboardPage> = {
  component: DashboardPage,
  tags: ['autodocs'],
  beforeEach: setAuthState,
};
export default meta;
type Story = StoryObj<typeof DashboardPage>;

export const Loading: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.listLoading] },
  },
};

export const Empty: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.listEmpty] },
  },
};

export const WithTeams: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.listWithTeams] },
  },
};

export const CreateTeam: Story = {
  parameters: {
    msw: { handlers: [teamHandlers.listEmpty, teamHandlers.createTeam] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByRole('button', { name: /new team/i }));
    await expect(canvas.getByPlaceholderText(/team name/i)).toBeInTheDocument();
  },
};
