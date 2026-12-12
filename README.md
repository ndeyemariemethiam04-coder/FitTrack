# FitTrack – Workout, Nutrition & Fitness Tracker

FitTrack is a React Native (Expo) mobile app to log workouts, track nutrition and protein,
follow progress over time, and count daily steps with the phone's built-in sensor.
It was built for the Mobile Development course.

> TODO: add screenshots here (Home, Workout, Nutrition, Progress, Profile, dark and light mode)
> `![Home](docs/home.png)`

## Features

- **Authentication** with multiple accounts (email and password, Supabase Auth)
- **Home dashboard**: greeting, workout streak, steps ring, calories and protein bars, weekly activity, today's workouts
- **Workout tab**: exercise library with search and muscle-group filters, log sets, reps, weight or duration, shows your last numbers, personal-record alerts, history grouped by day
- **Nutrition tab**: calorie ring, protein, carbs and fat bars, Breakfast / Lunch / Dinner / Snacks, quick-add foods and custom meals
- **Progress tab**: volume per exercise over time, steps for the last 7 days, protein for the last 7 days
- **Profile tab**: daily goals (steps, calories, protein), dark/light mode switch, daily reminder, push status, logout
- **Device feature**: live step counter using the phone's pedometer sensor
- **Remote push notifications**: a notification is sent to the user's phone when a workout is saved
- **Bonus**: nutrition and protein tracker, dark/light theme (saved on the device), daily local reminder at 18:00, personal-record detection, progress charts

## Tech stack

| Area | Technology |
|---|---|
| App | React Native with Expo, React Navigation (bottom tabs) |
| State | React Context API and custom hooks |
| Backend and database | Supabase (Postgres, Auth, Row Level Security, Edge Functions, Database Webhooks) |
| Device feature | `expo-sensors` (Pedometer) |
| Push notifications | `expo-notifications`, Expo Push Service, Firebase Cloud Messaging (Android) |
| Charts and rings | `react-native-svg` and plain React Native views |
| Builds | EAS Build (Android APK) |
| Distribution | Firebase App Distribution |

## Architecture

```
┌──────────────────────────── React Native app (Expo) ────────────────────────────┐
│                                                                                 │
│  Providers (Context API)                                                        │
│    ThemeContext → AuthContext → ProfileContext → WorkoutsContext → NutritionContext
│                                                                                 │
│  Custom hooks:  useAuth · useProfile · useWorkouts · useNutrition · useTheme    │
│                 usePedometer (device sensor + sync)                             │
│                                                                                 │
│  Screens: Auth · Home · Workout · Nutrition · Progress · Profile                │
└───────────────────────────────┬─────────────────────────────────────────────────┘
                                │ supabase-js (HTTPS)
                                ▼
┌───────────────────────────── Supabase ──────────────────────────────┐
│  Auth (email/password)                                              │
│  Postgres: profiles · workouts · daily_steps · meals                │
│            Row Level Security on every table                        │
│  Database Webhook (INSERT on workouts) ──► Edge Function send-push  │
└──────────────────────────────────────┬──────────────────────────────┘
                                       ▼
                              Expo Push Service
                                       ▼
                       Firebase Cloud Messaging (FCM V1)
                                       ▼
                               Android device
```

### Remote push flow

1. When a user signs in, the app asks for notification permission, gets an Expo push token and saves it in `profiles.expo_push_token`.
2. When a workout is inserted into `workouts`, a Supabase Database Webhook calls the Edge Function `send-push`.
3. The function checks a shared secret header, reads the user's token and sends the message to the Expo Push API.
4. Expo forwards it through Firebase Cloud Messaging to the phone.
5. If the token is no longer valid (`DeviceNotRegistered`), the function removes it from the profile.

### Authentication and authorization

Users sign up and log in with email and password. Sessions are stored on the device with
AsyncStorage and refreshed automatically. Row Level Security policies on every table use
`auth.uid()`, so each account can read and write only its own rows, even with the public client key.

### Data model

| Table | Purpose | Main columns |
|---|---|---|
| `profiles` | One row per user | `id`, `display_name`, `expo_push_token`, `goal_steps`, `goal_calories`, `goal_protein` |
| `workouts` | Logged exercises | `user_id`, `exercise`, `sets`, `reps`, `weight_kg`, `duration_min`, `created_at` |
| `daily_steps` | One row per user per day | `user_id`, `day`, `steps` |
| `meals` | Logged food | `user_id`, `name`, `meal_type`, `calories`, `protein_g`, `carbs_g`, `fat_g`, `created_at` |

### Context API and custom hooks

| Context or hook | Responsibility |
|---|---|
| `AuthContext` / `useAuth` | Session, sign up, sign in, sign out, push registration |
| `ProfileContext` / `useProfile` | Profile and daily goals, optimistic updates |
| `WorkoutsContext` / `useWorkouts` | Workout list, add and delete, shared by Home, Workout and Progress |
| `NutritionContext` / `useNutrition` | Meals, today's totals, add and delete |
| `ThemeContext` / `useTheme` | Dark/light mode, saved on the device |
| `usePedometer` | Reads the step sensor, handles permissions and syncs steps to the database |

### Project structure

```
fittrack/
├── App.js
├── app.json
├── eas.json
├── google-services.json            (Firebase config for Android)
├── supabase/
│   ├── schema.sql                  (tables, RLS policies, signup trigger)
│   └── functions/send-push/index.ts
└── src/
    ├── components/ui.js            (Card, Ring, Bar, Bars, Sheet, Field, ...)
    ├── context/                    (Auth, Profile, Workouts, Nutrition, Theme)
    ├── hooks/usePedometer.js
    ├── data/                       (exercises.js, foods.js)
    ├── lib/                        (supabase.js, notifications.js)
    ├── screens/                    (Auth, Home, Workout, Nutrition, Progress, Profile)
    ├── utils/helpers.js
    └── theme.js
```

## Setup

### 1. Supabase

1. Create a project at supabase.com.
2. In the SQL Editor, run `supabase/schema.sql`, then run this extra SQL for goals and meals:

   ```sql
   alter table public.profiles
     add column if not exists goal_steps int default 8000,
     add column if not exists goal_calories int default 2200,
     add column if not exists goal_protein int default 120;

   create table public.meals (
     id uuid primary key default gen_random_uuid(),
     user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
     name text not null,
     meal_type text not null default 'snack',
     calories int not null default 0,
     protein_g numeric not null default 0,
     carbs_g numeric not null default 0,
     fat_g numeric not null default 0,
     created_at timestamptz default now()
   );
   create index on public.meals (user_id, created_at desc);
   alter table public.meals enable row level security;
   create policy "own meals all" on public.meals for all
     using (auth.uid() = user_id) with check (auth.uid() = user_id);
   ```
3. Authentication → Sign In / Providers → enable Email. For testing, confirm users or turn off email confirmation.

### 2. Environment variables

Create a `.env` file in the project root (never commit it):

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-KEY
```

### 3. Install and run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go. Authentication, workouts, nutrition, progress and the step counter work there.

### 4. Push function

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase secrets set WEBHOOK_SECRET=<a-random-string>
npx supabase functions deploy send-push --no-verify-jwt
```

Then in Supabase go to Database → Webhooks and create a hook named `workout_push`:
table `workouts`, event Insert, type Supabase Edge Function `send-push`, with the HTTP header
`x-webhook-secret` set to the same random string.

### 5. Firebase and EAS (Android build)

1. Create a Firebase project, add an Android app with the package name from `app.json`,
   and download `google-services.json` into the project root.
2. Generate a service account private key in Firebase (Project settings → Service accounts)
   and upload it to Expo with `eas credentials` (Android → Google Service Account → FCM V1).
3. Set the Supabase variables for the builds (`eas env:create`, or the `env` block in `eas.json`).
4. Build:

   ```bash
   eas login
   eas init
   eas build --profile preview --platform android        # standalone APK
   eas build --profile development --platform android    # development build
   ```

### 6. Distribution

The APK is uploaded to Firebase App Distribution and the tester is invited by email
(Release & Monitor → App Distribution → Releases → Distribute).

## Test accounts

> TODO: write a demo login here, for example `demo@example.com` / `your-password`,
> or tell the tester to use "Sign up".

## How to test

1. Sign up and allow notifications and activity permission.
2. Walk a few steps: the Home ring counts up.
3. Workout → pick an exercise → save. A push notification "Workout saved" arrives.
4. Nutrition → add a meal and check the calorie ring and protein bar.
5. Progress → see the volume chart for the exercise, steps and protein.
6. Profile → change goals, switch dark/light mode, enable the 18:00 reminder.
7. Create a second account and check that it cannot see the first account's data.

## Requirements checklist

| Requirement | Where |
|---|---|
| Authentication and authorization | Supabase Auth plus Row Level Security |
| Backend and database | Supabase Postgres and Edge Functions |
| Remote push notifications | Database Webhook, Edge Function, Expo Push, FCM |
| At least one device feature | Pedometer (step sensor) with permissions |
| Development build and Firebase App Distribution | EAS Build and Firebase App Distribution |
| Context API and custom hooks | 5 contexts and `usePedometer` |
| Bonus | Nutrition tracker, dark/light mode, reminder, personal records, charts |
| GitHub repository | TODO: add the repository link |
| README | This file |

## Known limitations

- On Android, the pedometer only counts while the app is running; the app continues from the
  total already saved for the day. On iOS it reads the full day from the motion coprocessor.
- Remote push needs a real device and a development or standalone build (not Expo Go on Android).
  iOS builds and push need a paid Apple Developer account.
- Food values in `src/data/foods.js` are approximate.

## Author

NDEYE MARIEME THIAM# FitTrack
