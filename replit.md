# Down Detector

## Overview

Down Detector is a real-time uptime monitoring mobile application that alerts users when their monitored services go down. The app provides instant status visibility through high-contrast indicators (green/red) and displays response time analytics. Built as a React Native/Expo application with an Express backend, it connects to an external monitoring API to track URL availability.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React Native with Expo SDK 54
- Uses the new architecture (`newArchEnabled: true`)
- Supports iOS, Android, and web platforms
- Dark theme enforced (`userInterfaceStyle: "dark"`)

**Navigation**: React Navigation v7
- Bottom tab navigator with 4 tabs: Dashboard, Targets, Add Target, Settings
- Native stack navigators for each tab section
- Root stack for modal screens (Target Detail)

**State Management**:
- TanStack React Query for server state (API data caching, refetching)
- React Context for API key/URL configuration
- Local component state for forms and UI interactions

**Key Libraries**:
- `react-native-reanimated` for smooth animations
- `react-native-gesture-handler` for swipe interactions
- `expo-haptics` for tactile feedback
- `react-native-chart-kit` for response time graphs
- `date-fns` for date formatting

### Backend Architecture

**Framework**: Express.js v5 with TypeScript
- Runs on port 5000
- Primarily serves as a proxy and static file server
- CORS configured for Replit domains and localhost

**Current Backend Role**: The Express server is minimal - the app connects directly to an external API (`https://api.meonix.me` by default) for monitoring data. The backend handles:
- Serving the web build
- Development proxy configuration
- Landing page for non-web clients

### Data Layer

**ORM**: Drizzle with PostgreSQL dialect
- Schema defined in `shared/schema.ts`
- Currently has basic user schema (placeholder)
- Database migrations via `drizzle-kit`

**Note**: The actual target/check data comes from the external API, not the local database. The local database appears prepared for future authentication features.

### External API Integration

The app consumes an external Down Detector API with these endpoints:
- `GET /targets` - List monitored URLs
- `POST /targets` - Add new target
- `DELETE /targets/{id}` - Remove target
- `GET /targets/{id}/checks` - Get check history
- `GET /validate` - Validate API key
- `POST /notify/test` - Test notifications

Authentication via `x-api-key` header stored in AsyncStorage.

## External Dependencies

### Third-Party Services
- **External Monitoring API**: Default `https://api.meonix.me` (configurable in Settings)
  - Handles actual URL monitoring
  - Stores targets and check history
  - Authenticates via API key

### Database
- **PostgreSQL**: Connected via `DATABASE_URL` environment variable
- Used with Drizzle ORM for schema management

### Key Environment Variables
- `DATABASE_URL` - PostgreSQL connection string
- `REPLIT_DEV_DOMAIN` - Development domain for CORS/Expo
- `EXPO_PUBLIC_DOMAIN` - Public API domain for client

### Build & Development
- Expo CLI for React Native development
- `tsx` for TypeScript execution
- `esbuild` for server bundling
- ESLint with Expo config + Prettier