// src/DashBoard.test.tsx
import { describe, test, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import configureStore from 'redux-mock-store';
import { thunk } from 'redux-thunk';
import { MemoryRouter } from 'react-router-dom';
import { Dashboard } from './pages/Dashboard';

// --- mock store + middlewares ---
const middlewares = [thunk];
const mockStore = configureStore(middlewares);
let store: any;

// --- react-query клиент ---
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
    },
  },
});

// --- общий wrapper для рендера ---
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <Provider store={store}>
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/dashboard']}>
        {children}
      </MemoryRouter>
    </QueryClientProvider>
  </Provider>
);

// валидный токен (как у тебя)
const VALID_MOCK_TOKEN =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6OCwiaWF0IjoxNzY0NzAzNjI0LCJleHAiOjE3NjQ3OTAwMjR9.FSi1Bn-s_fEH7a9Rfy3_oOzcLDkDBAI8sP6Xi7SVvGA';

describe('Dashboard Component', () => {
  beforeEach(() => {
    store = mockStore({
      transactions: { items: [] },
      categories: { items: [] },
      auth: { token: VALID_MOCK_TOKEN },
    });
    store.clearActions();
  });

  test('renders loading state initially', () => {
    render(<Dashboard />, { wrapper });
    expect(screen.getByText(/Current Balance/i)).toBeInTheDocument();
  });

  test('opens transaction form when clicking "Add Transaction"', async () => {
    render(<Dashboard />, { wrapper });

    const user = userEvent.setup();

    const addButton = await screen.findByRole('button', {
      name: /\+ Add Transaction/i,
    });

    await user.click(addButton);

    // MUI TextField: ищем по label, а не placeholder
    expect(await screen.findByLabelText(/Amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Comment/i)).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: /Save/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Cancel/i })
    ).toBeInTheDocument();
  });

  test('fills form and cancels', async () => {
    render(<Dashboard />, { wrapper });
    const user = userEvent.setup();

    // Открываем форму
    await user.click(
      await screen.findByRole('button', { name: /\+ Add Transaction/i })
    );

    // Берём поля по label
    const amountInput = await screen.findByLabelText(/Amount/i);
    const commentInput = screen.getByLabelText(/Comment/i);

    await user.type(amountInput, '5000');
    await user.type(commentInput, 'Test comment');

    // Жмём Cancel
    await user.click(
      screen.getByRole('button', { name: /Cancel/i })
    );

    // Ждём, пока форма исчезнет
    await waitFor(() => {
      expect(screen.queryByLabelText(/Amount/i)).not.toBeInTheDocument();
    });
  });
});
