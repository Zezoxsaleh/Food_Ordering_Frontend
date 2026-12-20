import { render, screen } from '@testing-library/react';
import { test, expect } from 'vitest';
import App from './App';

test('renders the home page with restaurants', async () => {
  render(<App />);
  expect(screen.getByText(/delivered fast/i)).toBeInTheDocument();
  expect((await screen.findAllByText('Cairo Grill House')).length).toBeGreaterThan(0);
});
