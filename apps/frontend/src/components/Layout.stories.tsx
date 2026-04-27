import type { Meta, StoryObj } from '@storybook/react';
import { Route, Routes } from 'react-router-dom';
import { Layout } from './Layout';

const meta: Meta<typeof Layout> = {
  component: Layout,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <Routes>
        <Route element={<Story />}>
          <Route index element={<div className="p-4 text-base-content">Dashboard content</div>} />
        </Route>
      </Routes>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof Layout>;

export const LoggedIn: Story = {
  beforeEach: () => {
    localStorage.setItem('accessToken', 'mock-token');
    localStorage.setItem('user', JSON.stringify({ id: 'user-1', email: 'coach@example.com', displayName: 'Coach Smith' }));
  },
};

export const NoUser: Story = {
  beforeEach: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  },
};
