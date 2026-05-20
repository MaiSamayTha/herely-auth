# Herely — Quiet Authentication Sub-Project

This is a self-contained, high-fidelity authentication UI package built for the **Herely** spatial presence network. 

This repository has been decoupled from the primary application so you can develop and integrate the authentication backend independently. Once your backend endpoints are complete, this folder can be handed back to be merged directly with the main production app.

---

## 🎨 Visual Philosophy & Theme
The visual design mirrors the premium aesthetic of Herely:
- **HSL Color Variables**: Defined in `auth.css`, matching the brand's quiet color system.
- **Cinematic Canvas Specks**: Pulsing, drifting particles (`HeroAmbient` component) running on a 2D canvas that adjusts color tokens on-the-fly when toggling light/midnight modes.
- **Micro-Animations**: Custom CSS exit/entrance transitions, interactive input border animations, focus indicators, password density signals, and success checks.

---

## 📂 Project Architecture
This package consists of only five files, with zero mandatory package installation required to develop or run:
1. **`index.html`**: Entrypoint. Imports fonts and CDNs (React 18, ReactDOM, and Babel-standalone for in-browser transpilation).
2. **`auth.css`**: Styling system containing HSL variables, form layouts, social oauth wrappers, OTP square fields, and animation keyframes.
3. **`auth.jsx`**: The core React logic containing the form controller, validations, password gauge, OTP logic, and the **Mock API Controller**.
4. **`package.json`**: Developer helper scripts to launch a local server.
5. **`README.md`**: This integration guide.

---

## 🚀 How to Run Locally

### Option A: Instant Browser Launch (Zero Install)
You can literally **double-click `index.html`** or right-click and open it in any web browser. It will load all styles and scripts instantly.

### Option B: Local Web Server
If you prefer testing with standard web ports (to avoid `file://` CORS restrictions when making fetches to your backend):
1. Make sure you have [Node.js](https://nodejs.org/) installed.
2. Open your terminal in this directory.
3. Run:
   ```bash
   npm start
   ```
   This will download a lightweight static file server (`serve`) and run the app at `http://localhost:3000`.

---

## 🔌 Handoff Guide: Implementing the Backend

To connect this UI to your backend API, open **`auth/auth.jsx`** and locate the **`const api = { ... }`** controller block (located around line 80).

Currently, these methods return fake Promises with `setTimeout` to show the beautiful visual loading states (shimmering loaders, button decrypters). You will replace these mock Promises with actual `fetch()` or `axios` API calls.

### 1. Account Login
```javascript
login: async (email, password) => {
  // 1. Make your API request:
  const response = await fetch("http://YOUR_API_DOMAIN/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    // 2. Throwing an error will automatically render it as a premium red message in the UI!
    throw new Error(data.message || "Failed to log in.");
  }

  // 3. Store the session / JWT token:
  localStorage.setItem("herely_token", data.token);
  // Or write a secure HTTPOnly cookie, depending on your architecture.

  return data;
}
```

### 2. User Sign Up
On the Sign Up screen, the UI automatically monitors password strength using a regex validator and provides live color feedback (Weak, Medium, Strong). 
```javascript
register: async (name, email, password) => {
  const response = await fetch("http://YOUR_API_DOMAIN/api/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Could not register account.");
  }

  return data;
}
```
*Note: Successful signup automatically navigates the user to the OTP Code verification screen.*

### 3. Password Reset Request
```javascript
sendResetEmail: async (email) => {
  const response = await fetch("http://YOUR_API_DOMAIN/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || "Failed to send reset code.");
  }

  return { success: true };
}
```
*Note: Successful submission triggers the OTP Verification code screen.*

### 4. OTP / 2-Factor Code Verification
The UI implements a high-end 6-box grid for verification codes. Focus is automatically moved to the next box upon typing and returns to the previous box on Backspace. The resend link has an active countdown timer that triggers a `resend` link upon expiration.
```javascript
verifyOTP: async (email, otpCode) => {
  const response = await fetch("http://YOUR_API_DOMAIN/api/auth/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, code: otpCode })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "The verification code is invalid.");
  }

  return data;
}
```
*Note: For testing, the mock validation accepts `123456` as the valid success code.*

### 5. Resending OTP Code
```javascript
resendOTP: async (email) => {
  const response = await fetch("http://YOUR_API_DOMAIN/api/auth/resend-code", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });

  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.message || "Failed to resend code.");
  }

  return { success: true };
}
```

---

## 🏁 Post-Authentication Navigation Handoff
Once a user has successfully logged in or verified their OTP, they are presented with a premium cinematic **Success Screen** ("Presence Active").

Inside **`auth.jsx`**, look at the rendering section for `view === "success"`. You will see a button labeled **"Enter Herely"**:
```javascript
<button 
  type="button" 
  className="btn btn-primary btn-full"
  onClick={() => {
    // 🏁 INTERN ACTION REQUIRED:
    // Once backend credentials are confirmed, redirect the user back to the primary app.
    // E.g.,
    window.location.href = "http://localhost:3000/dashboard"; // or primary app path
  }}
>
  Enter Herely <Arrow/>
</button>
```
Simply configure this `onClick` handler to route the authenticated user back to the primary space map or room list!

---
*Created with care. A quieter layer of authentication.*
