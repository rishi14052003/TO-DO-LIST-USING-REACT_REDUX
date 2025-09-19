import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import store from './app/store';
import App from './App';

test('shows the todo list and task input', () => {
  render(<Provider store={store}><App /></Provider>);
  expect(screen.getByRole('heading', { name: /to-do list/i })).toBeInTheDocument();
  expect(screen.getByRole('textbox')).toBeInTheDocument();
});
