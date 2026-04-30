# NyayaAI - Complete Setup & Deployment Guide

## 📋 Overview

NyayaAI is a full-stack legal AI platform built with:
- **Backend**: Node.js + Express + MySQL + Sequelize
- **Frontend**: HTML5 + CSS3 + Vanilla JavaScript
- **Features**: Chat system, AI-powered case summaries, lawyer assignment, lawyer dashboard

---

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL Server (v5.7+)
- npm or yarn

### 1. Backend Setup

#### Step 1.1: Navigate to backend directory
```bash
cd backend-node
```

#### Step 1.2: Install dependencies
```bash
npm install
```

#### Step 1.3: Create MySQL Database
```bash
# Connect to MySQL
mysql -u root -p

# Create database and import schema
CREATE DATABASE nyayaai;
USE nyayaai;
SOURCE database/schema.sql;
```

#### Step 1.4: Configure Environment
```bash
# Copy and edit the .env file
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=nyayaai

JWT_SECRET=your_super_secret_jwt_key_12345
JWT_EXPIRY=7d

CORS_ORIGIN=http://localhost:3000
```

#### Step 1.5: Start the server
```bash
# Development
npm run dev

# Production
npm start
```

**Expected output:**
```
🚀 Server running on port 5000
📧 Environment: development
```

---

### 2. Frontend Setup

#### Step 2.1: Navigate to frontend directory
```bash
cd frontend
```

#### Step 2.2: Update API base URL (if needed)
Edit `chat.js` and `lawyer-dashboard.js`:
```javascript
const API_BASE = 'http://localhost:5000/api';
```

#### Step 2.3: Serve frontend
The frontend is already running on `http://localhost:3000` via Python HTTP server. 

For development with live reload, you can use:
```bash
# Using Node.js http-server
npm install -g http-server
http-server -p 3000

# Or using Python 3
python -m http.server 3000
```

---

## 📁 Project Structure

```
nyaya-ai/
├── backend-node/
│   ├── src/
│   │   ├── config/          # Database config
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Auth, error handling
│   │   ├── models/          # Sequelize models
│   │   ├── routes/          # API endpoints
│   │   ├── services/        # Business logic
│   │   └── index.js         # Main app
│   ├── database/
│   │   └── schema.sql       # SQL schema
│   ├── package.json
│   ├── .env.example
│   └── README.md
│
├── frontend/
│   ├── chat-interface.html  # Chat UI
│   ├── chat.js              # Chat logic
│   ├── chat.css             # Chat styles
│   ├── lawyer-dashboard.html # Lawyer dashboard
│   ├── lawyer-dashboard.js   # Dashboard logic
│   ├── lawyer-dashboard.css  # Dashboard styles
│   ├── login.html           # Login page
│   ├── home.html            # Home page
│   └── styles.css           # Global styles
│
└── README.md
```

---

## 🔐 Authentication Flow

### Registration
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "securePassword123",
    "role": "consumer"
  }'
```

**Response:**
```json
{
  "message": "User registered successfully",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "consumer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "securePassword123"
  }'
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {...},
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Store token in localStorage:**
```javascript
localStorage.setItem('authToken', response.token);
```

---

## 💬 Chat Flow

### 1. Start New Chat
```bash
curl -X POST http://localhost:5000/api/chat/start \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title": "Employment Issue"}'
```

### 2. Add Message
```bash
curl -X POST http://localhost:5000/api/chat/message \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "sender": "user",
    "messageText": "I was wrongfully terminated..."
  }'
```

### 3. Get Chat History
```bash
curl -X GET http://localhost:5000/api/chat/f47ac10b-58cc-4372-a567-0e02b2c3d479 \
  -H "Authorization: Bearer <token>"
```

---

## 📋 Case Management Flow

### 1. Generate Case Summary
```bash
curl -X POST http://localhost:5000/api/case/generate-summary \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"}'
```

**Response includes structured summary with:**
- Client Details
- Case Type
- Facts of Case
- Legal Issues
- Actions Taken
- Relief Sought
- Urgency Level
- Suggested Next Steps

### 2. Assign Lawyer
```bash
curl -X POST http://localhost:5000/api/case/assign-lawyer \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "case-uuid",
    "lawyerId": 2,
    "notes": "Expert in employment law"
  }'
```

### 3. Update Assignment Status
```bash
curl -X PUT http://localhost:5000/api/case/assignment/assign-123/status \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"status": "in_progress"}'
```

---

## 👨‍⚖️ Lawyer Features

### 1. View Dashboard
```bash
curl -X GET http://localhost:5000/api/lawyer/dashboard \
  -H "Authorization: Bearer <lawyer_token>"
```

### 2. Get Assigned Cases
```bash
curl -X GET "http://localhost:5000/api/lawyer/cases?status=in_progress" \
  -H "Authorization: Bearer <lawyer_token>"
```

### 3. View Case Details
```bash
curl -X GET http://localhost:5000/api/lawyer/case/case-uuid \
  -H "Authorization: Bearer <lawyer_token>"
```

Includes:
- Full case summary
- Chat history with client
- Client contact information
- Assignment status

---

## 🗄️ Database Schema

### Users Table
```sql
- id (PK)
- name
- email (UNIQUE)
- password_hash
- role (consumer/lawyer)
- phone
- address
- is_active
- timestamps
```

### Lawyers Table
```sql
- id (PK)
- lawyer_id (FK → users.id)
- specialization
- experience_years
- bar_license
- hourly_rate
- total_cases
- avg_rating
- bio
- timestamps
```

### Chats Table
```sql
- id (PK)
- chat_id (UNIQUE UUID)
- user_id (FK → users.id)
- title
- summary_generated
- timestamps
```

### Messages Table
```sql
- id (PK)
- message_id (UNIQUE UUID)
- chat_id (FK → chats.id)
- sender (user/ai)
- message_text
- timestamps
```

### Case Summaries Table
```sql
- id (PK)
- case_id (UNIQUE UUID)
- chat_id (FK → chats.id)
- client_details (JSON)
- case_type
- facts_of_case
- legal_issues (JSON)
- actions_taken
- relief_sought
- urgency_level
- suggested_next_steps (JSON)
- generated_at
```

### Lawyer Assignments Table
```sql
- id (PK)
- assignment_id (UNIQUE UUID)
- case_id (FK → case_summaries.id)
- lawyer_id (FK → lawyers.id)
- status (assigned/in_progress/closed)
- assigned_date
- closed_date
- notes
- timestamps
```

---

## 🔧 Configuration

### Sequelize Models
Models are defined in `src/models/`:
- User.js - User with password hashing
- Lawyer.js - Lawyer profile
- Chat.js - Chat sessions
- Message.js - Chat messages
- CaseSummary.js - Case summaries
- LawyerAssignment.js - Case-lawyer assignments
- ActivityLog.js - Audit trail

### Authentication Middleware
JWT token validation with role-based access control:
```javascript
authMiddleware - Validates JWT token
roleMiddleware('lawyer') - Restricts to lawyer role
```

---

## 📊 Sample Workflows

### Consumer Workflow
1. Register as consumer
2. Login
3. Start a new chat
4. Exchange messages with AI
5. Generate case summary
6. Select and assign lawyer
7. Track case status

### Lawyer Workflow
1. Register as lawyer
2. Verify lawyer profile setup
3. Login to dashboard
4. View assigned cases
5. Review case summaries
6. Access chat history
7. Update case status

---

## 🚢 Deployment

### Backend Deployment (Using Render/Heroku)

#### 1. Prepare for deployment
```bash
# Set environment to production in .env
NODE_ENV=production

# Ensure Procfile exists
echo "web: node src/index.js" > Procfile
```

#### 2. Database Setup
Use MySQL service like:
- Aiven MySQL
- AWS RDS
- DigitalOcean Managed Database
- Cleardb (Heroku)

#### 3. Deploy to Heroku
```bash
heroku create nyayaai-backend
heroku addons:create cleardb:ignite
heroku config:set JWT_SECRET=your_production_secret
git push heroku main
```

#### 4. Deploy to Render
```bash
# Connect GitHub repo
# Set environment variables in Render dashboard
# Deploy from `main` branch
```

### Frontend Deployment (Using Vercel/Netlify)

#### 1. Prepare for deployment
```bash
cd frontend

# Update API_BASE to production URL
# sed -i 's|http://localhost:5000|https://api.nyayaai.com|g' *.js
```

#### 2. Deploy to Vercel
```bash
npm i -g vercel
vercel --prod
```

#### 3. Deploy to Netlify
```bash
npm run build  # If using build process
netlify deploy --prod --dir=.
```

---

## 🧪 Testing

### Backend Tests
```bash
npm test
```

### API Testing with Postman
1. Import `API_DOCUMENTATION.md` endpoints
2. Set `{{token}}` variable from login response
3. Test each endpoint

### Manual Testing Checklist
- [ ] User Registration
- [ ] User Login
- [ ] Chat Creation
- [ ] Message Exchange
- [ ] Case Summary Generation
- [ ] Lawyer Assignment
- [ ] Lawyer Dashboard
- [ ] Case Details View

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to database"
**Solution:**
- Check MySQL is running: `mysql -u root -p`
- Verify DB credentials in `.env`
- Ensure database `nyayaai` exists

### Issue: "JWT error"
**Solution:**
- Verify `JWT_SECRET` in `.env`
- Check token is sent in Authorization header
- Token might be expired, re-login

### Issue: "CORS error"
**Solution:**
- Verify `CORS_ORIGIN` in `.env` matches frontend URL
- Check frontend making requests to correct API URL

### Issue: "Case summary not generating"
**Solution:**
- Chat must have messages first
- Check AI service integration
- Verify case_summaries table exists

---

## 📚 Documentation

- [API Documentation](backend-node/API_DOCUMENTATION.md)
- [Backend README](backend-node/README.md)
- [Database Schema](backend-node/database/schema.sql)

---

## 🎯 Next Steps

### Future Enhancements
1. **Real-time Messaging** - WebSocket integration for live chat
2. **AI Integration** - OpenAI GPT-4 API for better summaries
3. **File Uploads** - Document and evidence management
4. **Video Consultations** - WebRTC for lawyer-client meetings
5. **Payment System** - Stripe integration
6. **Mobile App** - React Native
7. **Analytics Dashboard** - Advanced reporting
8. **Email Notifications** - SendGrid integration

---

## 📞 Support

For issues, questions, or feature requests:
1. Check documentation
2. Review API responses for error details
3. Check server logs: `npm run dev`
4. Verify database connection
5. Test endpoints with Postman/Curl

---

## 📜 License

ISC

---

## ✅ Checklist Before Production

- [ ] Environment variables properly set
- [ ] Database backed up
- [ ] SSL/HTTPS enabled
- [ ] JWT secret changed from default
- [ ] CORS properly configured
- [ ] Rate limiting implemented
- [ ] Input validation in place
- [ ] Error handling tested
- [ ] Logging configured
- [ ] Database indexes created
- [ ] API documentation updated
- [ ] Team trained on deployment

---

**Ready to serve justice with AI! ⚖️✨**
