import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import questsReducer from '../store/questsSlice';
import playerReducer from '../store/playerSlice';
import plannerReducer from '../store/plannerSlice';
import studyReducer from '../store/studySlice';
import Hub from '../pages/Hub';

const renderHub = () => {
  const store = configureStore({
    reducer: {
      quests: questsReducer,
      player: playerReducer,
      planner: plannerReducer,
      study: studyReducer
    }
  });

  return render(
    <Provider store={store}>
      <AuthProvider>
        <MemoryRouter>
          <Hub />
        </MemoryRouter>
      </AuthProvider>
    </Provider>
  );
};

describe('Hub Guild Oracle REST API UI tests', () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('shows loading then renders quote from REST API', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 42,
        quote: 'Discipline is the bridge between goals and accomplishment.',
        author: 'Jim Rohn'
      })
    });

    renderHub();
    expect(screen.getByText(/Consulting the Arcane Oracle/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText(/Discipline is the bridge between goals and accomplishment/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Jim Rohn/i)).toBeInTheDocument();
  });

  test('shows error banner and recovers on retry button click', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 503
    });

    renderHub();

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/503/i);
    });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 7,
        quote: 'Small daily improvements lead to stunning results.',
        author: 'Robin Sharma'
      })
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Connection/i }));

    await waitFor(() => {
      expect(screen.getByText(/Small daily improvements lead to stunning results/i)).toBeInTheDocument();
    });
  });
});
