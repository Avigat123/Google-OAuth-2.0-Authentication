# Margins — Auth Sandbox

A small two-page React + Vite app for testing email sign-in/sign-up, Google Identity Services (OAuth 2.0) sign-in, and redirect routing back to the home page.

## Features

- **Two-page routing** with `react-router-dom`:
  - `/` — Home page with studio photography and an active session strip (`Verified`, provider, sign-in time, toggleable JSON payload viewer, and sign out).
  - `/login` and `/signup` — Split-screen sign-in and account creation tabs sharing a single auth page.
- **Google Sign-In (GSI)** using `window.google.accounts.id.initialize` and `renderButton` with `VITE_GOOGLE_CLIENT_ID`.
- **Local email auth** stored in `localStorage` for quick offline testing, with validation, password visibility toggle, and a simulated forgot-password preview notice.
- **Interactive hover typography** (`RedInkText`) with cursor-tracking vermilion ink and wavy underlines.

## Getting Started

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables**

   Create a `.env` file in the project root with your Google OAuth 2.0 Web Client ID:

   ```env
   VITE_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```

   In Google Cloud Console, add `http://localhost:5173` under **Authorized JavaScript origins** for your OAuth client.

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open `http://localhost:5173`. Restart `npm run dev` whenever you edit `.env`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## How Auth Works

- Session state lives in `src/context/AuthContext.jsx` and persists in `localStorage` under `margins_session_v1`.
- Local email accounts are stored under `margins_users_v1`.
- Google Identity Services loads from `https://accounts.google.com/gsi/client` in `index.html`. On sign-in, `AuthPage.jsx` reads `response.credential`, decodes the JWT payload for local display, calls `signInWithGoogle(profile)`, and redirects to `/`.

> **Sandbox note:** Both local passwords in `localStorage` and client-side JWT decoding (`decodeJwtPayload`) are strictly for local practice. In a real app, hash passwords on a server and verify Google's ID token (`response.credential`) on your backend before creating a session.

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx                   # Route definitions (/, /login, /signup)
    ├── main.jsx                  # React entry point
    ├── styles.css                # Layout, typography, and hover ink styles
    ├── assets/
    │   ├── editorial-vase-1.jpg
    │   └── editorial-vase-2.jpg
    ├── components/
    │   ├── Header.jsx            # Top nav bar
    │   └── RedInk.jsx            # Pointer-tracking red hover text
    ├── context/
    │   └── AuthContext.jsx       # Email + Google session state
    └── pages/
        ├── AuthPage.jsx          # Sign-in / create account + Google button
        └── HomePage.jsx          # Landing + verified session view
```

## Tech Stack

- React 19
- Vite 6
- React Router 7
- Google Identity Services (`gsi/client`)
