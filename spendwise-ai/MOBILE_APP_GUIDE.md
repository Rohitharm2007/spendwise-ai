# SpendWise AI — Mobile App & Play Store Guide

This covers two things, in order:
1. **PWA (already working)** — install the app on your phone right now, no store needed
2. **Android app packaging** — turn it into a real APK/AAB you can submit to the Play Store

---

## Part 1: PWA — install on your phone today

This is already set up in the code. No extra steps needed beyond running the app.

### How to install it

1. Run the backend and frontend as usual (see main `README.md`)
2. On your phone (same Wi-Fi as your laptop), open Chrome and go to:
   ```
   http://<your-laptop-ip>:5173
   ```
3. Tap the browser menu (⋮) → **"Add to Home Screen"** / **"Install app"**
4. It now has its own icon and opens full-screen, like a real app

**Limitation:** this only works while your laptop is running both servers on the same network. For it to work anywhere (like a real published app), the backend needs to be hosted online — see the note at the end of Part 2.

---

## Part 2: Android app (APK/AAB) for the Play Store

### What's already done for you in this project
- Capacitor is installed and configured (`frontend/capacitor.config.ts`)
- The native Android project already exists at `frontend/android/`
- The web app is synced into that Android project

### What you still need to do (on your own laptop — this can't be done in this chat)

You'll need **Android Studio** installed, since building an APK/AAB requires the Android SDK, which isn't available here.

#### Step 1: Deploy your backend online

Right now your Flask backend only runs on `localhost`. A real installed app on someone else's phone can't reach your laptop. You need to host it somewhere permanent, e.g.:
- [Render](https://render.com) (free tier available)
- [Railway](https://railway.app)
- [PythonAnywhere](https://www.pythonanywhere.com)

Once deployed, you'll get a URL like `https://spendwise-backend.onrender.com`.

#### Step 2: Point the app at your live backend

In `frontend/`, copy `.env.example` to `.env` and set:
```
VITE_API_URL=https://your-actual-backend-url.com
```

#### Step 3: Rebuild and sync

```bash
cd frontend
npm install
npm run build
npx cap sync android
```

#### Step 4: Open in Android Studio

```bash
npx cap open android
```
This opens the `frontend/android` folder as an Android Studio project.

#### Step 5: Build the app package

In Android Studio:
- **Build → Generate Signed Bundle / APK**
- Choose **Android App Bundle (AAB)** — this is what Play Store requires (not a plain APK)
- Create a new signing key when prompted (**save this file and password somewhere safe** — you'll need the same key for every future update)
- Build the release AAB

#### Step 6: Create a Play Store listing

1. Go to [Google Play Console](https://play.google.com/console) and sign in
2. Pay the one-time **$25 registration fee** (Google account, not something I can do for you)
3. Create a new app → fill in name, description, category
4. Upload your AAB file
5. Add:
   - App icon (already generated for you at `frontend/public/icon-512.png`)
   - At least 2 screenshots (take these from your phone/emulator)
   - A short and full description
   - A **privacy policy URL** (required — even a simple one-page site explaining you store expense data)
6. Submit for review (Google typically takes a few days to a couple weeks for a new developer account)

---

## Quick reference: what's in this project for mobile

| File/folder | Purpose |
|---|---|
| `frontend/vite.config.js` | PWA manifest + service worker config |
| `frontend/public/icon-*.png` | App icons (192px, 512px, maskable) |
| `frontend/capacitor.config.ts` | Capacitor app ID and settings |
| `frontend/android/` | Native Android project (open this in Android Studio) |
| `frontend/.env.example` | Template for pointing the app at your live backend |

## Notes

- App ID is set to `com.spendwise.ai` — you can change this in `capacitor.config.ts`, but you must do it **before** your first Play Store upload (it can't be changed later for the same app).
- Every future update to the app must be signed with the **same** signing key from Step 5, or Play Store will reject it.
- iOS (App Store) packaging follows a similar Capacitor process (`npx cap add ios`) but requires a Mac with Xcode and a $99/year Apple Developer account — not covered here, ask if you want that too.
