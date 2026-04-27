import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { authHandlers } from '../mocks/handlers';
import { LoginPage } from './LoginPage';

const meta: Meta<typeof LoginPage> = {
  component: LoginPage,
  tags: ['autodocs'],
  parameters: {
    msw: { handlers: [authHandlers.loginSuccess] },
  },
};
export default meta;
type Story = StoryObj<typeof LoginPage>;

export const Default: Story = {};

export const Loading: Story = {
  parameters: {
    msw: { handlers: [authHandlers.loginSlow] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: /sign in/i });
    await userEvent.type(canvas.getByLabelText(/email/i), 'coach@example.com');
    await userEvent.type(canvas.getByLabelText(/password/i), 'password123');
    await userEvent.click(button);
    await expect(button).toBeDisabled();
  },
};

export const Error: Story = {
  parameters: {
    msw: { handlers: [authHandlers.loginFailure] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/email/i), 'bad@example.com');
    await userEvent.type(canvas.getByLabelText(/password/i), 'wrongpass');
    await userEvent.click(canvas.getByRole('button', { name: /sign in/i }));
    await expect(await canvas.findByRole('alert')).toBeInTheDocument();
  },
};
