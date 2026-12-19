# Google Play Console — Data Safety & Security Guide

Use these exact answers when filling out the **Data Safety** and **App Content** forms in Google Play Console for **Rajbhar Matrimonial** (`com.rajbharmatrimonial`).

---

## 1. Data Collection & Security
- **Does your app collect or share any of the required user data types?** → **Yes**
- **Is all of the user data collected by your app encrypted in transit?** → **Yes** *(once `BASE_URL` in `src/services/api.ts` is set to `https://...`)*
- **Do you provide a way for users to request that their data is deleted?** → **Yes** *(In-app: Profile → Delete Account)*

---

## 2. Data Types Collected
| Category | Data Type | Collected | Shared | Purpose |
| :--- | :--- | :---: | :---: | :--- |
| **Personal info** | Name | Yes | No | App functionality, Account management |
| **Personal info** | Email address | Yes | No | App functionality, Account management |
| **Photos and videos** | Photos (profile & gallery) | Yes | No | App functionality |
| **Messages** | Other in-app messages (Firestore chat) | Yes | No | App functionality |
| **Device or other IDs** | Device/FCM token | Yes | No | App functionality (Push notifications) |

---

## 3. App Content Declarations
- **Privacy Policy URL**: Host `document/privacy-policy.html` on your HTTPS domain (or GitHub Pages) and paste the URL here.
- **Account Deletion**: Select **In-app deletion** (available at `Profile → Delete Account`).
- **Target Audience**: **18 and over** (Matrimonial app).
- **Content Rating**: Complete the IARC questionnaire (UGC/chat present, with **Report User** and **Block User** enabled).
