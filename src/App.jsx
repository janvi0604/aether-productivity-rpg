import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import Toast from './components/Toast';

import Login from './pages/Login';
import WorldMap from './pages/WorldMap';
import Hub from './pages/Hub';
import QuestHall from './pages/QuestHall';
import DailyPlanner from './pages/DailyPlanner';
import StudySanctuary from './pages/StudySanctuary';
import Shop from './pages/Shop';
import Achievements from './pages/Achievements';

export const App = () => {
  return (
    <>
      <Routes>
        {/* Public Login Entry Gate */}
        <Route path="/login" element={<Login />} />

        {/* Protected Realm Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/" element={<WorldMap />} />
            <Route path="/hub" element={<Hub />} />
            <Route path="/quests" element={<QuestHall />} />
            <Route path="/planner" element={<DailyPlanner />} />
            <Route path="/study" element={<StudySanctuary />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/achievements" element={<Achievements />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toast />
    </>
  );
};

export default App;
