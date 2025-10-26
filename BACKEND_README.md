# Educational Dashboard - Backend Architecture & Workflow

## Table of Contents
1. [Overview](#overview)
2. [Technology Stack](#technology-stack)
3. [System Architecture](#system-architecture)
4. [Authentication & Authorization](#authentication--authorization)
5. [Database Schema](#database-schema)
6. [API Endpoints](#api-endpoints)
7. [RAG Flow Implementation](#rag-flow-implementation)
8. [Scout Assistant Implementation](#scout-assistant-implementation)
9. [Automated Alerts System](#automated-alerts-system)
10. [Deployment Strategy](#deployment-strategy)
11. [Security Best Practices](#security-best-practices)
12. [Performance Optimization](#performance-optimization)
13. [Testing Strategy](#testing-strategy)
14. [Future Enhancements](#future-enhancements)

---

## Overview

The Educational Dashboard is a comprehensive platform designed to facilitate seamless interaction between teachers and students. The backend is built using **FastAPI** with **Firebase Authentication** and **MongoDB** for data persistence, featuring AI-powered capabilities through RAG (Retrieval Augmented Generation) and Scout Assistant.

### Key Features
- 🔐 Dual authentication system (Firebase + MongoDB)
- 📚 RAG-powered document Q&A for study materials
- 🤖 AI Scout Assistant for academic guidance
- 📧 Automated deadline alerts and notifications
- 📊 Real-time analytics and performance tracking
- 🔄 Role-based access control (Student/Teacher)

---

## Technology Stack

### Backend Framework
- **FastAPI** - High-performance async Python web framework
- **Python 3.10+** - Programming language
- **Uvicorn** - ASGI server for FastAPI

### Authentication
- **Firebase Authentication** - Primary authentication provider
  - JWT token generation (30-minute access tokens)
  - 7-day refresh tokens
  - OAuth support (Google, GitHub, etc.)
- **Firebase Admin SDK** - Server-side token verification

### Database
- **MongoDB** - NoSQL database for flexible schema
  - Database: `EduDash`
  - Collections: `users`, `courses`, `assignments`, `submissions`, `materials`, `feedbacks`, `analytics`

### AI & Machine Learning
- **LangChain** - Framework for LLM applications
- **OpenAI GPT-4** - Language model for Scout Assistant
- **FAISS/Pinecone** - Vector database for RAG embeddings
- **Sentence Transformers** - Text embeddings generation
- **PyPDF2/PDFMiner** - PDF text extraction

### Additional Libraries
- **PyMongo** - MongoDB driver
- **Pydantic** - Data validation
- **Python-Jose** - JWT handling
- **APScheduler** - Task scheduling for alerts
- **SendGrid/AWS SES** - Email service
- **Redis** - Caching and session management

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Student    │  │   Teacher    │  │  Auth Pages  │      │
│  │  Dashboard   │  │  Dashboard   │  │              │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────────────────┬────────────────────────────────────┘
                         │ HTTPS/REST API
┌────────────────────────▼────────────────────────────────────┐
│                    API Gateway (FastAPI)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ Auth Router  │  │ User Router  │  │ Course Router│      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │Assignment    │  │ Material     │  │  AI Router   │      │
│  │   Router     │  │   Router     │  │ (RAG/Scout)  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────┬──────────────────┬──────────────┬─────────────┘
             │                  │              │
    ┌────────▼────────┐  ┌─────▼──────┐  ┌───▼──────────┐
    │   Firebase      │  │  MongoDB   │  │  Vector DB   │
    │ Authentication  │  │  (EduDash) │  │(FAISS/Pinecone)│
    └─────────────────┘  └────────────┘  └──────────────┘
                              │
                    ┌─────────▼─────────┐
                    │  Background Jobs  │
                    │ ┌───────────────┐ │
                    │ │ Alert Service │ │
                    │ └───────────────┘ │
                    │ ┌───────────────┐ │
                    │ │Email Scheduler│ │
                    │ └───────────────┘ │
                    └───────────────────┘
```

---

## Authentication & Authorization

### Authentication Flow

#### 1. User Registration/Login (Firebase-First)
```python
# Frontend Flow
1. User signs up/logs in via Firebase SDK
2. Firebase returns access token (30min) + refresh token (7 days)
3. Frontend stores tokens in secure storage
4. Frontend calls backend /auth/verify endpoint with Firebase token

# Backend Flow (/auth/verify)
1. Verify Firebase token using Admin SDK
2. Extract user data (uid, email, displayName)
3. Check if user exists in MongoDB
4. If not exists, auto-provision user in MongoDB
5. Return user data + role (student/teacher) to frontend
```

#### 2. Protected Route Access
```python
# middleware/auth.py
async def verify_token(token: str = Depends(oauth2_scheme)):
    try:
        # Verify Firebase token
        decoded_token = auth.verify_id_token(token)
        uid = decoded_token['uid']
        
        # Get user from MongoDB
        user = await db.users.find_one({"firebase_uid": uid})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        
        return user
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")
```

#### 3. Role-Based Access Control (RBAC)
```python
# middleware/rbac.py
def require_role(allowed_roles: List[str]):
    def decorator(func):
        async def wrapper(*args, user: dict = Depends(verify_token), **kwargs):
            if user['role'] not in allowed_roles:
                raise HTTPException(status_code=403, detail="Access denied")
            return await func(*args, user=user, **kwargs)
        return wrapper
    return decorator

# Usage in routes
@router.get("/teacher/courses")
@require_role(["teacher"])
async def get_courses(user: dict):
    return await course_service.get_teacher_courses(user['_id'])
```

### Token Refresh Flow
```python
# Frontend: When access token expires
1. Call Firebase SDK to refresh token
2. Get new access token
3. Update stored token
4. Retry failed request with new token
```

---

## Database Schema

### Users Collection
```json
{
  "_id": "ObjectId",
  "firebase_uid": "string (unique)",
  "email": "string (unique)",
  "displayName": "string",
  "role": "student | teacher",
  "profile": {
    "avatar": "string (URL)",
    "bio": "string",
    "department": "string",
    "studentId": "string (for students)",
    "employeeId": "string (for teachers)"
  },
  "createdAt": "ISODate",
  "updatedAt": "ISODate",
  "lastLogin": "ISODate"
}
```

### Courses Collection
```json
{
  "_id": "ObjectId",
  "name": "string",
  "code": "string (unique)",
  "description": "string",
  "teacher_id": "ObjectId (ref: users)",
  "students": ["ObjectId (ref: users)"],
  "status": "active | archived",
  "semester": "string",
  "credits": "number",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### Assignments Collection
```json
{
  "_id": "ObjectId",
  "title": "string",
  "description": "string",
  "course_id": "ObjectId (ref: courses)",
  "teacher_id": "ObjectId (ref: users)",
  "dueDate": "ISODate",
  "totalMarks": "number",
  "attachments": [
    {
      "filename": "string",
      "url": "string",
      "size": "number"
    }
  ],
  "status": "active | closed",
  "createdAt": "ISODate",
  "updatedAt": "ISODate"
}
```

### Submissions Collection
```json
{
  "_id": "ObjectId",
  "assignment_id": "ObjectId (ref: assignments)",
  "student_id": "ObjectId (ref: users)",
  "submittedAt": "ISODate",
  "files": [
    {
      "filename": "string",
      "url": "string",
      "size": "number"
    }
  ],
  "status": "pending | graded",
  "grade": "number",
  "feedback": "string",
  "gradedAt": "ISODate",
  "gradedBy": "ObjectId (ref: users)",
  "lateSubmission": "boolean"
}
```

### Study Materials Collection
```json
{
  "_id": "ObjectId",
  "title": "string",
  "description": "string",
  "course_id": "ObjectId (ref: courses)",
  "teacher_id": "ObjectId (ref: users)",
  "fileUrl": "string",
  "fileType": "pdf | docx | pptx | video",
  "fileSize": "number",
  "downloadCount": "number",
  "vectorized": "boolean",
  "embeddingId": "string (vector DB reference)",
  "uploadedAt": "ISODate"
}
```

### Feedbacks Collection
```json
{
  "_id": "ObjectId",
  "student_id": "ObjectId (ref: users)",
  "course_id": "ObjectId (ref: courses)",
  "teacher_id": "ObjectId (ref: users)",
  "rating": "number (1-5)",
  "comment": "string",
  "replied": "boolean",
  "reply": "string",
  "repliedAt": "ISODate",
  "createdAt": "ISODate"
}
```

### Analytics Collection
```json
{
  "_id": "ObjectId",
  "student_id": "ObjectId (ref: users)",
  "course_id": "ObjectId (ref: courses)",
  "metrics": {
    "overallGrade": "number",
    "assignmentCompletion": "number",
    "avgSubmissionTime": "string",
    "trend": "up | down | stable",
    "engagement": "number"
  },
  "lastUpdated": "ISODate"
}
```

### Alerts Collection
```json
{
  "_id": "ObjectId",
  "user_id": "ObjectId (ref: users)",
  "type": "deadline | grade | announcement",
  "title": "string",
  "message": "string",
  "link": "string",
  "read": "boolean",
  "emailSent": "boolean",
  "createdAt": "ISODate"
}
```

---

## API Endpoints

### Authentication Routes (`/api/auth`)
```python
POST   /auth/register          # Register new user (provision in MongoDB)
POST   /auth/verify            # Verify Firebase token + sync MongoDB
POST   /auth/logout            # Logout user
GET    /auth/me                # Get current user profile
PUT    /auth/profile           # Update user profile
```

### User Routes (`/api/users`)
```python
GET    /users/{user_id}        # Get user by ID (Admin/Teacher only)
GET    /users/search           # Search users (Admin/Teacher only)
PUT    /users/{user_id}/role   # Update user role (Admin only)
```

### Course Routes (`/api/courses`)
```python
# Teacher Routes
POST   /courses                # Create new course
GET    /courses/teacher        # Get teacher's courses
PUT    /courses/{course_id}    # Update course
DELETE /courses/{course_id}    # Delete course
POST   /courses/{course_id}/students  # Add students to course
DELETE /courses/{course_id}/students/{student_id}  # Remove student

# Student Routes
GET    /courses/student        # Get enrolled courses
GET    /courses/{course_id}    # Get course details
POST   /courses/{course_id}/enroll  # Enroll in course
```

### Assignment Routes (`/api/assignments`)
```python
# Teacher Routes
POST   /assignments            # Create assignment
GET    /assignments/teacher    # Get teacher's assignments
PUT    /assignments/{id}       # Update assignment
DELETE /assignments/{id}       # Delete assignment
GET    /assignments/{id}/submissions  # Get all submissions

# Student Routes
GET    /assignments/student    # Get student's assignments
GET    /assignments/{id}       # Get assignment details
POST   /assignments/{id}/submit  # Submit assignment
```

### Submission Routes (`/api/submissions`)
```python
# Teacher Routes
GET    /submissions/teacher    # Get all submissions for teacher's courses
PUT    /submissions/{id}/grade # Grade submission
POST   /submissions/{id}/feedback  # Add feedback

# Student Routes
GET    /submissions/student    # Get student's submissions
GET    /submissions/{id}       # Get submission details
PUT    /submissions/{id}       # Update submission (before deadline)
```

### Study Material Routes (`/api/materials`)
```python
# Teacher Routes
POST   /materials              # Upload study material
GET    /materials/teacher      # Get teacher's materials
PUT    /materials/{id}         # Update material
DELETE /materials/{id}         # Delete material

# Student Routes
GET    /materials/course/{course_id}  # Get course materials
GET    /materials/{id}/download       # Download material
POST   /materials/{id}/view           # Track view count
```

### Feedback Routes (`/api/feedbacks`)
```python
# Student Routes
POST   /feedbacks              # Submit feedback
GET    /feedbacks/student      # Get student's feedbacks

# Teacher Routes
GET    /feedbacks/teacher      # Get all feedbacks for teacher
PUT    /feedbacks/{id}/reply   # Reply to feedback
GET    /feedbacks/stats        # Get feedback statistics
```

### Analytics Routes (`/api/analytics`)
```python
# Teacher Routes
GET    /analytics/class/{course_id}   # Get class analytics
GET    /analytics/student/{student_id}  # Get individual student analytics

# Student Routes
GET    /analytics/my-progress  # Get own progress analytics
GET    /analytics/my-performance/{course_id}  # Get course performance
```

### AI Routes (`/api/ai`)
```python
# RAG Flow
POST   /ai/rag/query           # Query study materials (student)
POST   /ai/rag/vectorize       # Vectorize new material (teacher)
GET    /ai/rag/sources/{query_id}  # Get source citations

# Scout Assistant
POST   /ai/scout/chat          # Chat with Scout Assistant
GET    /ai/scout/history       # Get chat history
DELETE /ai/scout/history       # Clear chat history
POST   /ai/scout/suggest       # Get AI study suggestions
```

### Alert Routes (`/api/alerts`)
```python
GET    /alerts                 # Get user's alerts
PUT    /alerts/{id}/read       # Mark alert as read
PUT    /alerts/read-all        # Mark all alerts as read
DELETE /alerts/{id}            # Delete alert
```

---

## RAG Flow Implementation

### Overview
RAG (Retrieval Augmented Generation) enables students to ask questions about uploaded study materials and receive accurate, context-aware answers with source citations.

### Architecture
```
┌────────────────┐
│ Student Query  │
└───────┬────────┘
        │
        ▼
┌────────────────────────┐
│ Query Preprocessing    │
│ - Clean text           │
│ - Extract intent       │
└───────┬────────────────┘
        │
        ▼
┌────────────────────────┐
│ Generate Embeddings    │
│ (Sentence Transformers)│
└───────┬────────────────┘
        │
        ▼
┌────────────────────────┐
│ Vector Search          │
│ (FAISS/Pinecone)       │
│ - Find top K docs      │
│ - Similarity threshold │
└───────┬────────────────┘
        │
        ▼
┌────────────────────────┐
│ Context Construction   │
│ - Rank by relevance    │
│ - Limit token count    │
└───────┬────────────────┘
        │
        ▼
┌────────────────────────┐
│ LLM Generation         │
│ (GPT-4)                │
│ - Generate answer      │
│ - Include citations    │
└───────┬────────────────┘
        │
        ▼
┌────────────────────────┐
│ Response with Sources  │
└────────────────────────┘
```

### Implementation Steps

#### 1. Document Ingestion & Vectorization
```python
# services/rag_service.py
import fitz  # PyMuPDF
from sentence_transformers import SentenceTransformer
from langchain.text_splitter import RecursiveCharacterTextSplitter

class RAGService:
    def __init__(self):
        self.embedder = SentenceTransformer('all-MiniLM-L6-v2')
        self.vector_db = FAISSIndex()
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=1000,
            chunk_overlap=200
        )
    
    async def vectorize_material(self, material_id: str, file_path: str):
        """Extract text, chunk, and vectorize study material"""
        # Extract text from PDF
        text = self._extract_text_from_pdf(file_path)
        
        # Split into chunks
        chunks = self.text_splitter.split_text(text)
        
        # Generate embeddings
        embeddings = self.embedder.encode(chunks)
        
        # Store in vector DB with metadata
        for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
            metadata = {
                "material_id": material_id,
                "chunk_index": i,
                "text": chunk,
                "source": file_path
            }
            await self.vector_db.insert(
                vector=embedding,
                metadata=metadata
            )
        
        # Update MongoDB
        await db.materials.update_one(
            {"_id": ObjectId(material_id)},
            {"$set": {"vectorized": True}}
        )
    
    def _extract_text_from_pdf(self, file_path: str) -> str:
        """Extract text from PDF file"""
        doc = fitz.open(file_path)
        text = ""
        for page in doc:
            text += page.get_text()
        return text
```

#### 2. Query Processing & Retrieval
```python
# services/rag_service.py (continued)
    async def query_materials(
        self, 
        query: str, 
        course_id: str, 
        top_k: int = 5
    ) -> dict:
        """Query study materials using RAG"""
        # Generate query embedding
        query_embedding = self.embedder.encode([query])[0]
        
        # Search vector DB
        results = await self.vector_db.search(
            vector=query_embedding,
            top_k=top_k,
            filter={"course_id": course_id}
        )
        
        # Extract relevant contexts
        contexts = [r['metadata']['text'] for r in results]
        sources = [r['metadata']['source'] for r in results]
        
        # Generate answer using LLM
        answer = await self._generate_answer(query, contexts)
        
        return {
            "answer": answer,
            "sources": sources,
            "confidence": results[0]['score'] if results else 0
        }
    
    async def _generate_answer(
        self, 
        query: str, 
        contexts: List[str]
    ) -> str:
        """Generate answer using GPT-4"""
        from openai import AsyncOpenAI
        client = AsyncOpenAI()
        
        prompt = f"""
        You are an educational assistant. Answer the student's question based 
        ONLY on the provided context from their study materials.
        
        Context:
        {chr(10).join(contexts)}
        
        Question: {query}
        
        Instructions:
        1. Answer the question directly and accurately
        2. Use ONLY information from the context
        3. If the answer is not in the context, say so clearly
        4. Keep the answer concise and student-friendly
        5. Include relevant examples if present in context
        
        Answer:
        """
        
        response = await client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=500
        )
        
        return response.choices[0].message.content
```

#### 3. API Endpoint
```python
# routers/ai.py
@router.post("/rag/query")
async def rag_query(
    request: RAGQueryRequest,
    user: dict = Depends(verify_token)
):
    """Query study materials using RAG"""
    # Verify student has access to course
    enrollment = await db.courses.find_one({
        "_id": ObjectId(request.course_id),
        "students": ObjectId(user['_id'])
    })
    
    if not enrollment:
        raise HTTPException(status_code=403, detail="Not enrolled in course")
    
    # Perform RAG query
    result = await rag_service.query_materials(
        query=request.query,
        course_id=request.course_id,
        top_k=5
    )
    
    # Log query for analytics
    await db.rag_queries.insert_one({
        "user_id": ObjectId(user['_id']),
        "course_id": ObjectId(request.course_id),
        "query": request.query,
        "confidence": result['confidence'],
        "timestamp": datetime.utcnow()
    })
    
    return result
```

### Frontend Integration
```typescript
// Frontend: Query RAG Flow
const queryRAG = async (query: string, courseId: string) => {
  const response = await fetch('/api/ai/rag/query', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ query, course_id: courseId })
  });
  
  const data = await response.json();
  return data; // { answer, sources, confidence }
};
```

---

## Scout Assistant Implementation

### Overview
Scout Assistant is an AI-powered academic helper that provides general guidance, study tips, and answers to academic questions beyond specific course materials.

### Features
- General academic Q&A
- Study planning assistance
- Exam preparation tips
- Time management advice
- Learning strategy recommendations
- Career guidance

### Implementation

#### 1. Chat Service
```python
# services/scout_service.py
from openai import AsyncOpenAI
from typing import List, Dict

class ScoutAssistantService:
    def __init__(self):
        self.client = AsyncOpenAI()
        self.system_prompt = """
        You are Scout, an intelligent academic assistant for students. 
        Your role is to:
        1. Provide helpful academic guidance and study tips
        2. Answer general educational questions
        3. Help with time management and study planning
        4. Offer exam preparation strategies
        5. Suggest learning techniques
        6. Provide career guidance
        
        Guidelines:
        - Be encouraging and supportive
        - Use simple, clear language
        - Provide actionable advice
        - Don't write assignments or solve homework
        - Guide students to learn, don't give direct answers
        - Be concise but thorough
        """
    
    async def chat(
        self, 
        message: str, 
        history: List[Dict[str, str]],
        user_context: dict = None
    ) -> str:
        """Chat with Scout Assistant"""
        messages = [{"role": "system", "content": self.system_prompt}]
        
        # Add user context if available
        if user_context:
            context_msg = f"""
            Student Context:
            - Current courses: {', '.join(user_context.get('courses', []))}
            - Upcoming deadlines: {len(user_context.get('deadlines', []))}
            """
            messages.append({"role": "system", "content": context_msg})
        
        # Add chat history
        messages.extend(history)
        
        # Add current message
        messages.append({"role": "user", "content": message})
        
        # Generate response
        response = await self.client.chat.completions.create(
            model="gpt-4",
            messages=messages,
            temperature=0.7,
            max_tokens=800
        )
        
        return response.choices[0].message.content
    
    async def suggest_study_plan(
        self, 
        assignments: List[dict],
        user_preferences: dict
    ) -> dict:
        """Generate personalized study plan"""
        prompt = f"""
        Create a personalized study plan for a student with:
        
        Upcoming Assignments:
        {self._format_assignments(assignments)}
        
        Student Preferences:
        - Study time per day: {user_preferences.get('study_hours', 2)} hours
        - Preferred time: {user_preferences.get('preferred_time', 'Evening')}
        - Learning style: {user_preferences.get('learning_style', 'Visual')}
        
        Create a structured daily plan for the next week.
        """
        
        response = await self.client.chat.completions.create(
            model="gpt-4",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.6
        )
        
        return {
            "plan": response.choices[0].message.content,
            "generated_at": datetime.utcnow()
        }
```

#### 2. API Endpoints
```python
# routers/ai.py
@router.post("/scout/chat")
async def scout_chat(
    request: ScoutChatRequest,
    user: dict = Depends(verify_token)
):
    """Chat with Scout Assistant"""
    # Get user context
    courses = await db.courses.find({
        "students": ObjectId(user['_id']),
        "status": "active"
    }).to_list(length=10)
    
    deadlines = await db.assignments.find({
        "course_id": {"$in": [c['_id'] for c in courses]},
        "dueDate": {"$gte": datetime.utcnow()}
    }).sort("dueDate", 1).limit(5).to_list(length=5)
    
    user_context = {
        "courses": [c['name'] for c in courses],
        "deadlines": deadlines
    }
    
    # Get chat history
    history = await db.scout_chats.find({
        "user_id": ObjectId(user['_id'])
    }).sort("timestamp", -1).limit(10).to_list(length=10)
    
    chat_history = [
        {"role": h['role'], "content": h['content']} 
        for h in reversed(history)
    ]
    
    # Generate response
    response = await scout_service.chat(
        message=request.message,
        history=chat_history,
        user_context=user_context
    )
    
    # Save to history
    await db.scout_chats.insert_many([
        {
            "user_id": ObjectId(user['_id']),
            "role": "user",
            "content": request.message,
            "timestamp": datetime.utcnow()
        },
        {
            "user_id": ObjectId(user['_id']),
            "role": "assistant",
            "content": response,
            "timestamp": datetime.utcnow()
        }
    ])
    
    return {"response": response}

@router.post("/scout/suggest")
async def scout_suggest_plan(
    user: dict = Depends(verify_token)
):
    """Get AI-generated study plan"""
    # Get upcoming assignments
    assignments = await get_user_assignments(user['_id'])
    
    # Get user preferences
    preferences = await db.user_preferences.find_one({
        "user_id": ObjectId(user['_id'])
    }) or {}
    
    # Generate plan
    plan = await scout_service.suggest_study_plan(
        assignments=assignments,
        user_preferences=preferences
    )
    
    return plan
```

### Frontend Integration
```typescript
// Frontend: Chat with Scout
const chatWithScout = async (message: string) => {
  const response = await fetch('/api/ai/scout/chat', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ message })
  });
  
  const data = await response.json();
  return data.response;
};
```

---

## Automated Alerts System

### Overview
Automated system that sends notifications to students about upcoming deadlines, new assignments, grades, and announcements.

### Alert Types
1. **Deadline Alerts** - 3 days, 1 day, and 6 hours before due date
2. **Grade Notifications** - When assignment is graded
3. **New Assignment** - When teacher creates assignment
4. **Course Announcement** - Teacher broadcasts to course
5. **Feedback Received** - When teacher replies to feedback

### Implementation

#### 1. Alert Scheduler
```python
# services/alert_service.py
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from datetime import datetime, timedelta

class AlertService:
    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.email_service = EmailService()
    
    def start(self):
        """Start the alert scheduler"""
        # Check for deadline alerts every hour
        self.scheduler.add_job(
            self.check_deadline_alerts,
            CronTrigger(minute=0),  # Every hour
            id='deadline_alerts'
        )
        
        # Process pending email queue every 5 minutes
        self.scheduler.add_job(
            self.process_email_queue,
            CronTrigger(minute='*/5'),
            id='email_queue'
        )
        
        self.scheduler.start()
    
    async def check_deadline_alerts(self):
        """Check and create deadline alerts"""
        now = datetime.utcnow()
        
        # 3-day alerts
        three_days = now + timedelta(days=3)
        await self._create_alerts_for_timeframe(
            start=three_days,
            end=three_days + timedelta(hours=1),
            alert_type="3_day_deadline"
        )
        
        # 1-day alerts
        one_day = now + timedelta(days=1)
        await self._create_alerts_for_timeframe(
            start=one_day,
            end=one_day + timedelta(hours=1),
            alert_type="1_day_deadline"
        )
        
        # 6-hour alerts
        six_hours = now + timedelta(hours=6)
        await self._create_alerts_for_timeframe(
            start=six_hours,
            end=six_hours + timedelta(hours=1),
            alert_type="6_hour_deadline"
        )
    
    async def _create_alerts_for_timeframe(
        self, 
        start: datetime, 
        end: datetime,
        alert_type: str
    ):
        """Create alerts for assignments due in timeframe"""
        assignments = await db.assignments.find({
            "dueDate": {"$gte": start, "$lt": end},
            "status": "active"
        }).to_list(length=None)
        
        for assignment in assignments:
            # Get enrolled students
            course = await db.courses.find_one({
                "_id": assignment['course_id']
            })
            
            if not course:
                continue
            
            # Check who hasn't submitted
            for student_id in course['students']:
                submission = await db.submissions.find_one({
                    "assignment_id": assignment['_id'],
                    "student_id": student_id
                })
                
                if not submission:
                    # Create alert
                    await self.create_alert(
                        user_id=student_id,
                        alert_type="deadline",
                        title=f"Deadline Alert: {assignment['title']}",
                        message=self._get_deadline_message(
                            assignment, 
                            alert_type
                        ),
                        link=f"/assignments/{assignment['_id']}",
                        send_email=True
                    )
    
    async def create_alert(
        self,
        user_id: ObjectId,
        alert_type: str,
        title: str,
        message: str,
        link: str = None,
        send_email: bool = False
    ):
        """Create a new alert"""
        alert = {
            "user_id": user_id,
            "type": alert_type,
            "title": title,
            "message": message,
            "link": link,
            "read": False,
            "emailSent": False,
            "createdAt": datetime.utcnow()
        }
        
        result = await db.alerts.insert_one(alert)
        
        if send_email:
            await self.queue_email(result.inserted_id)
        
        return result.inserted_id
    
    async def queue_email(self, alert_id: ObjectId):
        """Queue email for sending"""
        await db.email_queue.insert_one({
            "alert_id": alert_id,
            "status": "pending",
            "attempts": 0,
            "createdAt": datetime.utcnow()
        })
    
    async def process_email_queue(self):
        """Process pending emails"""
        pending = await db.email_queue.find({
            "status": "pending",
            "attempts": {"$lt": 3}
        }).limit(50).to_list(length=50)
        
        for item in pending:
            try:
                alert = await db.alerts.find_one({
                    "_id": item['alert_id']
                })
                
                if not alert:
                    continue
                
                user = await db.users.find_one({
                    "_id": alert['user_id']
                })
                
                if not user:
                    continue
                
                # Send email
                await self.email_service.send_alert_email(
                    to_email=user['email'],
                    subject=alert['title'],
                    message=alert['message'],
                    link=alert.get('link')
                )
                
                # Mark as sent
                await db.email_queue.update_one(
                    {"_id": item['_id']},
                    {"$set": {"status": "sent"}}
                )
                
                await db.alerts.update_one(
                    {"_id": alert['_id']},
                    {"$set": {"emailSent": True}}
                )
                
            except Exception as e:
                # Increment attempts
                await db.email_queue.update_one(
                    {"_id": item['_id']},
                    {
                        "$inc": {"attempts": 1},
                        "$set": {"lastError": str(e)}
                    }
                )
    
    def _get_deadline_message(self, assignment: dict, alert_type: str) -> str:
        """Generate deadline message"""
        messages = {
            "3_day_deadline": f"Your assignment '{assignment['title']}' is due in 3 days. Start working on it!",
            "1_day_deadline": f"Reminder: '{assignment['title']}' is due tomorrow!",
            "6_hour_deadline": f"Urgent: '{assignment['title']}' is due in 6 hours!"
        }
        return messages.get(alert_type, "Assignment deadline approaching")

# Initialize in main.py
alert_service = AlertService()
alert_service.start()
```

#### 2. Email Service
```python
# services/email_service.py
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail

class EmailService:
    def __init__(self):
        self.client = SendGridAPIClient(os.getenv('SENDGRID_API_KEY'))
        self.from_email = 'noreply@edudash.com'
    
    async def send_alert_email(
        self,
        to_email: str,
        subject: str,
        message: str,
        link: str = None
    ):
        """Send alert email"""
        html_content = f"""
        <html>
            <body style="font-family: Arial, sans-serif; padding: 20px;">
                <h2 style="color: #6366f1;">{subject}</h2>
                <p>{message}</p>
                {f'<p><a href="https://edudash.com{link}" style="background-color: #6366f1; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Details</a></p>' if link else ''}
                <hr style="margin-top: 30px; border: none; border-top: 1px solid #e5e7eb;">
                <p style="color: #6b7280; font-size: 12px;">
                    This is an automated email from EduDash. Please do not reply.
                </p>
            </body>
        </html>
        """
        
        mail = Mail(
            from_email=self.from_email,
            to_emails=to_email,
            subject=subject,
            html_content=html_content
        )
        
        try:
            response = await self.client.send(mail)
            return response.status_code == 202
        except Exception as e:
            print(f"Email send failed: {e}")
            return False
```

#### 3. Event-Triggered Alerts
```python
# routers/assignments.py
@router.post("/assignments/{assignment_id}/submit")
async def submit_assignment(
    assignment_id: str,
    submission: SubmissionCreate,
    user: dict = Depends(verify_token)
):
    """Submit assignment"""
    # ... submission logic ...
    
    # Create alert for teacher
    assignment = await db.assignments.find_one({"_id": ObjectId(assignment_id)})
    await alert_service.create_alert(
        user_id=assignment['teacher_id'],
        alert_type="new_submission",
        title="New Submission Received",
        message=f"{user['displayName']} submitted '{assignment['title']}'",
        link=f"/teacher/submissions/{result.inserted_id}",
        send_email=True
    )
    
    return {"message": "Submitted successfully"}

# routers/submissions.py
@router.put("/submissions/{submission_id}/grade")
@require_role(["teacher"])
async def grade_submission(
    submission_id: str,
    grade_data: GradeSubmission,
    user: dict = Depends(verify_token)
):
    """Grade submission"""
    # ... grading logic ...
    
    submission = await db.submissions.find_one({"_id": ObjectId(submission_id)})
    
    # Create alert for student
    await alert_service.create_alert(
        user_id=submission['student_id'],
        alert_type="grade",
        title="Assignment Graded",
        message=f"Your grade for the assignment is {grade_data.grade}%",
        link=f"/assignments/{submission['assignment_id']}",
        send_email=True
    )
    
    return {"message": "Graded successfully"}
```

---

## Deployment Strategy

### Production Architecture

#### 1. Infrastructure
```yaml
# Docker Compose Setup
version: '3.8'

services:
  # FastAPI Backend
  api:
    build: ./backend
    container_name: edudash-api
    ports:
      - "8000:8000"
    environment:
      - MONGODB_URI=${MONGODB_URI}
      - FIREBASE_CREDENTIALS=${FIREBASE_CREDENTIALS}
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - redis
      - mongo
    restart: always
  
  # Redis Cache
  redis:
    image: redis:7-alpine
    container_name: edudash-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: always
  
  # MongoDB
  mongo:
    image: mongo:7
    container_name: edudash-mongo
    ports:
      - "27017:27017"
    environment:
      - MONGO_INITDB_ROOT_USERNAME=${MONGO_USER}
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD}
    volumes:
      - mongo_data:/data/db
    restart: always
  
  # Next.js Frontend
  frontend:
    build: ./frontend
    container_name: edudash-frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://api:8000
      - NEXT_PUBLIC_FIREBASE_CONFIG=${FIREBASE_CONFIG}
    depends_on:
      - api
    restart: always

volumes:
  redis_data:
  mongo_data:
```

#### 2. Environment Variables
```bash
# .env.production
# MongoDB
MONGODB_URI=mongodb://username:password@mongo:27017/EduDash?authSource=admin
MONGO_USER=admin
MONGO_PASSWORD=secure_password

# Firebase
FIREBASE_CREDENTIALS=/path/to/firebase-admin-sdk.json
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
FIREBASE_PROJECT_ID=your-project-id

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key

# Redis
REDIS_URL=redis://redis:6379

# SendGrid
SENDGRID_API_KEY=your_sendgrid_api_key

# Vector DB (Pinecone)
PINECONE_API_KEY=your_pinecone_api_key
PINECONE_ENVIRONMENT=us-west1-gcp

# App Config
APP_ENV=production
SECRET_KEY=your-secret-key-here
CORS_ORIGINS=https://edudash.com,https://www.edudash.com
```

#### 3. CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: '3.11'
      - name: Install dependencies
        run: |
          cd backend
          pip install -r requirements.txt
      - name: Run tests
        run: |
          cd backend
          pytest tests/
  
  build-and-deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker images
        run: |
          docker-compose -f docker-compose.prod.yml build
      
      - name: Push to Container Registry
        run: |
          echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
          docker-compose -f docker-compose.prod.yml push
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /opt/edudash
            docker-compose pull
            docker-compose up -d
```

#### 4. Nginx Reverse Proxy
```nginx
# /etc/nginx/sites-available/edudash
server {
    listen 80;
    server_name edudash.com www.edudash.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name edudash.com www.edudash.com;

    ssl_certificate /etc/letsencrypt/live/edudash.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/edudash.com/privkey.pem;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # API
    location /api {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # CORS headers
        add_header 'Access-Control-Allow-Origin' 'https://edudash.com' always;
        add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
        add_header 'Access-Control-Allow-Headers' 'Authorization, Content-Type' always;
    }

    # File uploads
    client_max_body_size 50M;
}
```

---

## Security Best Practices

### 1. Authentication Security
```python
# Implement rate limiting
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

@app.post("/auth/login")
@limiter.limit("5/minute")
async def login(request: Request):
    pass

# Token blacklisting (Redis)
async def blacklist_token(token: str):
    await redis.setex(f"blacklist:{token}", 3600, "1")

async def is_token_blacklisted(token: str) -> bool:
    return await redis.exists(f"blacklist:{token}")
```

### 2. Input Validation
```python
# Use Pydantic for strict validation
from pydantic import BaseModel, validator, EmailStr

class UserCreate(BaseModel):
    email: EmailStr
    displayName: str
    role: Literal["student", "teacher"]
    
    @validator('displayName')
    def validate_name(cls, v):
        if len(v) < 2 or len(v) > 50:
            raise ValueError('Name must be 2-50 characters')
        return v
```

### 3. SQL Injection Prevention
```python
# MongoDB is NoSQL but still sanitize inputs
from bson import ObjectId

def sanitize_object_id(id_string: str) -> ObjectId:
    if not ObjectId.is_valid(id_string):
        raise HTTPException(status_code=400, detail="Invalid ID")
    return ObjectId(id_string)
```

### 4. File Upload Security
```python
import hashlib
from pathlib import Path

ALLOWED_EXTENSIONS = {'.pdf', '.docx', '.pptx', '.mp4', '.jpg', '.png'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50MB

async def validate_upload(file: UploadFile):
    # Check extension
    ext = Path(file.filename).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="File type not allowed")
    
    # Check file size
    content = await file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large")
    
    # Reset file pointer
    await file.seek(0)
    
    # Generate secure filename
    file_hash = hashlib.sha256(content).hexdigest()[:16]
    return f"{file_hash}{ext}"
```

### 5. XSS Prevention
```python
import bleach

def sanitize_html(text: str) -> str:
    """Remove dangerous HTML tags"""
    allowed_tags = ['p', 'br', 'strong', 'em', 'u']
    return bleach.clean(text, tags=allowed_tags, strip=True)
```

---

## Performance Optimization

### 1. Database Indexing
```python
# Create indexes for frequently queried fields
async def create_indexes():
    # Users
    await db.users.create_index("firebase_uid", unique=True)
    await db.users.create_index("email", unique=True)
    
    # Courses
    await db.courses.create_index("code", unique=True)
    await db.courses.create_index("teacher_id")
    await db.courses.create_index([("students", 1)])
    
    # Assignments
    await db.assignments.create_index("course_id")
    await db.assignments.create_index("dueDate")
    await db.assignments.create_index([("course_id", 1), ("dueDate", 1)])
    
    # Submissions
    await db.submissions.create_index([("assignment_id", 1), ("student_id", 1)], unique=True)
    await db.submissions.create_index("status")
    
    # Alerts
    await db.alerts.create_index([("user_id", 1), ("read", 1)])
    await db.alerts.create_index("createdAt", expireAfterSeconds=2592000)  # 30 days TTL
```

### 2. Caching Strategy
```python
# Redis caching
import json
from redis import asyncio as aioredis

redis_client = aioredis.from_url(os.getenv("REDIS_URL"))

async def get_cached_or_fetch(
    key: str,
    fetch_func,
    ttl: int = 300
):
    """Get from cache or fetch and cache"""
    # Try cache
    cached = await redis_client.get(key)
    if cached:
        return json.loads(cached)
    
    # Fetch from DB
    data = await fetch_func()
    
    # Cache result
    await redis_client.setex(
        key,
        ttl,
        json.dumps(data, default=str)
    )
    
    return data

# Usage
@router.get("/courses/student")
async def get_student_courses(user: dict = Depends(verify_token)):
    cache_key = f"courses:student:{user['_id']}"
    
    async def fetch():
        return await db.courses.find({
            "students": ObjectId(user['_id'])
        }).to_list(length=None)
    
    courses = await get_cached_or_fetch(cache_key, fetch, ttl=600)
    return courses
```

### 3. Query Optimization
```python
# Use projections to fetch only needed fields
courses = await db.courses.find(
    {"students": ObjectId(user_id)},
    {"name": 1, "code": 1, "teacher_id": 1}  # Only fetch these fields
).to_list(length=None)

# Use aggregation pipeline for complex queries
pipeline = [
    {"$match": {"teacher_id": ObjectId(teacher_id)}},
    {"$lookup": {
        "from": "assignments",
        "localField": "_id",
        "foreignField": "course_id",
        "as": "assignments"
    }},
    {"$project": {
        "name": 1,
        "code": 1,
        "assignmentCount": {"$size": "$assignments"}
    }}
]
courses = await db.courses.aggregate(pipeline).to_list(length=None)
```

### 4. Async Operations
```python
import asyncio

# Parallel database queries
async def get_dashboard_data(user_id: str):
    courses_task = db.courses.find({"students": ObjectId(user_id)}).to_list(length=None)
    assignments_task = db.assignments.find({...}).to_list(length=None)
    alerts_task = db.alerts.find({"user_id": ObjectId(user_id)}).to_list(length=None)
    
    # Wait for all queries to complete
    courses, assignments, alerts = await asyncio.gather(
        courses_task,
        assignments_task,
        alerts_task
    )
    
    return {
        "courses": courses,
        "assignments": assignments,
        "alerts": alerts
    }
```

---

## Testing Strategy

### 1. Unit Tests
```python
# tests/test_auth.py
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_verify_token_success(client: AsyncClient, mock_firebase):
    response = await client.post(
        "/api/auth/verify",
        json={"token": "valid_token"}
    )
    assert response.status_code == 200
    assert "user" in response.json()

@pytest.mark.asyncio
async def test_verify_token_invalid(client: AsyncClient):
    response = await client.post(
        "/api/auth/verify",
        json={"token": "invalid_token"}
    )
    assert response.status_code == 401
```

### 2. Integration Tests
```python
# tests/test_assignments.py
@pytest.mark.asyncio
async def test_create_and_submit_assignment(
    client: AsyncClient,
    teacher_token: str,
    student_token: str
):
    # Teacher creates assignment
    response = await client.post(
        "/api/assignments",
        json={
            "title": "Test Assignment",
            "course_id": "course_123",
            "dueDate": "2025-11-01T23:59:59Z"
        },
        headers={"Authorization": f"Bearer {teacher_token}"}
    )
    assert response.status_code == 201
    assignment_id = response.json()["id"]
    
    # Student submits assignment
    response = await client.post(
        f"/api/assignments/{assignment_id}/submit",
        json={"content": "My submission"},
        headers={"Authorization": f"Bearer {student_token}"}
    )
    assert response.status_code == 200
```

### 3. Load Testing
```python
# locustfile.py
from locust import HttpUser, task, between

class EduDashUser(HttpUser):
    wait_time = between(1, 3)
    
    def on_start(self):
        # Login
        response = self.client.post("/api/auth/verify", json={
            "token": "test_token"
        })
        self.token = response.json()["token"]
    
    @task(3)
    def get_courses(self):
        self.client.get(
            "/api/courses/student",
            headers={"Authorization": f"Bearer {self.token}"}
        )
    
    @task(2)
    def get_assignments(self):
        self.client.get(
            "/api/assignments/student",
            headers={"Authorization": f"Bearer {self.token}"}
        )
    
    @task(1)
    def chat_with_scout(self):
        self.client.post(
            "/api/ai/scout/chat",
            json={"message": "How do I prepare for exams?"},
            headers={"Authorization": f"Bearer {self.token}"}
        )
```

---

## Future Enhancements

### Phase 2 Features

#### 1. Video Conferencing Integration
```python
# Integration with Jitsi/Zoom
- Live lectures with recording
- Breakout rooms for group work
- Screen sharing and whiteboard
- Attendance tracking via video
```

#### 2. Peer-to-Peer Learning
```python
# Student collaboration features
- Study groups with chat
- Peer review system for assignments
- Student-created study guides
- Discussion forums per course
```

#### 3. Gamification
```python
# Achievement and reward system
- Points for completing assignments early
- Badges for consistent performance
- Leaderboards (opt-in)
- Streak tracking for daily engagement
```

#### 4. Advanced Analytics
```python
# ML-powered insights
- Predict students at risk of failing
- Personalized learning path recommendations
- Optimal study time suggestions
- Content difficulty analysis
```

#### 5. Mobile App
```python
# React Native mobile application
- Push notifications for alerts
- Offline mode for downloaded materials
- Quick submission via camera
- Voice notes for Scout Assistant
```

#### 6. Parent Portal
```python
# Parent access to student progress
- View grades and attendance
- Receive progress reports
- Communication with teachers
- Set parental controls
```

#### 7. LMS Integration
```python
# Import from existing systems
- Canvas LMS integration
- Moodle import/export
- Google Classroom sync
- Blackboard compatibility
```

#### 8. Advanced RAG Features
```python
# Enhanced document understanding
- Multi-modal RAG (images, diagrams, videos)
- Cross-document reasoning
- Concept mapping generation
- Practice question generation from materials
```

#### 9. Plagiarism Detection
```python
# Submission integrity
- AI-powered plagiarism checking
- Code similarity detection
- Reference citation validation
- Originality score
```

#### 10. Accessibility Features
```python
# Inclusive learning
- Text-to-speech for all content
- Screen reader optimization
- High contrast mode
- Dyslexia-friendly fonts
- Multi-language support
```

---

## Getting Started

### Prerequisites
```bash
- Python 3.10+
- Node.js 18+
- MongoDB 7+
- Redis 7+
- Firebase account
- OpenAI API key
```

### Installation

#### 1. Clone Repository
```bash
git clone https://github.com/yourusername/educational-dashboard.git
cd educational-dashboard
```

#### 2. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Set environment variables
cp .env.example .env
# Edit .env with your credentials

# Run migrations
python scripts/init_db.py

# Start server
uvicorn main:app --reload --port 8000
```

#### 3. Frontend Setup
```bash
cd frontend
pnpm install

# Set environment variables
cp .env.example .env.local
# Edit .env.local with your credentials

# Start dev server
pnpm dev
```

#### 4. Access Application
```
Frontend: http://localhost:3000
Backend API: http://localhost:8000
API Docs: http://localhost:8000/docs
```

---

## API Documentation

Full API documentation is available at `/docs` (Swagger UI) when running the backend server.

### Quick Reference
```
Base URL: http://localhost:8000/api

Authentication: Bearer Token in Authorization header
Authorization: Bearer <firebase_token>

Common Status Codes:
200 - Success
201 - Created
400 - Bad Request
401 - Unauthorized
403 - Forbidden
404 - Not Found
500 - Server Error
```

---

## Support & Contact

- **Documentation**: [https://docs.edudash.com](https://docs.edudash.com)
- **GitHub Issues**: [https://github.com/yourusername/educational-dashboard/issues](https://github.com/yourusername/educational-dashboard/issues)
- **Email**: support@edudash.com
- **Discord**: [https://discord.gg/edudash](https://discord.gg/edudash)

---

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## Contributors

- **Backend Lead**: [Your Name]
- **Frontend Lead**: [Team Member]
- **AI/ML Engineer**: [Team Member]
- **DevOps**: [Team Member]

---

**Last Updated**: October 26, 2025
**Version**: 1.0.0
