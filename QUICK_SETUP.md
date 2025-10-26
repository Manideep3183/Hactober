# ⚡ Quick Setup Guide

## 🚨 IMMEDIATE ACTIONS REQUIRED

### 1. Update MongoDB Password (REQUIRED)

Edit `backend\.env` line 6:
```env
MONGODB_URL=mongodb+srv://smartcart2025:YOUR_PASSWORD_HERE@smartcart.gh9rs42.mongodb.net/?appName=SmartCart
```
Replace `<db_password>` with your actual MongoDB Atlas password.

### 2. Get Firebase Service Account (REQUIRED)

1. Visit: https://console.firebase.google.com/project/edudash-4f7ef/settings/serviceaccounts/adminsdk
2. Click "Generate New Private Key"
3. Download JSON file
4. Copy these values to `backend\.env`:
   - `FIREBASE_PRIVATE_KEY_ID` → from `private_key_id`
   - `FIREBASE_PRIVATE_KEY` → from `private_key` (keep quotes and \n!)
   - `FIREBASE_CLIENT_EMAIL` → from `client_email`
   - `FIREBASE_CLIENT_ID` → from `client_id`
   - `FIREBASE_CLIENT_CERT_URL` → from `client_x509_cert_url`

### 3. Generate JWT Secret (REQUIRED)

```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```
Copy output to `backend\.env` → `JWT_SECRET_KEY=`

### 4. Whitelist IP in MongoDB Atlas (REQUIRED)

1. Visit: https://cloud.mongodb.com/
2. Network Access → Add IP Address
3. Add Current IP Address or 0.0.0.0/0 (allow all)

## 📦 Install Dependencies

```powershell
# Frontend (from project root)
npm install firebase axios

# Backend (from backend folder)
cd backend
pip install -r requirements.txt
```

## 🚀 Start the Stack

### Terminal 1: Backend
```powershell
cd backend
.\start.ps1
```
Visit: http://localhost:8000/api/docs

### Terminal 2: Frontend
```powershell
pnpm dev
```
Visit: http://localhost:3000

## ✅ Configuration Files Updated

### Backend:
- `backend\.env` - Your MongoDB & Firebase config
- `backend\.env.example` - Template updated

### Frontend:
- `lib\firebase.ts` - Firebase client SDK
- `lib\api.ts` - API client with auth
- `hooks\use-auth.tsx` - Auth hook
- `.env.local` - Frontend env vars

## 🎯 What's Configured

✅ MongoDB Atlas: `EduDash` database  
✅ Firebase Project: `edudash-4f7ef`  
✅ Firebase Auth Domain: `edudash-4f7ef.firebaseapp.com`  
✅ API Endpoint: `http://localhost:8000/api`  

## 🔑 Database Details

- **Cluster**: smartcart.gh9rs42.mongodb.net
- **Database**: EduDash
- **App Name**: SmartCart
- **Username**: smartcart2025
- **Password**: <YOU NEED TO ADD THIS>

## 🎨 Ready to Code!

After completing the 4 required actions above, you're ready to:

1. Test backend: http://localhost:8000/health
2. View API docs: http://localhost:8000/api/docs
3. Test authentication on frontend
4. Build your dashboard features!

## 📖 Full Documentation

- `CONFIGURATION_COMPLETE.md` - Detailed setup instructions
- `backend/README.md` - Complete API documentation
- `backend/QUICKSTART.md` - Backend setup guide
- `backend/INTEGRATION_GUIDE.md` - Frontend integration

---

**Missing something?** Check `CONFIGURATION_COMPLETE.md` for detailed instructions!
