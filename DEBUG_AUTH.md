# Auth Debugging Guide

## ✅ Changes Made

1. **Added Console Logging** to middleware to see if requests are being intercepted
2. **Changed SameSite from Strict to Lax** - Strict can block cookies in some development setups
3. **Added Error Handling** for cookie operations

---

## 🔍 How to Debug

### Step 1: Open Browser DevTools

1. Press `F12` or right-click → Inspect
2. Go to **Console** tab
3. Try to access `/dashboard` without logging in

### Expected Console Output

```
[Middleware] Path: /dashboard, Token: Missing
[Middleware] Redirecting to login - no token found
```

If you DON'T see this, the middleware isn't running properly.

---

### Step 2: Check Cookies

1. In DevTools, go to **Application** → **Cookies**
2. Look for `auth_token` and `user_role` cookies

**Without Login:** Cookies should NOT exist
**After Login:** Cookies should appear

---

### Step 3: Try Login Process

1. Go to login page
2. Open Console (F12)
3. Login with any credentials
4. Look for:
    ```
    [Auth] Cookies set: { token: 'token_...', userRole: 'user' }
    ```

---

## ⚠️ Common Issues

### Issue 1: Cookies Not Setting

**Symptom:** After login, no `[Auth] Cookies set` in console
**Fixes:**

- Check if HTTPS is required (localhost should be fine)
- Try logging in and checking Application → Cookies

### Issue 2: Middleware Not Running

**Symptom:** Can access `/dashboard` without login
**Fixes:**

- Refresh page (hard refresh: Ctrl+Shift+R)
- Check browser console for `[Middleware]` logs
- Restart dev server: `npm run dev`

### Issue 3: Redirected Immediately

**Symptom:** Logs in but immediately bounced back to login
**Fixes:**

- Check if cookie path is set to `/` (it is)
- Try a different browser or incognito mode

---

## 🚀 Next Steps

1. **Run dev server:** `npm run dev`
2. **Open browser:** `http://localhost:3000`
3. **Try to access:** `http://localhost:3000/dashboard`
4. **You should be redirected to login**
5. **Check browser console for `[Middleware]` logs**

Report what you see in the console! That will tell us exactly what's happening.
