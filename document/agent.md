# Rajbhar Matrimonial — Complete Application Architecture & Technical Reference

This document provides a comprehensive, codebase-accurate technical reference for the **Rajbhar Matrimonial** platform, covering the **React Native Mobile App**, **Laravel Backend API**, **React Admin Panel**, **Firebase/Firestore**, and **Razorpay** integrations.

---

## 1. High-Level Architecture & Tech Stack

The platform consists of three applications sharing a centralized Laravel REST API and Firebase services:

1. **Mobile App (`/`)**: React Native (`0.85.3`) + React (`19.2.3`) + TypeScript (`^5.8.3`), Redux Toolkit (`^2.12.0`), React Navigation (`^7.x`), Axios (`^1.17.0`), Firebase Auth/Firestore/Messaging (`^24.1.0`), Google Sign-In (`^16.1.2`), Notifee (`^9.1.8`), Gifted Chat (`^3.4.0`), Image Picker (`^8.2.1`), and Razorpay (`^3.0.0`).
2. **Backend API (`/backend`)**: Laravel `^12.0` (PHP `^8.2`), Laravel Sanctum `^4.0` (Bearer token auth), `kreait/firebase-php: ^7.24` (ID token verification, custom token minting, FCM push notifications), `razorpay/razorpay: ^2.9` (order creation & signature verification).
3. **Admin Panel (`/admin-panel`)**: React `19` + TypeScript (`~6.0.2`) + Vite (`^8.0.12`), React Router (`^7.17.0`), Redux Toolkit (`^2.12.0`), Axios (`^1.17.0`), Lucide React (`^1.17.0`).

### External Services
- **Firebase Authentication**: Google Sign-In ID token verification on the backend; custom token minting (`uid = (string) $user->id`) for email/password logins so all users can authenticate with Firestore.
- **Cloud Firestore**: Real-time 1-on-1 chat rooms (`/chatRooms/{roomId}/messages/{messageId}`).
- **Firebase Cloud Messaging (FCM)** + **Notifee**: Push notifications for chat messages, connection requests/acceptances, and admin broadcasts.
- **Razorpay**: In-app premium membership checkout (`INR`).

---

## 2. Repository Structure

```text
rajbharmatrimonial/
├── App.tsx                     # Mobile app root (Navigation, FCM/Notifee init, Redux Provider)
├── index.js                    # Registers background FCM handler & AppRegistry
├── package.json                # Mobile dependencies & scripts (Node >= 22.11.0)
├── firebase.json               # Firebase config
├── firestore.rules             # Firestore security rules for chatRooms
├── src/
│   ├── navigation/             # RootNavigation.ts, MainNavigator.tsx (Bottom Tabs)
│   ├── services/               # api.ts, firebaseChat.ts, NotificationService.ts, payment.ts
│   ├── store/                  # index.ts & 9 Redux slices
│   ├── screens/                # 14+ application screens
│   ├── components/             # Reusable UI components (CustomAlert, FadeInView, Home sections)
│   └── styles/                 # Screen & component stylesheets
├── backend/
│   ├── composer.json           # Laravel 12, Sanctum, kreait/firebase-php, razorpay
│   ├── routes/api.php          # All public, user, and admin API routes
│   ├── config/auth.php         # Guards (web, admin) & providers (users, admins)
│   ├── config/sanctum.php      # Sanctum configuration
│   ├── app/Http/Controllers/   # Api/* and Admin/* controllers
│   ├── app/Models/             # User, Admin, Connection, UserImage, Payment, 17 Master models
│   ├── app/Services/           # FirebaseService.php
│   ├── app/Notifications/      # GeneralNotification.php
│   ├── app/Mail/               # ResetPasswordMail.php
│   └── database/migrations/    # Complete schema migrations
└── admin-panel/
    ├── package.json            # React 19 + Vite + TypeScript + Redux Toolkit
    └── src/
        ├── App.tsx             # BrowserRouter + ProtectedRoute
        ├── services/api.ts     # Axios instance (Bearer admin_token)
        ├── store/              # authSlice (localStorage: admin_token, admin_user)
        ├── pages/              # Login, Dashboard, UserManagement, MasterDataManagement, BroadcastNotifications
        └── components/         # UserModal, MasterDataModal
```

---

## 3. Database Schema (`backend/database/migrations/`)

### Core Tables
1. **`users`**:
   - `id` (PK), `firebase_uid` (string, unique, nullable), `name` (string), `email` (string, unique), `profile_photo` (string, nullable), `email_verified_at` (timestamp, nullable), `password` (string, nullable), `remember_token`, `fcm_token` (string, nullable).
   - Flags: `is_active` (boolean, default `true`), `is_premium` (boolean, default `false`), `smoking` (boolean, default `0`), `drinking` (boolean, default `0`), `manglik_status` (boolean, default `0`), `verification` (boolean, default `0`).
   - Profile FKs (`unsignedBigInteger`, nullable, no DB-level FK constraints): `religion_id`, `caste_id`, `gotra_id`, `nakshatra_id`, `rashi_id`, `state_id`, `city_id`, `highest_education_id`, `profession_id`, `income_range_id`, `body_type_id`, `complexion_id`, `blood_group_id`, `diet_id`, `marital_status_id`, `family_type_id`, `profile_created_for_id`.
   - Profile Details: `no_of_brothers` (int, nullable), `no_of_sisters` (int, nullable), `height` (string, nullable), `weight` (string, nullable), `mother_occupation` (string, nullable), `father_occupation` (string, nullable), `mother_name` (string, nullable), `father_name` (string, nullable), `bio` (text, nullable), `custom_profession` (string, nullable), `custom_education` (string, nullable).
2. **`admins`**: `id` (PK), `name`, `email` (unique), `password`, `timestamps`.
3. **`personal_access_tokens`**: Standard Laravel Sanctum token table.
4. **`password_reset_tokens`**: `email` (PK), `token` (6-digit OTP), `created_at`.
5. **`sessions`**: `id` (PK), `user_id` (indexed), `ip_address`, `user_agent`, `payload`, `last_activity` (indexed).
6. **`connections`**: `id` (PK), `sender_id` (FK -> `users.id`, cascade), `receiver_id` (FK -> `users.id`, cascade), `status` (enum: `'pending'`, `'accepted'`, `'rejected'`, default `'pending'`), `timestamps`. Unique index on `['sender_id', 'receiver_id']`.
7. **`user_images`**: `id` (PK), `user_id` (FK -> `users.id`, cascade), `image_path` (string), `timestamps`.
8. **`payments`**: `id` (PK), `user_id` (unsignedBigInteger, nullable), `razorpay_order_id` (nullable), `razorpay_payment_id` (nullable), `razorpay_signature` (nullable), `amount` (decimal 8,2), `currency` (string, default `'INR'`), `status` (string, default `'created'`), `description` (nullable), `timestamps`.
9. **`notifications`**: `id` (uuid PK), `type`, `notifiable` (morphs), `data` (text), `read_at` (timestamp, nullable), `timestamps`.

### Master Tables (17 Tables)
- Independent (`id`, `name`, `timestamps`): `religion_master`, `gotra_master`, `nakshatra_master`, `rashi_master`, `state_master`, `highest_education_master`, `profession_master`, `income_range_master`, `body_type_master`, `complexion_master`, `blood_group_master`, `diet_master`, `marital_status_master`, `family_type_master`, `profile_created_for_master`.
- Dependent:
  - `caste_master`: `id`, `name`, `religion_id` (FK -> `religion_master.id`, cascade delete), `timestamps`.
  - `city_master`: `id`, `name`, `state_id` (FK -> `state_master.id`, cascade delete), `timestamps`.

---

## 4. Backend API Reference (`backend/routes/api.php`)

### 4.1 Public Endpoints
| Method | Endpoint | Controller | Purpose & Validation |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/google-login` | `AuthController@googleLogin` | Validates `id_token` (required\|string). Verifies via Firebase `createAuth()->verifyIdToken()` using `storage/app/firebase-auth.json`. Finds/creates `User` by `firebase_uid` or `email`. Returns `{ user, token }` (200), 400 if email missing, 401 on invalid token, 500 if credentials file missing. |
| `POST` | `/api/auth/login` | `AuthController@login` | Validates `email` (required\|email), `password` (required\|string). Verifies `Hash::check`. Mints Firebase custom token (`(string) $user->id`). Returns `{ user, token, firebase_token }` (200) or 401. |
| `POST` | `/api/auth/forgot-password` | `AuthController@forgotPassword` | Validates `email` (required\|email\|exists:users,email). Generates 6-digit OTP, stores in `password_reset_tokens`, sends `ResetPasswordMail`. |
| `POST` | `/api/auth/reset-password` | `AuthController@resetPassword` | Validates `email`, `otp`, `password` (min:6\|confirmed). Verifies OTP, updates password, deletes token. |
| `GET` | `/api/master-data` | `MasterDataController@all` | Returns all 17 master tables ordered by `name`. |

### 4.2 Authenticated User Endpoints (`auth:sanctum`)
- **User & Profile**:
  - `GET /api/user`: Returns authenticated user.
  - `POST /api/logout`: `AuthController@logout` — revokes current Sanctum token.
  - `GET /api/profile`: `AuthController@profile` — returns `{ user }`.
  - `PUT /api/profile`: `AuthController@updateProfile` — validates all 17 master IDs (`required|integer`), `smoking`, `drinking`, `manglik_status` (`required|boolean`), `no_of_brothers`, `no_of_sisters` (`required|integer`), `height`, `weight`, `mother_occupation`, `father_occupation`, `mother_name`, `father_name`, `bio` (`required|string`), `custom_profession`, `custom_education` (`nullable|string`).
  - `POST /api/user/set-password`: `AuthController@setPassword` — `password` (`required|string|min:6|confirmed`).
  - `POST /api/fcm-token`: `AuthController@updateFcmToken` — `fcm_token` (`required|string`).
- **Matches & Search**:
  - `GET /api/matches`: `MatchController@getRecommendedMatches` — up to 10 active users excluding self and existing connections. Uses `custom_profession`/`custom_education` when master name is `'other'`. Includes `matchPercentage` (`rand(70, 99)`) and fallback `age` (`25`).
  - `POST /api/matches/search`: `MatchController@search` — filters active users (limit 50) by any of the 17 master IDs and `smoking`/`drinking`/`manglik_status`.
  - `GET /api/users/{id}`: `MatchController@getUserProfile` — returns full profile + `gallery` URLs.
- **Connections**:
  - `POST /api/connections/send`: `ConnectionController@sendRequest` — validates `receiver_id`. Rejects self-request (400) and duplicate in either direction (400). **Non-premium users (`!is_premium`) are limited to 2 connections/requests** (`403` with `error_code: 'PREMIUM_REQUIRED'`). Sends FCM + DB notification.
  - `POST /api/connections/{id}/respond`: `ConnectionController@respondRequest` — validates `action` (`required|in:accept,reject`). Updates `pending` connection where `receiver_id == auth()->id()`. Sends FCM + DB notification on accept.
  - `GET /api/connections/pending`: `ConnectionController@getPendingRequests` — returns `{ received, sent }`.
  - `GET /api/connections`: `ConnectionController@getConnections` — returns accepted connections mapped to the other `User` with `connection_id`.
  - `GET /api/connections/status/{userId}`: `ConnectionController@getConnectionStatus` — returns `none`, `connected`, `request_sent`, or `request_received`.
- **Images**:
  - `GET /api/user/images`: `UserImageController@index` — lists user's gallery images.
  - `POST /api/user/images`: `UserImageController@store` — validates `image` (`required|image|mimes:jpeg,png,jpg,webp|max:5120`). Max 5 images per user (400). Stores in `public/user_images`.
  - `POST /api/user/profile-photo`: `UserImageController@uploadProfilePhoto` — validates `image` (5MB max). Stores in `public/profile_photos` and updates `users.profile_photo`.
  - `DELETE /api/user/images/{id}`: `UserImageController@destroy` — deletes file from `public` disk and DB record.
- **Payments (Razorpay)**:
  - `POST /api/payment/create-order`: `PaymentController@createOrder` — validates `amount` (`required|numeric|min:1`), `description` (`nullable|string`). Creates Razorpay order (`amount * 100` paise, `INR`) and `Payment` record (`created`).
  - `POST /api/payment/verify`: `PaymentController@verifyPayment` — validates `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`. Verifies signature via Razorpay SDK, updates `Payment` to `successful` (or `failed` on exception), and sets `user->is_premium = 1`.
- **Chat & Notifications**:
  - `POST /api/chat/notify`: `MatchController@notifyChat` — validates `receiver_id` (`required|exists:users,id`), `message` (`required|string|max:255`). Sends FCM + DB notification.
  - `GET /api/notifications`: `NotificationController@index` — paginated (20).
  - `GET /api/notifications/unread-count`: `NotificationController@unreadCount`.
  - `POST /api/notifications/{id}/mark-read`: `NotificationController@markAsRead`.
  - `POST /api/notifications/mark-all-read`: `NotificationController@markAllAsRead`.
  - `POST /api/notifications/test`: Sends `GeneralNotification` to current user.

### 4.3 Admin Endpoints (`/api/admin/...`)
- `POST /api/admin/login`: `AdminAuthController@login` — returns `{ admin, token }`.
- Protected (`auth:sanctum`, `ability:admin`):
  - `POST /api/admin/logout`: `AdminAuthController@logout`
  - `GET /api/admin/me`: `AdminAuthController@me` *(Note: route is registered in `routes/api.php`, though `me()` is not defined in `AdminAuthController.php`)*
  - `apiResource('users')` (except `destroy`, `show`) + `PATCH users/{id}/status` -> `Admin\UserController` (`index`, `store`, `update`, `toggleStatus`).
  - `apiResource` (except `show`) for all 17 master controllers (`Admin\*MasterController`).
  - `POST /api/admin/notifications/broadcast`: `Admin\NotificationController@broadcast` — validates `title`, `body`; chunks users with `fcm_token` by 500, saves `GeneralNotification` to DB, and sends FCM multicast.

---

## 5. Mobile App Architecture (`src/`)

### 5.1 Navigation (`App.tsx` & `src/navigation/MainNavigator.tsx`)
- **Stack Navigator** (`initialRouteName="Splash"`, `headerShown: false`):
  - `Splash`, `Login`, `ProfileSetup`, `Main`, `UserProfile`, `Profile`, `Chat`, `Premium`, `Notifications`, `ChangePassword`, `ForgotPassword`, `ResetPassword`.
- **Bottom Tab Navigator (`MainNavigator.tsx`)**:
  - `Home` (`HomeScreen`)
  - `Matches` (`MatchesScreen` — badge shows `requests.length`)
  - `Explore` (`SearchScreen`)
  - `Messages` (`MessagesScreen` — badge shows total `unreadCounts[currentUserId]`)
  - `Profile` (`ProfileScreen`)

### 5.2 Redux Store (`src/store/index.ts`)
Configured with `serializableCheck: false` across 9 slices:
- `auth` (`authSlice.ts`): `token`, `userInfo`, `isAuthenticated`, `loading`, `error`. Persists `userToken` and `userInfo` in `AsyncStorage`.
- `chat` (`chatSlice.ts`): `rooms`, `activeRoomId`, `messages`, `loading`, `error`, `initializingRoom`.
- `matches` (`matchesSlice.ts`): `matches`, `connections`, `requests`, pagination & loading states.
- `myProfile` (`myProfileSlice.ts`): `images`, upload/loading states.
- `nearbyMatches` (`nearbyMatchesSlice.ts`): `nearby` (top 5 matches filtered by user's city/state).
- `profileSetup` (`profileSetupSlice.ts`): `masterDataOptions`, `loadingMasterData`, `savingProfile`.
- `search` (`searchSlice.ts`): `masterDataOptions`, `filters`, `profiles`, `searching`.
- `userProfile` (`userProfileSlice.ts`): `profile`, `connectionStatus`, `connectionId`, `connecting`.
- `home` (`homeSlice.ts`): `isRefreshing`.

### 5.3 Key Services (`src/services/`)
- **`api.ts`**: Axios instance (`baseURL: 'http://192.168.1.16:8000/api'`) injecting `Authorization: Bearer <userToken>` from `AsyncStorage`.
- **`firebaseChat.ts`** & **`firestore.rules`**:
  - Deterministic `roomId`: `[id1, id2].sort().join('_')`.
  - Firestore rules allow `read, write` on `/chatRooms/{roomId}` and `/chatRooms/{roomId}/messages/{messageId}` only when `request.auth != null` and `request.auth.uid` is in `participants`.
  - `sendMessage`: Batch writes message with `serverTimestamp()`, updates `lastMessage`, `lastMessageTime`, and increments `unreadCounts.<receiverId>`.
- **`NotificationService.ts`**:
  - Requests Android 13+ `POST_NOTIFICATIONS` & FCM permission, posts token to `POST /fcm-token`.
  - Displays foreground notifications via Notifee (`default` channel).
  - Handles notification taps (`handleNotificationTap`). *(Note: `type === 'chat'` navigates to `'ChatScreen'`, whereas the stack route in `App.tsx` is named `'Chat'`.)*
- **`payment.ts`**: Wraps `POST /payment/create-order` and `POST /payment/verify`.

### 5.4 Key Workflows & Business Rules
- **Authentication**:
  - `SplashScreen` waits 2s, loads `userToken`/`userInfo` from `AsyncStorage`, and resets to `Main` or `Login`.
  - `LoginScreen` routes to `Main` if `!!user.religion_id`, otherwise `ProfileSetup` (7-step onboarding form).
- **Freemium Restrictions**:
  - **Connections**: Non-premium users are limited to 2 connections/requests; exceeding this returns `403` (`PREMIUM_REQUIRED`) and triggers `CustomAlert` in `UserProfileScreen`.
  - **Chat**: `ChatScreen` blocks non-premium users (`!userInfo?.is_premium`) from sending messages with `CustomAlert`.
  - **Home**: `PremiumBanner` is hidden when `userInfo?.is_premium` is true.
- **Gallery**: Users can upload up to 5 gallery photos (`5MB` max each) and 1 profile photo via `react-native-image-picker`.

---

## 6. Admin Panel (`admin-panel/`)

- **Auth**: `store/slices/authSlice.ts` persists `admin_token` and `admin_user` in `localStorage`. `services/api.ts` points to `https://salmon-gazelle-953845.hostingersite.com/api` and attaches `Authorization: Bearer <admin_token>`.
- **Pages**:
  - `Login.tsx`: Admin authentication.
  - `Dashboard.tsx`: Protected layout shell.
  - `UserManagement.tsx` + `UserModal.tsx`: List, create, edit, and toggle active status of users.
  - `MasterDataManagement.tsx` + `MasterDataModal.tsx`: CRUD for all 17 master tables.
  - `BroadcastNotifications.tsx`: Sends platform-wide FCM + DB notifications.
