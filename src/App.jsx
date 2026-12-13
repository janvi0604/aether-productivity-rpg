import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout';
import Toast from './components/Toast';
import PageLoader from './components/PageLoader';

// Code splitting & lazy loading for production optimization
const Login = lazy(() => import('./pages/Login'));
const WorldMap = lazy(() => import('./pages/WorldMap'));
const Hub = lazy(() => import('./pages/Hub'));
const QuestHall = lazy(() => import('./pages/QuestHall'));
const DailyPlanner = lazy(() => import('./pages/DailyPlanner'));
const StudySanctuary = lazy(() => import('./pages/StudySanctuary'));
const Shop = lazy(() => import('./pages/Shop'));
const Achievements = lazy(() => import('./pages/Achievements'));

export const App = () => {
  return (
    <>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Login Entry Gate */}
          <Route path="/login" element={<Login />} />

          {/* Protected Realm Routes (Nested Layout Routing) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/" element={<WorldMap />} />

              {/* Nested Hub routes */}
              <Route path="/hub" element={<Hub />}>
                <Route path="oracle" element={<Hub />} />
              </Route>

              {/* Dynamic Quest inspection route */}
              <Route path="/quests" element={<QuestHall />} />
              <Route path="/quests/:questId" element={<QuestHall />} />

              {/* Dynamic Study tab route */}
              <Route path="/study" element={<StudySanctuary />} />
              <Route path="/study/:section" element={<StudySanctuary />} />

              <Route path="/planner" element={<DailyPlanner />} />
              <Route path="/shop" element={<Shop />} />
              <Route path="/achievements" element={<Achievements />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>

      <Toast />
    </>
  );
};

export default App;
