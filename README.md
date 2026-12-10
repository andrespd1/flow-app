# Flow

Flow is a mobile-first event coordination app. You create an event, invite friends from your contacts, and during the event everyone gets AI-generated photo prompts ("Frame the main pool area so you can remember the party layout and the overall vibe later") that they capture with a dual front/back camera. The photos are collected into a shared event feed.

> **Status:** Development has stopped and the app was never publicly released. The code is published as-is for reference and learning. It isn't maintained, and issues and PRs probably won't get a response.


https://github.com/user-attachments/assets/006414c2-eff2-46d2-a100-b2934fe297c6


<p align="center">
  <img src="docs/screenshots/01-welcome.png" width="200" alt="Welcome screen" />
  <img src="docs/screenshots/02-create-event.png" width="200" alt="Create event" />
  <img src="docs/screenshots/03-event-details.png" width="200" alt="Event details with map and weather" />
</p>
<p align="center">
  <img src="docs/screenshots/04-feed-live.png" width="200" alt="Feed with a live event" />
  <img src="docs/screenshots/05-photo-missions.png" width="200" alt="AI-generated photo missions" />
  <img src="docs/screenshots/06-profile.png" width="200" alt="Profile with activity calendar" />
</p>

## Features

- **Phone number auth** with OTP via Twilio Verify, JWT sessions and token blacklisting on logout
- **Events**: create, edit and cancel events with location (Google Maps / Places), date and time, visibility and weather forecast (OpenWeatherMap)
- **Invitations** from your phone contacts, with accept/decline and push notifications (Expo)
- **AI photo prompts**: a multi-step LLM pipeline generates a set of photo challenges tailored to each event and distributes them across the participants
- **Dual camera capture**: front and back photos taken together and uploaded as a pair
- **Event feed** of everyone's photos, stored in Cloudinary and Google Cloud Storage
- **Scheduled jobs** that activate and complete events, send notifications, retry failed pipeline runs and clean up expired tokens
- **i18n** in English and Spanish across the backend, mobile and web apps
- **Landing site** with a waitlist, short links for sharing events, and privacy/support pages

## Tech stack

| Area | Stack |
| --- | --- |
| Mobile | React Native, Expo (dev client, EAS Build/Update), React Navigation, react-hook-form, Sentry, Mixpanel |
| Backend | Node.js, Express, TypeScript, Prisma, PostgreSQL, Zod, Winston, node-cron, Swagger |
| Web | Next.js, Tailwind CSS, Framer Motion, next-intl |
| Services | OpenAI (Responses API), Twilio Verify, Cloudinary, Google Cloud Storage, Google Maps, OpenWeatherMap, Expo Push |

## Repository layout

npm workspaces monorepo:

```
apps/
  backend/   Express REST API, Prisma schema & migrations, cron jobs, AI pipeline
  mobile/    Expo / React Native app (iOS & Android)
  web/       Next.js landing page, waitlist, short-link redirects
packages/
  shared/    @flow/shared: request/response types, enums and Zod schemas used by all apps
```

## AI photo prompt pipeline

When an event is created, or a new participant joins, the backend runs a pipeline that turns the event into a set of photo prompts for its participants. Each step is persisted (`EventPromptPipelineRun` / `EventPromptPipelineStep`), so runs can be retried or resumed. A concurrency guard prevents duplicate runs for the same event.

1. **Quality gate**: checks whether the event has enough context to generate good prompts
2. **Budget proposal**: decides how many prompts the event should get
3. **Spec pool**: generates candidate prompt specs (shot type, phase of the event, social risk)
4. **Critic**: reviews the candidates
5. **Rewrite**: revises the specs the critic flagged
6. **Distribution**: deterministically assigns prompt instances to participants
7. **Render locales**: renders the final prompt text in each participant's language

Code lives in `apps/backend/src/services/photoPromptsService.ts` and `apps/backend/src/services/pipeline/`.

> **Note:** The LLM steps use OpenAI *stored prompts*, referenced by ID in `apps/backend/src/services/openaiService.ts`. The prompt text lives in the original OpenAI project and isn't part of this repo, so to run the pipeline you'll need to write your own prompts and replace those IDs.

## Getting started

### Requirements

- Node.js >= 20, npm >= 10
- PostgreSQL
- Xcode and/or Android Studio for the mobile app (it uses an Expo dev client, not Expo Go)
- Accounts for any of the third-party services you want to use (see below)

### Install

```bash
npm install          # also builds @flow/shared via postinstall
```

### Environment variables

Each app reads its own `.env` file. None are committed.

<details>
<summary><code>apps/backend/.env</code></summary>

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | Auth tokens |
| `PORT`, `NODE_ENV`, `CURRENT_ENV`, `LOGGING_LEVEL` | Server config |
| `CORS_ORIGIN` | Allowed origin (defaults to `*` if unset) |
| `API_BASE_URL`, `FALLBACK_REDIRECT_URL` | Short links |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_MESSAGING_SERVICE_SID` | OTP |
| `OPENAI_API_KEY` | Photo prompt pipeline |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET_KEY` | Event photos |
| `GCP_PROJECT_ID`, `GCP_KEY_FILE` or `GCP_SERVICE_ACCOUNT_KEY`, `GCP_EVENT_PHOTOS_BUCKET_NAME`, `GCP_PROFILE_PICTURES_BUCKET_NAME` | Storage |
| `GCP_MAPS_API_KEY` | Places / geocoding |
| `OPENWEATHER_API_KEY` | Event weather |
| `APP_REVIEW_MODE`, `APP_REVIEW_PHONE`, `APP_REVIEW_OTP` | Optional demo login for App Store review |

</details>

<details>
<summary><code>apps/mobile/.env</code></summary>

| Variable | Purpose |
| --- | --- |
| `API_URL` | Backend URL for release builds (dev builds use `localhost`) |
| `GCP_MAPS_API_KEY_IOS`, `GCP_MAPS_API_KEY_ANDROID` | Native maps |
| `SENTRY_DSN`, `MIXPANEL_TOKEN` | Optional monitoring / analytics |

Android push notifications also need a `google-services.json` from Firebase in `apps/mobile/`.

</details>

<details>
<summary><code>apps/web/.env</code></summary>

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional Google Analytics |

</details>

### Database

```bash
npm run prisma:generate
npm run prisma:push      # local development only; use prisma:deploy for migrations
```

### Run

```bash
npm run dev:backend      # API on :3000, Swagger docs at /api-docs
npm run dev:web          # Next.js on :3001
npm run dev:ios          # or dev:android, builds and runs the Expo dev client
```

After changing `packages/shared`, rebuild it with `npm run build:shared`.

## If you deploy this

The code was written for a private deployment. If you deploy it, at minimum:

- Set `CORS_ORIGIN` explicitly
- Consider disabling or protecting the Swagger UI at `/api-docs`
- Keep `APP_REVIEW_MODE` off unless you're going through store review
- Use your own EAS project, bundle IDs and API domain. `apps/mobile/app.config.js` and `eas.json` still point at the original ones.

## Contributors

Built by [Andrés Peña](https://github.com/andrespd1), with contributions from [Laura Isabela Martínez](https://github.com/isamgalindo).

## License

[MIT](LICENSE)
