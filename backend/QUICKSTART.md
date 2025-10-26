# Educational Dashboard Backend - Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:

1. ✅ Python 3.9+ installed
   ```powershell
   python --version
   ```

2. ✅ MongoDB installed and running
   - **Local**: Download from https://www.mongodb.com/try/download/community
   - **Cloud**: Create free cluster at https://www.mongodb.com/cloud/atlas
   
   Test MongoDB:
   ```powershell
   # If using local MongoDB
   mongod --version
   
   # Start MongoDB (if not running as service)
   mongod
   ```

3. ✅ Firebase Project
   - Go to https://console.firebase.google.com/
   - Create a new project or use existing one

## Setup Steps

### Step 1: Install Python Dependencies

```powershell
cd backend
pip install -r requirements.txt
```

### Step 2: Configure Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click the gear icon ⚙️ > Project Settings
4. Go to **Service Accounts** tab
5. Click **Generate New Private Key**
6. Download the JSON file
7. Open the JSON file and copy values to `.env` file

### Step 3: Configure Environment Variables

Edit `backend\.env` file with your credentials:

#### MongoDB Configuration
```env
# For local MongoDB
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB_NAME=educational_dashboard

# For MongoDB Atlas (cloud)
MONGODB_URL=mongodb+srv://username:password@cluster.mongodb.net/
```

#### Firebase Configuration
Copy from the downloaded JSON file:
```env
FIREBASE_PROJECT_ID=<from JSON: project_id>
FIREBASE_PRIVATE_KEY_ID=<from JSON: private_key_id>
FIREBASE_PRIVATE_KEY="<from JSON: private_key>"  # Keep the quotes!
FIREBASE_CLIENT_EMAIL=<from JSON: client_email>
FIREBASE_CLIENT_ID=<from JSON: client_id>
FIREBASE_CLIENT_CERT_URL=<from JSON: client_x509_cert_url>
```

Also add Web API config (from Project Settings > General):
```env
FIREBASE_API_KEY=<Your Web API Key>
FIREBASE_AUTH_DOMAIN=<your-project>.firebaseapp.com
FIREBASE_STORAGE_BUCKET=<your-project>.appspot.com
```

#### JWT Secret Key
Generate a secure random key:
```powershell
python -c "import secrets; print(secrets.token_urlsafe(32))"
```
Copy the output to `.env`:
```env
JWT_SECRET_KEY=<paste generated key here>
```

### Step 4: Run the Backend

```powershell
cd backend
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will start at:
- 🌐 API: http://localhost:8000
- 📚 Swagger Docs: http://localhost:8000/api/docs
- 📖 ReDoc: http://localhost:8000/api/redoc
- ❤️ Health Check: http://localhost:8000/health

### Step 5: Test the API

#### Test Health Endpoint
```powershell
curl http://localhost:8000/health
```

Expected response:
```json
{
  "status": "healthy",
  "service": "Educational Dashboard API",
  "version": "1.0.0"
}
```

#### Test User Registration
```powershell
curl -X POST "http://localhost:8000/api/auth/register" `
  -H "Content-Type: application/json" `
  -d '{
    "email": "student@example.com",
    "password": "SecurePassword123!",
    "display_name": "John Doe",
    "role": "student",
    "student_id": "STU001",
    "grade": "10"
  }'
```

#### View API Documentation
Open your browser and go to:
- http://localhost:8000/api/docs (Swagger UI - interactive docs)

## Common Issues and Solutions

### Issue: "ModuleNotFoundError"
**Solution**: Install dependencies
```powershell
pip install -r requirements.txt
```

### Issue: "MongoDB connection failed"
**Solution**: 
- Check if MongoDB is running: `mongod --version`
- Verify MONGODB_URL in `.env`
- For Atlas: Whitelist your IP in Network Access

### Issue: "Firebase initialization failed"
**Solution**:
- Verify all Firebase credentials in `.env`
- Ensure FIREBASE_PRIVATE_KEY has proper line breaks (`\n`)
- Check Firebase project is active

### Issue: "CORS error from frontend"
**Solution**:
- Add frontend URL to CORS_ORIGINS in `.env`
- Example: `CORS_ORIGINS=http://localhost:3000,http://localhost:3001`
- Restart the backend server

## Next Steps

1. ✅ Backend is running
2. 🔄 Configure frontend to use backend API
3. 🔐 Implement authentication in frontend
4. 📊 Add more API endpoints (courses, assignments, etc.)

## Development Workflow

### Start Backend
```powershell
cd backend
python -m uvicorn app.main:app --reload
```

### Start Frontend
```powershell
cd ..  # Go back to project root
pnpm dev
```

### View Logs
- Backend logs appear in terminal
- MongoDB logs (if local): Check MongoDB data directory

### Stop Servers
- Press `Ctrl + C` in each terminal window

## Project Structure

```
backend/
├── app/
│   ├── api/
│   │   ├── dependencies.py       # Auth middleware
│   │   └── routes/
│   │       └── auth.py           # Auth endpoints
│   ├── core/
│   │   ├── config.py             # Configuration
│   │   ├── database.py           # MongoDB connection
│   │   ├── firebase.py           # Firebase Admin SDK
│   │   └── security.py           # JWT & password hashing
│   ├── models/
│   │   ├── user.py               # User model
│   │   ├── course.py             # Course model
│   │   ├── assignment.py         # Assignment model
│   │   └── ...                   # Other models
│   ├── schemas/
│   │   └── auth.py               # API schemas
│   └── main.py                   # FastAPI app
├── .env                          # Environment variables (SECRET!)
├── requirements.txt              # Python dependencies
└── README.md                     # Full documentation
```

## Quick Reference

### API Endpoints
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/login/firebase` - Login with Firebase token
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### User Roles
- `student` - Can view and submit assignments
- `teacher` - Can create assignments and grade
- `admin` - Full system access

### Token Expiration
- Access Token: 30 minutes
- Refresh Token: 7 days

## Support

For issues or questions:
1. Check the logs in terminal
2. Review the README.md for detailed documentation
3. Test endpoints in Swagger UI: http://localhost:8000/api/docs
4. Verify environment variables in `.env`

## Resources

- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Firebase Admin SDK](https://firebase.google.com/docs/admin/setup)
- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Beanie ODM](https://beanie-odm.dev/)
