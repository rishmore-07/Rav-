# Environment Variables Setup Guide

## Step 1: Get Your Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project (or create a new one)
3. Click on the gear icon ⚙️ next to "Project Overview"
4. Select "Project settings"
5. Scroll down to "Your apps" section
6. Click on the web icon `</>` (if you haven't created a web app yet, click "Add app" and select web)
7. Copy your Firebase configuration

You'll see something like this:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project-id.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project-id.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdefghijklmnop"
};
```

## Step 2: Add to .env.local File

Open your `.env.local` file and add the following (replace with your actual values):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdefghijklmnop
```

**Important Notes:**
- Remove any quotes around the values
- Do NOT add spaces around the `=` sign
- Make sure there are no trailing spaces

## Step 3: Enable Firebase Services

### A. Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

### B. Create Firestore Database

1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Choose "Start in test mode" (we'll update security rules next)
4. Select a location closest to you
5. Click "Enable"

### C. Set Firestore Security Rules

1. In Firestore Database, go to "Rules" tab
2. Replace the rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read and write
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click "Publish"

## Step 4: Restart the Development Server

After adding your environment variables:
1. Stop the current server (Ctrl+C in the terminal)
2. Restart it: `npm run dev`
3. The server will pick up the new environment variables

## Verify Setup

1. Open http://localhost:3000
2. You should see the login page
3. Try signing up a new account
4. If everything works, you're all set! ✅

## Troubleshooting

### "Firebase: Error (auth/configuration-not-found)"
- Make sure all environment variables start with `NEXT_PUBLIC_`
- Restart the server after adding env variables
- Check for typos in variable names

### "Firebase: Error (auth/api-key-not-valid)"
- Double-check your API key in .env.local
- Make sure there are no extra spaces or quotes

### "Firestore: Missing or insufficient permissions"
- Check your Firestore security rules
- Make sure you're logged in (authentication required)

### Server not picking up changes
- Always restart the server after changing .env.local
- Make sure .env.local is in the root directory (same level as package.json)
