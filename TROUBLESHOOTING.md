# Troubleshooting Guide - "Client is Offline" Error

## Problem
You're seeing the error: **"Failed to get document because the client is offline"** on the signup page.

## Quick Fixes

### 1. ✅ Check Firestore Database Status

Go to [Firebase Console](https://console.firebase.google.com/) > Your Project > Firestore Database:

- **Is the database created?** If not, create it (see ENV_SETUP_GUIDE.md)
- **Is it in production mode or test mode?** 
  - If in test mode, the rules expire after 30 days
  - Switch to production mode with proper rules

### 2. ✅ Verify Firestore Security Rules

1. Go to Firebase Console > Firestore Database > **Rules** tab
2. Make sure your rules allow authenticated users to read/write:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

3. Click **"Publish"** to save the rules

### 3. ✅ Check Your .env.local File

Make sure your `.env.local` file contains ALL these variables (no quotes, no spaces):

```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyBnjJfe-AZ0acfcrhrf1LXcND04tWbnLPo
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=odoo-60638.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=odoo-60638
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=odoo-60638.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=272884424844
NEXT_PUBLIC_FIREBASE_APP_ID=1:272884424844:web:d564b088cfcc02ce455ba9
```

**Important:**
- Restart your dev server after changing `.env.local`
- Stop the server (Ctrl+C) and run `npm run dev` again

### 4. ✅ Restart the Development Server

After making any changes:
1. Stop the server (Ctrl+C in terminal)
2. Start it again: `npm run dev`
3. Hard refresh the browser (Ctrl+Shift+R or Cmd+Shift+R)

### 5. ✅ Check Network Connection

- Make sure you have internet connection
- Try accessing Firebase Console in your browser to verify connectivity
- Check if your firewall/antivirus is blocking connections

### 6. ✅ Verify Firestore Database is Enabled

1. Go to Firebase Console > Firestore Database
2. If you see "Get started", click it and create the database
3. Choose a location closest to you
4. Select "Start in production mode" (then update rules as in step 2)

### 7. ✅ Check Browser Console

Open browser DevTools (F12) and check the Console tab for additional error messages that might give more details.

### 8. ✅ Clear Browser Cache

- Clear browser cache and cookies
- Try in incognito/private mode
- Try a different browser

## After Fixing - Test Signup Again

1. Go to http://localhost:3000/auth/signup
2. Fill in the form:
   - Login ID: 6-12 characters (e.g., "reyansh" - 7 chars ✅)
   - Email: valid email
   - Password: at least 8 chars with special character
3. Click "SIGN UP"

If it still doesn't work, check the browser console (F12) for the specific error message and share it.

## Common Error Messages and Solutions

| Error | Solution |
|-------|----------|
| "Permission denied" | Update Firestore security rules (see step 2) |
| "Failed to get document" | Check database is created and rules are correct |
| "Client is offline" | Verify internet connection and Firebase project is active |
| "Configuration not found" | Restart server after adding .env.local |

## Still Having Issues?

1. Check browser console (F12) for detailed errors
2. Verify all environment variables are correct
3. Make sure Firestore database is created and active
4. Ensure security rules are published
5. Try creating a simple test write in Firebase Console to verify database access
