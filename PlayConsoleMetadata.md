# Google Play Console Metadata Template

Use this document to prepare the text and assets you will need when creating your App release on the Google Play Console.

## 1. Store Listing Details

### App Name
*(Max 30 characters. Should be catchy and descriptive)*
**Suggestion:** Rajbhar Matrimony - Find Love
**Your Choice:** _______________

### Short Description
*(Max 80 characters. The first thing users read when deciding to install)*
**Suggestion:** The trusted matrimony app for the Rajbhar community. Find your perfect life partner.
**Your Choice:** _______________

### Full Description
*(Max 4000 characters. Detailed description of app features)*
**Suggestion:**
Welcome to Rajbhar Matrimony, the most trusted matrimony app dedicated exclusively to the Rajbhar community worldwide. We aim to help you find your perfect life partner in a safe, secure, and user-friendly environment. 

Features of Rajbhar Matrimony:
- **Free Registration:** Create your profile for free and start your partner search.
- **Advanced Search Filters:** Find matches by age, height, location, education, and profession.
- **Secure Chatting:** Connect safely with prospective matches through our in-app chat.
- **Privacy Controls:** Control who can see your photos and contact details.
- **Verified Profiles:** We manually review profiles to ensure a safe matchmaking experience.

Whether you are looking for a bride or groom from your city, state, or abroad, our app provides thousands of verified profiles to choose from. Join us today and take the first step towards a happy marriage!

**Your Choice:** _______________

## 2. Graphic Assets Checklist

You will need to upload these images to the Play Console. Make sure they meet the exact dimensions.

- [ ] **App Icon:** 512 x 512 pixels (PNG or JPEG, up to 1 MB).
- [ ] **Feature Graphic:** 1024 x 500 pixels (PNG or JPEG, up to 1 MB).
- [ ] **Phone Screenshots:** At least 2, max 8 (PNG or JPEG). Keep the aspect ratio between 16:9 and 9:16.
- [ ] *(Optional)* **Tablet Screenshots:** If your app supports 7-inch or 10-inch tablets, you should upload screenshots for them too.
- [ ] *(Optional)* **Promo Video:** A YouTube link to a video showing your app in action.

## 3. Policy & Links

- [ ] **Privacy Policy URL:** You must host `PrivacyPolicy.md` on a website (like GitHub Pages or a free WordPress site) and paste the link in the App Content section of the Play Console.

## 4. App Content & Data Safety

Be prepared to answer questionnaires in the Play Console regarding:
- **Target Audience:** Specify if this app is for adults only (18+).
- **Data Collection:** Because you use Firebase Auth and Razorpay, you must declare that you collect:
  - Personal Info (Name, Email, Phone Number)
  - Financial Info (Purchase history)
  - App Activity (Interactions within the app for analytics)
- **Data Encryption:** Confirm that data is encrypted in transit (Firebase handles this via HTTPS).
