# AETHER — Gamified Productivity RPG & Smart Planner

React 18 + Redux Toolkit + React Router v6 + Context API frontend application preserving the AETHER dark fantasy RPG theme and interactive floating-island World Map.

## Key Technical Features (FEE-II Evaluation-III)
- **Theme & World Map Preserved**: Retains the dark navy celestial theme (`#070b14`), glowing hotspots, and home screen map (`public/images/map.png`).
- **React 18 Architecture**: Functional components, JSX, props, composition (`Modal`, `Tabs`, `Pagination`, `QuestCard` with `React.memo`, `PageLoader`), and hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`, plus custom `useDebounce`).
- **Nested & Dynamic Routing**: React Router v6 with protected layout routes (`ProtectedRoute`, `AppLayout`), nested hub route (`/hub/oracle`), and dynamic routes (`/quests/:questId`, `/study/:section`).
- **Global & Local State Management**: Auth via React Context API (`AuthContext`) + Quests, Planner, Study, and Player progression via Redux Toolkit (`src/store/`).
- **REST API Integration**: `src/services/api.js` integrates live third-party REST APIs (Daily Wisdom Oracle in `Hub` and Open Library Book Search in `StudySanctuary`) with `fetch`, `AbortController`, loading, success, empty, error, retry, and pagination states.
- **Performance Optimizations**: Route-based code splitting and lazy loading via `React.lazy` & `Suspense`, plus memoization (`React.memo`, `useMemo`, `useCallback`).
- **Testing & Deployment**: Jest + React Testing Library test suite (`npm test`), `.env.example`, `vercel.json`, and `netlify.toml`.

## Scripts
```bash
npm install
npm run dev      # Start Vite development server (port 3000)
npm test         # Run Jest + React Testing Library suite
npm run build    # Create optimized production bundle in dist/
```
