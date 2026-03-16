# SpendWise - Deployment Guide

## Table of Contents
1. [Netlify Deployment](#netlify-deployment)
2. [Firebase Integration (Optional)](#firebase-integration-optional)
3. [Final Architecture](#final-architecture)

---

## Netlify Deployment

### Hosting Platform Overview

The application will be deployed using **Netlify**, a cloud platform for hosting static websites and Single Page Applications.

#### Why Netlify?

- ✅ Free hosting for small projects
- ✅ Continuous deployment support
- ✅ Automatic HTTPS
- ✅ Easy Angular SPA deployment
- ✅ Built-in redirects for SPA routing
- ✅ Environment variables support

### Deployment Steps

#### Step 1: Build the Angular Project

```bash
ng build
```

This command compiles your Angular application and generates optimized production files.

#### Step 2: Locate Build Output

The build artifacts will be in:
```
dist/student-budget-and-allowance-tracker
```

#### Step 3: Deploy to Netlify

**Option A: Manual Deployment (Drag & Drop)**

1. Go to [Netlify Dashboard](https://app.netlify.com)
2. Click **"Add new site"** → **"Deploy manually"**
3. Drag and drop the `dist/student-budget-and-allowance-tracker` folder
4. Netlify will automatically publish your site

**Option B: Continuous Deployment (Git Integration)**

1. Push your code to GitHub/GitLab/Bitbucket
2. Connect your repository to Netlify
3. Set build command: `ng build`
4. Set publish directory: `dist/student-budget-and-allowance-tracker`
5. Netlify will auto-deploy on every push

#### Step 4: Access Your Application

After deployment, Netlify generates a public URL:

```
https://student-budget-tracker.netlify.app
```

You can customize the domain name in Netlify settings.

#### Step 5: Configure SPA Redirects

Create a `_redirects` file in the `public/` folder (already included):

```
/*  /index.html  200
```

This ensures all routes redirect to `index.html` for Angular routing to work properly.

---

## Firebase Integration (Optional)

### Overview

Although the project primarily uses **localStorage**, cloud storage can optionally be implemented using **Firebase** for:

- ☁️ Cloud database (Firestore)
- 🔐 User authentication
- 🔄 Real-time data synchronization
- 🛡️ Secure data storage

This allows the system to scale beyond a demo application.

### Firebase Setup Steps

#### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click **"Create a project"**
3. Enter project name: `student-budget-tracker`
4. Enable Google Analytics (optional)
5. Click **"Create project"**

#### Step 2: Enable Firestore Database

1. In Firebase Console, go to **"Firestore Database"**
2. Click **"Create database"**
3. Select **"Start in production mode"**
4. Choose region closest to your users
5. Click **"Enable"**

#### Step 3: Install Firebase Dependencies

```bash
npm install firebase @angular/fire
```

#### Step 4: Add Firebase Configuration

Create or update `src/environments/environment.ts`:

```typescript
export const environment = {
    production: false,
    firebase: {
        apiKey: "YOUR_API_KEY",
        authDomain: "your-project.firebaseapp.com",
        projectId: "your-project-id",
        storageBucket: "your-project.appspot.com",
        messagingSenderId: "your-messaging-sender-id",
        appId: "your-app-id"
    }
};
```

Get these values from Firebase Console → Project Settings → Your apps

#### Step 5: Initialize Firebase in App

Update `src/main.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { environment } from './environments/environment';

const app = initializeApp(environment.firebase);
```

#### Step 6: Migrate Services to Firebase (Optional)

Replace localStorage with Firestore in your services:

**Example: Auth Service with Firebase**

```typescript
import { Auth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

export class AuthService {
    constructor(private auth: Auth) {}

    register(email: string, password: string) {
        return createUserWithEmailAndPassword(this.auth, email, password);
    }

    login(email: string, password: string) {
        return signInWithEmailAndPassword(this.auth, email, password);
    }
}
```

**Example: Expense Service with Firestore**

```typescript
import { Firestore, collection, addDoc, query, where, getDocs } from 'firebase/firestore';

export class ExpenseService {
    constructor(private firestore: Firestore, private auth: Auth) {}

    async addExpense(expense: Expense) {
        const expensesRef = collection(this.firestore, 'expenses');
        return addDoc(expensesRef, {
            ...expense,
            uid: this.auth.currentUser?.uid
        });
    }

    async getExpenses() {
        const expensesRef = collection(this.firestore, 'expenses');
        const q = query(expensesRef, where('uid', '==', this.auth.currentUser?.uid));
        return getDocs(q);
    }
}
```

---

## Final Architecture

### Current Architecture (localStorage only)

```
┌─────────────────┐
│  User Browser   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Netlify (Angular Hosting)      │
│  - Static files                 │
│  - SPA routing                  │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Angular Application            │
│  - Components                   │
│  - Services                     │
│  - localStorage                 │
└─────────────────────────────────┘
```

### Enhanced Architecture (with Firebase)

```
┌─────────────────┐
│  User Browser   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Netlify (Angular Hosting)      │
│  - Static files                 │
│  - SPA routing                  │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Angular Application            │
│  - Components                   │
│  - Services                     │
│  - Firebase SDK                 │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│  Firebase Services              │
│  - Authentication               │
│  - Firestore Database           │
│  - Real-time Sync               │
└─────────────────────────────────┘
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] Run `ng build` successfully
- [ ] Test application locally with `ng serve`
- [ ] Verify all features work correctly
- [ ] Check console for errors
- [ ] Ensure `_redirects` file exists in `public/`

### Netlify Deployment

- [ ] Create Netlify account
- [ ] Build and deploy to Netlify
- [ ] Test deployed application
- [ ] Configure custom domain (optional)
- [ ] Enable auto-deploy from Git (optional)

### Firebase Integration (Optional)

- [ ] Create Firebase project
- [ ] Enable Firestore Database
- [ ] Install Firebase dependencies
- [ ] Add Firebase configuration
- [ ] Migrate services to Firebase
- [ ] Test Firebase integration
- [ ] Set Firestore security rules

### Post-Deployment

- [ ] Monitor application performance
- [ ] Check error logs
- [ ] Test all features on production
- [ ] Share public URL with users

---

## Environment Variables

### Netlify Environment Variables

Set in Netlify Dashboard → Site settings → Build & deploy → Environment:

```
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
```

### Firebase Security Rules

Set in Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /expenses/{document=**} {
      allow read, write: if request.auth.uid == resource.data.uid;
    }
    match /allowances/{document=**} {
      allow read, write: if request.auth.uid == resource.data.uid;
    }
  }
}
```

---

## Troubleshooting

### Issue: Routes not working after deployment

**Solution:** Ensure `_redirects` file is in `public/` folder and contains:
```
/*  /index.html  200
```

### Issue: Firebase not connecting

**Solution:** 
- Verify Firebase config in `environment.ts`
- Check Firebase project settings
- Ensure Firestore is enabled
- Check browser console for errors

### Issue: CORS errors

**Solution:**
- Configure Firebase security rules
- Ensure API keys are restricted to your domain
- Check Firebase project settings → Authorized domains

---

## Support & Resources

- [Netlify Documentation](https://docs.netlify.com)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Angular Deployment Guide](https://angular.dev/guide/deployment)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)

---

**Last Updated:** March 2026
**Version:** 1.0
