import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the home page with restaurants', () => {
  render(<App />);
  expect(screen.getByText(/delivered fast/i)).toBeInTheDocument();
  expect(screen.getByText('Cairo Grill House')).toBeInTheDocument();
});
