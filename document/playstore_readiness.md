# Google Play Store Readiness Checklist — Rajbhar Matrimonial

This document lists everything currently missing or requiring configuration in the codebase before publishing **Rajbhar Matrimonial** (`com.rajbharmatrimonial`) to the Google Play Store.

---

## 1. Critical Blockers (Must Fix Before Release)

### 1.1 Production API URL (`src/services/api.ts`)
- **Current state**: Line 4 has `const BASE_URL = 'http://192.168.1.16:8000/api';` (a local LAN IP over HTTP).
- **Required**: Update `BASE_URL` to your live **HTTPS** production backend URL (e.g., `https://api.yourdomain.com/api`). Android blocks cleartext HTTP traffic by default in release builds.

### 1.2 Release Keystore & Signing Config (`android/app/build.gradle`)
- **Current state**: Only `android/app/debug.keystore` exists, and `buildTypes.release` (line 103) uses `signingConfig signingConfigs.debug`.
- **Required**:
  1. Generate a release upload keystore (`keytool -genkeypair ...`).
  2. Configure `signingConfigs.release` in `android/app/build.gradle` (using `gradle.properties` / environment variables—never commit keystore passwords to git).
  3. Build an Android App Bundle (`.aab`) via `cd android && ./gradlew bundleRelease`.

### 1.3 Firebase Release SHA-1 / SHA-256
- **Current state**: Google Sign-In (`@react-native-google-signin/google-signin`) works with the debug keystore SHA-1.
- **Required**: Add the **release keystore** SHA-1/SHA-256 (and Google Play App Signing SHA-1 from Play Console) to **Firebase Console → Project Settings → Your Android App**, then download the updated `google-services.json` if needed. Without this, Google Sign-In will fail with `DEVELOPER_ERROR` in the Play Store build.

---

## 2. Google Play Policy & Compliance Requirements

### 2.1 In-App Account Deletion
- **Current state**: Users can log out (`logoutUser`), but there is **no** endpoint or UI option to permanently delete their account and data.
- **Required by Google Play**: Any app that lets users create an account must provide an **in-app account deletion** option (e.g., in `ProfileScreen` → Account Settings → Delete Account) plus a web URL for deletion requests.

### 2.2 User Reporting & Blocking (UGC / Matrimonial Safety)
- **Current state**: Users can connect and chat (`ChatScreen`, `UserProfileScreen`), but there is **no** Report User or Block User feature.
- **Required by Google Play**: Apps with user-generated content or 1-on-1 chat must provide in-app **Report** and **Block** options to comply with Play Store User-Generated Content policies.

### 2.3 Privacy Policy & Terms Links
- **Current state**: `PrivacyPolicy.md` and `PlayConsoleMetadata.md` exist in the repository. `LoginScreen.tsx` displays "Terms & Conditions and Privacy Policy" text.
- **Required**: Host the Privacy Policy and Terms on a public **HTTPS** URL, link them in `LoginScreen.tsx` / `ProfileScreen.tsx`, and enter the Privacy Policy URL in Google Play Console.

---

## 3. Backend Production Readiness (`/backend`)

- **Environment (`.env`)**:
  - Set `APP_ENV=production` and `APP_DEBUG=false`.
  - Configure production `DB_*` credentials, `MAIL_*` (required for Forgot Password OTP emails), and `RAZORPAY_KEY` / `RAZORPAY_SECRET` (if/when premium is re-enabled).
- **Firebase Credentials**:
  - Ensure `backend/storage/app/firebase-auth.json` is deployed on the production server (never committed to git).
- **Storage Link**:
  - Run `php artisan storage:link` on the production server so uploaded profile photos (`public/profile_photos`) and gallery images (`public/user_images`) are publicly accessible.

---

## 4. Minor Bugs & Polish

- **Notification Tap Routing (`src/services/NotificationService.ts`)**:
  - `handleNotificationTap` navigates to `'ChatScreen'` when `type === 'chat'`, whereas `App.tsx` registers the route name as `'Chat'`. Aligning this to `'Chat'` ensures tapping a chat push notification opens the conversation.
- **Firestore Chat Pagination (`src/services/firebaseChat.ts`)**:
  - `subscribeToMessages` currently listens to the entire `messages` subcollection without a `.limit()`. Adding `.limit(50)` will keep Firestore read costs low as chat histories grow.
- **Admin `me` Route (`backend/routes/api.php`)**:
  - `GET /api/admin/me` is registered in `routes/api.php` (`AdminAuthController@me`), but `me()` is not defined in `AdminAuthController.php`.
