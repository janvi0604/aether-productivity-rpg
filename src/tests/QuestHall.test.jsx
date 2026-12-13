import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import questsReducer from '../store/questsSlice';
import playerReducer from '../store/playerSlice';
import plannerReducer from '../store/plannerSlice';
import studyReducer from '../store/studySlice';
import QuestHall from '../pages/QuestHall';

const createTestStore = () =>
  configureStore({
    reducer: {
      quests: questsReducer,
      player: playerReducer,
      planner: plannerReducer,
      study: studyReducer
    }
  });

const renderQuestHall = (initialRoute = '/quests') => {
  const store = createTestStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[initialRoute]}>
          <Routes>
            <Route path="/quests" element={<QuestHall />} />
            <Route path="/quests/:questId" element={<QuestHall />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    )
  };
};

describe('QuestHall integration & UI tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('shows validation error when submitting a short quest name', () => {
    renderQuestHall();
    const titleInput = screen.getByLabelText(/Quest \/ Task Title/i);
    fireEvent.change(titleInput, { target: { value: 'Hi' } });
    fireEvent.click(screen.getByRole('button', { name: /POST BOUNTY TO BOARD/i }));

    expect(screen.getByText(/at least 3 characters long/i)).toBeInTheDocument();
  });

  test('adds a new quest and awards XP & Coins on completion', () => {
    const { store } = renderQuestHall();
    const initialCoins = store.getState().player.coins;

    fireEvent.change(screen.getByLabelText(/Quest \/ Task Title/i), {
      target: { value: 'Write Jest Unit Tests' }
    });
    fireEvent.change(screen.getByLabelText(/Priority Level/i), {
      target: { value: 'High' }
    });
    fireEvent.click(screen.getByRole('button', { name: /POST BOUNTY TO BOARD/i }));

    expect(screen.getByText('Write Jest Unit Tests')).toBeInTheDocument();

    const checkbox = screen.getByLabelText('Mark Write Jest Unit Tests completed');
    fireEvent.click(checkbox);

    expect(store.getState().player.coins).toBe(initialCoins + 20);
  });

  test('opens Quest Detail Modal via dynamic route /quests/:questId', async () => {
    renderQuestHall();
    const inspectBtn = screen.getAllByTitle(/Inspect quest details/i)[0];
    fireEvent.click(inspectBtn);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
    expect(screen.getByText(/Dynamic Route:/i)).toBeInTheDocument();
  });
});
