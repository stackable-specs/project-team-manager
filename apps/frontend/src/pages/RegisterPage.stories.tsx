import type { Meta, StoryObj } from '@storybook/react';
import { expect, userEvent, within } from '@storybook/test';
import { authHandlers } from '../mocks/handlers';
import { RegisterPage } from './RegisterPage';

const meta: Meta<typeof RegisterPage> = {
  component: RegisterPage,
  tags: ['autodocs'],
  parameters: {
    msw: { handlers: [authHandlers.registerSuccess] },
  },
};
export default meta;
type Story = StoryObj<typeof RegisterPage>;

export const Default: Story = {};

export const Error: Story = {
  parameters: {
    msw: { handlers: [authHandlers.registerFailure] },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/display name/i), 'Coach Smith');
    await userEvent.type(canvas.getByLabelText(/email/i), 'taken@example.com');
    await userEvent.type(canvas.getByLabelText(/password/i), 'password123');
    await userEvent.click(canvas.getByRole('button', { name: /create account/i }));
    await expect(await canvas.findByRole('alert')).toBeInTheDocument();
  },
};
