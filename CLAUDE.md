# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development
```bash
npm run start:dev        # Start dev server (port 8082) with development env
npm run start:staging    # Start with staging environment
npm run start:prod       # Start with production environment
npm run android          # Launch Android with dev env
npm run ios              # Launch iOS with dev env
```

### Builds (via EAS)
```bash
npm run build -- --env development --platform android   # Android dev build
npm run build -- --env staging --platform ios           # iOS staging build
npm run build:android:bundle                             # Android bundle build
```

### TestFlight (local Xcode, no EAS)
```bash
npm run ios:testflight                   # Release build with .env.production, uploaded to TestFlight
npm run ios:testflight -- --no-upload    # Same build, stops at a signed .ipa
```
It builds the files in this folder as they are, uncommitted changes included.

### Code Quality
```bash
npm run lint             # ESLint via Expo lint
```

There is no test suite configured in this project.

## Architecture

### Routing
Expo Router with file-based routing. All screens live in `app/`. The root `app/_layout.tsx` wraps the app with `TripProvider`, `SafeAreaProvider`, and `ThemeProvider`. Navigation uses a single `Stack` with `headerShown: false` globally; screens manage their own headers.

### State Management
React Context API only — no Redux or Zustand. `contexts/TripContext.tsx` holds trip planning state (selected cities, dates, trip details) across the multi-step create-trip flow. State is in-memory and not persisted across app restarts. `clearTripDataGlobally()` is called on logout.

### API / Services Layer
`services/http-client.ts` is a singleton HTTP client with:
- Automatic JWT token injection via `TokenManager`
- 401 handling with token refresh + request queue (pending requests are replayed after refresh)
- Network activity monitoring integration
- AbortSignal support

Three backend services, each with its own base URL from environment config:
- **User Service** — auth, profile (`services/auth/`, `services/profile/`)
- **Travel Service** — trips, cities (`services/trip/`, `services/city/`)
- **Recommendation Service** — recommendations (`services/recommendation/`)

`services/api-config.ts` centralizes all base URLs and timeout config.

### Languages
The app is in English and Turkish. It starts in the phone's language; the choice from the profile menu is saved on the device.
- Every text a user can see or hear lives in `i18n/en.ts` and `i18n/tr.ts`; a key missing in Turkish fails the type check. Components read it with `useStrings()`, code outside React with `getStrings()`.
- Format dates and numbers with `getLocale()`, money with `formatMoney()`, and show server errors through `getErrorText()`.
- Trips, cities and interests come translated from the server, which follows the `Accept-Language` header `http-client.ts` sends. A screen that loads them reloads when `useLanguage()` changes.

### Forvuno SDK
`@forvuno/sdk` (source and README in the `forvuno/forvuno-sdk` repo) is installed from the packed file in `vendor/`. It needs Expo 58 or later. To update it, `npm pack` a new version there into `vendor/` and `npm install` that file.
- Dev tools bubble (console logs, network inspector): mounted in `app/_layout.tsx`, on only when `devTools/flag.ts` allows it. `devTools/install.ts` must stay the first import there.
- `ForvunoProvider` passes the app's primary colour to the SDK's screens.
- `@forvuno/sdk/subscriptions` is not used: Tripvuno sells nothing.

### Environment Configuration
Environment variables are loaded via `dotenv-cli` from `.env.development`, `.env.staging`, or `.env.production`. All vars must be prefixed with `EXPO_PUBLIC_`. `utils/env-config.ts` validates required vars on import and provides typed accessors.

Required vars:
```
EXPO_PUBLIC_RECOMMENDATION_SERVICE_URL
EXPO_PUBLIC_USER_SERVICE_URL
EXPO_PUBLIC_TRAVEL_SERVICE_URL
EXPO_PUBLIC_API_TIMEOUT          # default: 10000ms
EXPO_PUBLIC_ENABLE_NETWORK_MONITOR
EXPO_PUBLIC_NODE_ENV             # development | staging | production
```

EAS build profiles in `eas.json` define per-environment values for CI/CD builds.

### Path Aliases
TypeScript is configured with `@/*` mapping to the project root (via `tsconfig.json` and `babel.config.js` module-resolver). Use `@/components/...`, `@/services/...`, etc. for imports.

## Design System

Documented in `.github/copilot/DESIGN_SYSTEM.md`. Key values to use consistently:

**Look:** photo-led. City photos come from the backend (`imageUrl`, S3); `CityPhoto` shows a shared drawing when there is none. Keep icons next to facts and choices.

**Colors:**
- Light and dark palettes are in `constants/Colors.ts`; the app follows the phone's setting. Write styles with `themedStyles((palette) => ({ ... }))` and read single colours with `usePalette()`, both from `hooks/usePalette.ts`. Never use `Colors.light` in a screen.
- `palette.backgroundSecondary` is the page, `palette.background` the cards and inputs on it, `palette.text` / `palette.icon` primary and secondary text.
- `ON_COLOR` (white), `BRAND` and `BRAND_DARK` are the same in both themes: use `ON_COLOR` for text on photos and the primary button.

**Spacing:** 8px grid system (4, 8, 12, 16, 20, 24, 32, 40, 48px)

**Border radius:** 16px (inputs) / 20px (cards, photo tiles) / 28px (buttons)

**Touch targets:** minimum 44px for all interactive elements

**Shadows:** none on cards and buttons.

Reusable UI primitives are in `components/ui/` (PhotoScreen, CityPhoto, IconText, Button, TextField, ScreenHeader, RouteLine, SearchBar).
