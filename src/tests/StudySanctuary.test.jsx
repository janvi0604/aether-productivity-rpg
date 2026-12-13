import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import questsReducer from '../store/questsSlice';
import playerReducer from '../store/playerSlice';
import plannerReducer from '../store/plannerSlice';
import studyReducer from '../store/studySlice';
import StudySanctuary from '../pages/StudySanctuary';

const renderStudy = (initialRoute = '/study/library') => {
  const store = configureStore({
    reducer: {
      quests: questsReducer,
      player: playerReducer,
      planner: plannerReducer,
      study: studyReducer
    }
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/study" element={<StudySanctuary />} />
            <Route path="/study/:section" element={<StudySanctuary />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    )
  };
};

describe('StudySanctuary REST API & UI tests', () => {
  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  test('renders loading state then displays fetched Arcane Library books', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        numFound: 1,
        docs: [
          {
            key: '/works/OL1W',
            title: 'Eloquent JavaScript',
            author_name: ['Marijn Haverbeke'],
            first_publish_year: 2011,
            edition_count: 5,
            subject: ['JavaScript', 'Programming']
          }
        ]
      })
    });

    renderStudy('/study/library');
    expect(screen.getByText(/Searching the Arcane Library archives/i)).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Eloquent JavaScript')).toBeInTheDocument();
    });
    expect(screen.getByText(/Marijn Haverbeke/i)).toBeInTheDocument();
  });

  test('displays error state and retries REST API request cleanly', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network offline'));

    renderStudy('/study/library');

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/Network offline/i);
    });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        numFound: 1,
        docs: [
          {
            key: '/works/OL2W',
            title: 'Clean Code',
            author_name: ['Robert C. Martin'],
            first_publish_year: 2008,
            edition_count: 10
          }
        ]
      })
    });

    fireEvent.click(screen.getByRole('button', { name: /Retry Search/i }));

    await waitFor(() => {
      expect(screen.getByText('Clean Code')).toBeInTheDocument();
    });
  });

  test('handles empty API result state gracefully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ numFound: 0, docs: [] })
    });

    renderStudy('/study/library');

    await waitFor(() => {
      expect(screen.getByText(/No Ancient Tomes Found/i)).toBeInTheDocument();
    });
  });
});
