import type { Preview } from '@storybook/react';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { MemoryRouter } from 'react-router-dom';
import '../src/index.css';

initialize();

const preview: Preview = {
  parameters: {
    layout: 'fullscreen',
  },
  loaders: [mswLoader],
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};

export default preview;
