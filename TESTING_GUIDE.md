# 🧪 Testing Guide

## Quick Test Checklist

### ✅ Step 1: Test Backend Standalone

```powershell
cd backend
python verify_setup.py
```

**Expected Output:**
```
============================
Backend Setup Verification
============================

Checking Python version...
✅ Python 3.x.x (OK)

Checking required packages...
✅ fastapi
✅ uvicorn
✅ motor
...

Checking .env file...
✅ .env file exists
⚠️  MONGODB_URL (needs configuration)
⚠️  JWT_SECRET_KEY (needs configuration)
...

============================
VERIFICATION SUMMARY
============================
✅ PASS - Python Version
✅ PASS - Dependencies
⚠️  FAIL - Environment File
...
```

Fix any ⚠️ warnings before continuing!

### ✅ Step 2: Start Backend

```powershell
cd backend
.\start.ps1
```

**Expected Output:**
```
====================================
Starting FastAPI Server
====================================

🚀 Starting up Educational Dashboard API...
✅ Connected to MongoDB successfully
✅ Application started successfully

INFO:     Uvicorn running on http://0.0.0.0:8000
```

### ✅ Step 3: Test Backend Endpoints

Open new terminal:

**Test 1: Health Check**
```powershell
curl http://localhost:8000/health
```
Expected: `{"status":"healthy","service":"Educational Dashboard API","version":"1.0.0"}`

**Test 2: API Docs**
Open browser: http://localhost:8000/api/docs

You should see Swagger UI with these endpoints:
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/login/firebase
- POST /api/auth/refresh
- GET /api/auth/me
- POST /api/auth/logout

### ✅ Step 4: Test User Registration (via Swagger)

1. Go to http://localhost:8000/api/docs
2. Click on **POST /api/auth/register**
3. Click **Try it out**
4. Fill in the request body:
```json
{
  "email": "test@example.com",
  "password": "Test123456!",
  "display_name": "Test Student",
  "role": "student",
  "student_id": "STU001",
  "grade": "10"
}
```
5. Click **Execute**

**Expected Response (200):**
```json
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "token_type": "bearer",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "firebase_uid": "abc123...",
    "email": "test@example.com",
    "display_name": "Test Student",
    "role": "student",
    ...
  }
}
```

Copy the `access_token` for the next test!

### ✅ Step 5: Test Authenticated Endpoint

1. Still in Swagger UI
2. Click the **Authorize** button (top right, 🔓 icon)
3. Enter: `Bearer YOUR_ACCESS_TOKEN` (paste the token from Step 4)
4. Click **Authorize**, then **Close**
5. Click on **GET /api/auth/me**
6. Click **Try it out**, then **Execute**

**Expected Response (200):**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "email": "test@example.com",
  "display_name": "Test Student",
  "role": "student",
  ...
}
```

### ✅ Step 6: Test Frontend (After Backend is Running)

Open new terminal:

```powershell
# From project root
pnpm dev
```

**Expected Output:**
```
▲ Next.js 16.0.0
- Local:        http://localhost:3000
- ready in 2.3s
```

### ✅ Step 7: Test Frontend Authentication

1. **Create a test login page** (if not already created):

Create `app/test-auth/page.tsx`:
```typescript
'use client';

import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';

export default function TestAuthPage() {
  const [email, setEmail] = useState('test@example.com');
  const [password, setPassword] = useState('Test123456!');
  const [result, setResult] = useState('');
  const { login, user } = useAuth();

  const handleLogin = async () => {
    try {
      const user = await login(email, password);
      setResult(JSON.stringify(user, null, 2));
    } catch (error: any) {
      setResult('Error: ' + error.message);
    }
  };

  return (
    <div style={{ padding: '20px' }}>
      <h1>Test Authentication</h1>
      
      <div>
        <input 
          type="email" 
          value={email} 
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          style={{ display: 'block', margin: '10px 0', padding: '8px', width: '300px' }}
        />
        <input 
          type="password" 
          value={password} 
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          style={{ display: 'block', margin: '10px 0', padding: '8px', width: '300px' }}
        />
        <button onClick={handleLogin} style={{ padding: '8px 16px' }}>
          Login
        </button>
      </div>

      {user && (
        <div style={{ marginTop: '20px' }}>
          <h2>Logged in as:</h2>
          <p>Email: {user.email}</p>
          <p>Name: {user.display_name}</p>
          <p>Role: {user.role}</p>
        </div>
      )}

      {result && (
        <pre style={{ 
          marginTop: '20px', 
          padding: '10px', 
          background: '#f5f5f5',
          overflow: 'auto' 
        }}>
          {result}
        </pre>
      )}
    </div>
  );
}
```

2. **Visit**: http://localhost:3000/test-auth

3. **Click Login** (it will use the test account you created in Step 4)

**Expected Result:**
- "Logged in as:" section appears
- Shows user email, name, and role
- JSON response shows complete user object

### ✅ Step 8: Verify MongoDB Data

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Click **Browse Collections** on your cluster
3. Select database: **EduDash**
4. Select collection: **users**
5. You should see your test user document with:
   - `email`: "test@example.com"
   - `display_name`: "Test Student"
   - `role`: "student"
   - `firebase_uid`: (Firebase UID)

## 🐛 Troubleshooting

### Backend won't start

**Check 1: MongoDB password**
```powershell
# In backend/.env
MONGODB_URL=mongodb+srv://smartcart2025:ACTUAL_PASSWORD@smartcart.gh9rs42.mongodb.net/...
```

**Check 2: JWT Secret**
```powershell
# Generate one:
python -c "import secrets; print(secrets.token_urlsafe(32))"
# Add to backend/.env:
JWT_SECRET_KEY=<generated_value>
```

**Check 3: Firebase credentials**
Make sure you've added ALL Firebase Service Account fields from the JSON file.

### MongoDB connection fails

**Error**: "Connection refused" or "Authentication failed"

**Solutions**:
1. Check password is correct in `.env`
2. Whitelist your IP in MongoDB Atlas → Network Access
3. Test connection string in MongoDB Compass

### Firebase initialization fails

**Error**: "Could not initialize Firebase"

**Solutions**:
1. Verify all Firebase credentials in `.env`
2. Ensure `FIREBASE_PRIVATE_KEY` includes `\n` characters
3. Check Firebase project exists and is active

### Frontend can't connect to backend

**Error**: "Network Error" or CORS error

**Solutions**:
1. Check backend is running on port 8000
2. Verify `CORS_ORIGINS` in `backend/.env` includes `http://localhost:3000`
3. Restart backend after changing CORS settings

### "Cannot find module 'axios'" or 'firebase'

**Solution**:
```powershell
npm install axios firebase
```

## ✅ Success Criteria

All of these should work:

- [ ] Backend starts without errors
- [ ] Health check returns 200 OK
- [ ] Swagger docs load and show all endpoints
- [ ] Can register user via Swagger
- [ ] Can get user info with token
- [ ] MongoDB shows user document
- [ ] Frontend starts without errors
- [ ] Can login from test page
- [ ] User object displayed correctly
- [ ] Browser console has no errors

## 🎉 Next Steps After Testing

Once all tests pass:

1. **Integrate auth into your existing dashboard**:
   - Wrap app with `<AuthProvider>`
   - Update `dashboard-page.tsx` to use `useAuth()`
   - Add login/register pages
   - Protect routes based on user role

2. **Add more API endpoints**:
   - Courses CRUD
   - Assignments CRUD
   - Materials CRUD
   - Submissions
   - Analytics

3. **Enhance UI**:
   - Add loading states
   - Error handling
   - User profile page
   - Role-based navigation

4. **Deploy**:
   - Backend to Render/Railway/AWS
   - Frontend to Vercel
   - Update CORS and API URLs

## 📊 Test Results Template

```
BACKEND TESTS:
[ ] Health check works
[ ] Swagger UI loads
[ ] User registration works
[ ] User login works
[ ] Token authentication works
[ ] MongoDB connection successful
[ ] Firebase initialization successful

FRONTEND TESTS:
[ ] App starts without errors
[ ] Firebase SDK initialized
[ ] API client works
[ ] useAuth hook works
[ ] Login flow works
[ ] User data displayed
[ ] Token stored correctly

INTEGRATION TESTS:
[ ] Frontend can register user
[ ] Frontend can login user
[ ] Token refresh works
[ ] Protected routes work
[ ] Role-based access works
```

---

**All tests passing?** You're ready to build! 🚀
