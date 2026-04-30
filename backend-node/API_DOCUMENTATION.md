# NyayaAI - API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## AUTH ENDPOINTS

### 1. Register User
**POST** `/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "consumer",
  "phone": "+91-9876543210",
  "address": "123 Main St, City, State"
}
```

**Success Response (201):**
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

---

### 2. Login
**POST** `/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Success Response (200):**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "consumer"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### 3. Get Current User
**GET** `/auth/me`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "consumer",
    "phone": "+91-9876543210",
    "address": "123 Main St, City, State"
  }
}
```

---

### 4. Update Profile
**PUT** `/auth/profile`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Doe Updated",
  "phone": "+91-9876543211",
  "address": "456 Oak Ave, City, State"
}
```

**Success Response (200):**
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": 1,
    "name": "John Doe Updated",
    "email": "john@example.com",
    "phone": "+91-9876543211",
    "address": "456 Oak Ave, City, State"
  }
}
```

---

## CHAT ENDPOINTS

### 1. Start New Chat
**POST** `/chat/start`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Employment Dispute Discussion"
}
```

**Success Response (201):**
```json
{
  "message": "Chat started successfully",
  "chat": {
    "id": 1,
    "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "title": "Employment Dispute Discussion",
    "createdAt": "2024-04-29T10:30:00Z"
  }
}
```

---

### 2. Add Message to Chat
**POST** `/chat/message`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "sender": "user",
  "messageText": "I have been wrongfully terminated from my job. What are my options?"
}
```

**Success Response (201):**
```json
{
  "message": "Message added successfully",
  "data": {
    "messageId": "msg-123456",
    "sender": "user",
    "messageText": "I have been wrongfully terminated from my job. What are my options?",
    "createdAt": "2024-04-29T10:31:00Z"
  }
}
```

---

### 3. Get Chat History
**GET** `/chat/:chatId`

**Headers:**
```
Authorization: Bearer <token>
```

**Example URL:**
```
/chat/f47ac10b-58cc-4372-a567-0e02b2c3d479
```

**Success Response (200):**
```json
{
  "chat": {
    "id": 1,
    "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "title": "Employment Dispute Discussion",
    "messages": [
      {
        "messageId": "msg-123456",
        "sender": "user",
        "messageText": "I have been wrongfully terminated from my job. What are my options?",
        "createdAt": "2024-04-29T10:31:00Z"
      },
      {
        "messageId": "msg-123457",
        "sender": "ai",
        "messageText": "I'm sorry to hear about your situation. You may have grounds for a wrongful termination lawsuit...",
        "createdAt": "2024-04-29T10:32:00Z"
      }
    ]
  }
}
```

---

### 4. Get User's Chats
**GET** `/chat?limit=10&offset=0`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "total": 3,
  "chats": [
    {
      "id": 1,
      "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "title": "Employment Dispute Discussion",
      "messageCount": 5,
      "lastMessageAt": "2024-04-29T10:32:00Z",
      "createdAt": "2024-04-29T10:30:00Z"
    }
  ]
}
```

---

### 5. Update Chat Title
**PUT** `/chat/:chatId/title`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "title": "Updated Title - Employment Case"
}
```

**Success Response (200):**
```json
{
  "message": "Chat title updated successfully",
  "chat": {
    "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
    "title": "Updated Title - Employment Case"
  }
}
```

---

## CASE ENDPOINTS

### 1. Generate Case Summary
**POST** `/case/generate-summary`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "chatId": "f47ac10b-58cc-4372-a567-0e02b2c3d479"
}
```

**Success Response (201):**
```json
{
  "message": "Case summary generated successfully",
  "caseSummary": {
    "caseId": "case-789456",
    "chatId": 1,
    "clientDetails": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210"
    },
    "caseType": "Civil",
    "factsOfCase": "Applicant was terminated from employment without cause...",
    "legalIssues": [
      "Wrongful termination",
      "Breach of employment contract",
      "Violation of labor laws"
    ],
    "actionsTaken": "Documentation of termination and communications collected",
    "reliefSought": "Reinstatement or monetary damages",
    "urgencyLevel": "high",
    "suggestedNextSteps": [
      "Document all evidence and communications",
      "Gather relevant legal documents",
      "Consult with assigned lawyer"
    ]
  }
}
```

---

### 2. Get Case Summary
**GET** `/case/:caseId`

**Headers:**
```
Authorization: Bearer <token>
```

**Example URL:**
```
/case/case-789456
```

**Success Response (200):**
```json
{
  "caseSummary": {
    "caseId": "case-789456",
    "chatId": 1,
    "clientDetails": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210"
    },
    "caseType": "Civil",
    "factsOfCase": "Applicant was terminated from employment without cause...",
    "legalIssues": [
      "Wrongful termination",
      "Breach of employment contract"
    ],
    "urgencyLevel": "high",
    "LawyerAssignments": [
      {
        "assignmentId": "assign-123",
        "status": "in_progress",
        "assignedDate": "2024-04-29T11:00:00Z",
        "Lawyer": {
          "id": 2,
          "specialization": "Employment Law",
          "experienceYears": 8,
          "User": {
            "name": "Sarah Johnson",
            "email": "sarah@example.com",
            "phone": "+91-9876543212"
          }
        }
      }
    ]
  }
}
```

---

### 3. Get User's Cases
**GET** `/case?limit=10&offset=0`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "total": 2,
  "cases": [
    {
      "caseId": "case-789456",
      "caseType": "Civil",
      "urgencyLevel": "high",
      "generatedAt": "2024-04-29T10:45:00Z"
    },
    {
      "caseId": "case-789457",
      "caseType": "Criminal",
      "urgencyLevel": "critical",
      "generatedAt": "2024-04-28T14:20:00Z"
    }
  ]
}
```

---

### 4. Assign Lawyer to Case
**POST** `/case/assign-lawyer`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "caseId": "case-789456",
  "lawyerId": 2,
  "notes": "Expert in employment law with 8 years experience"
}
```

**Success Response (201):**
```json
{
  "message": "Lawyer assigned successfully",
  "assignment": {
    "assignmentId": "assign-123",
    "caseId": "case-789456",
    "lawyerId": 2,
    "status": "assigned",
    "assignedDate": "2024-04-29T11:00:00Z"
  }
}
```

---

### 5. Update Assignment Status
**PUT** `/case/assignment/:assignmentId/status`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "status": "in_progress"
}
```

**Success Response (200):**
```json
{
  "message": "Assignment status updated successfully",
  "assignment": {
    "assignmentId": "assign-123",
    "status": "in_progress",
    "closedDate": null
  }
}
```

---

## LAWYER ENDPOINTS

### 1. Get All Lawyers
**GET** `/lawyer?specialization=Employment Law&limit=10&offset=0`

**Success Response (200):**
```json
{
  "total": 5,
  "lawyers": [
    {
      "id": 2,
      "specialization": "Employment Law",
      "experienceYears": 8,
      "hourlyRate": "250.00",
      "totalCases": 45,
      "avgRating": "4.8",
      "user": {
        "id": 3,
        "name": "Sarah Johnson",
        "email": "sarah@example.com",
        "phone": "+91-9876543212"
      }
    }
  ]
}
```

---

### 2. Get Lawyer Profile
**GET** `/lawyer/profile/:lawyerId`

**Success Response (200):**
```json
{
  "lawyer": {
    "id": 2,
    "specialization": "Employment Law",
    "experienceYears": 8,
    "barLicense": "BAR-2024-001",
    "hourlyRate": "250.00",
    "totalCases": 45,
    "avgRating": "4.8",
    "bio": "Senior employment law specialist with expertise in wrongful termination cases...",
    "User": {
      "id": 3,
      "name": "Sarah Johnson",
      "email": "sarah@example.com",
      "phone": "+91-9876543212",
      "address": "Legal Plaza, Suite 200, City"
    }
  }
}
```

---

### 3. Get Lawyer Dashboard
**GET** `/lawyer/dashboard`

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Success Response (200):**
```json
{
  "lawyer": {
    "id": 2,
    "specialization": "Employment Law",
    "experienceYears": 8,
    "totalCases": 45,
    "avgRating": "4.8"
  },
  "assignedCases": [
    {
      "assignmentId": "assign-123",
      "status": "in_progress",
      "assignedDate": "2024-04-29T11:00:00Z",
      "caseDetails": {
        "caseId": "case-789456",
        "caseType": "Civil",
        "urgencyLevel": "high",
        "generatedAt": "2024-04-29T10:45:00Z"
      }
    }
  ]
}
```

---

### 4. Get Assigned Cases
**GET** `/lawyer/cases?status=in_progress&limit=10&offset=0`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "total": 3,
  "cases": [
    {
      "assignmentId": "assign-123",
      "status": "in_progress",
      "assignedDate": "2024-04-29T11:00:00Z",
      "closedDate": null,
      "caseSummary": {
        "caseId": "case-789456",
        "caseType": "Civil",
        "clientDetails": {
          "name": "John Doe",
          "email": "john@example.com"
        },
        "urgencyLevel": "high",
        "generatedAt": "2024-04-29T10:45:00Z"
      }
    }
  ]
}
```

---

### 5. Get Case Details (Lawyer View)
**GET** `/lawyer/case/:caseId`

**Headers:**
```
Authorization: Bearer <token>
```

**Success Response (200):**
```json
{
  "caseSummary": {
    "caseId": "case-789456",
    "caseType": "Civil",
    "clientDetails": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210"
    },
    "factsOfCase": "Applicant was terminated from employment without cause...",
    "legalIssues": [
      "Wrongful termination",
      "Breach of employment contract"
    ],
    "actionsTaken": "Documentation collected",
    "reliefSought": "Reinstatement or monetary damages",
    "urgencyLevel": "high",
    "suggestedNextSteps": [
      "Document all evidence",
      "Gather legal documents",
      "Prepare for hearing"
    ],
    "chatHistory": [
      {
        "messageId": "msg-123456",
        "sender": "user",
        "messageText": "I have been wrongfully terminated...",
        "createdAt": "2024-04-29T10:31:00Z"
      }
    ],
    "clientInfo": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+91-9876543210"
    }
  }
}
```

---

## ERROR RESPONSES

### 400 - Bad Request
```json
{
  "error": "Validation failed",
  "details": [
    {
      "param": "email",
      "msg": "Invalid email format"
    }
  ]
}
```

### 401 - Unauthorized
```json
{
  "error": {
    "message": "Invalid or expired token",
    "status": 401,
    "timestamp": "2024-04-29T10:30:00Z"
  }
}
```

### 403 - Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 404 - Not Found
```json
{
  "error": {
    "message": "Case not found",
    "status": 404,
    "timestamp": "2024-04-29T10:30:00Z"
  }
}
```

### 500 - Server Error
```json
{
  "error": {
    "message": "Internal Server Error",
    "status": 500,
    "timestamp": "2024-04-29T10:30:00Z"
  }
}
```

---

## QUICK TEST FLOW

1. **Register a Consumer:**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test Consumer",
       "email": "consumer@test.com",
       "password": "password123",
       "role": "consumer"
     }'
   ```

2. **Start a Chat:**
   ```bash
   curl -X POST http://localhost:5000/api/chat/start \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"title": "Test Case"}'
   ```

3. **Add Messages:**
   ```bash
   curl -X POST http://localhost:5000/api/chat/message \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{
       "chatId": "chat-uuid",
       "sender": "user",
       "messageText": "I need legal help..."
     }'
   ```

4. **Generate Case Summary:**
   ```bash
   curl -X POST http://localhost:5000/api/case/generate-summary \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{"chatId": "chat-uuid"}'
   ```

5. **Assign Lawyer:**
   ```bash
   curl -X POST http://localhost:5000/api/case/assign-lawyer \
     -H "Authorization: Bearer <token>" \
     -H "Content-Type: application/json" \
     -d '{
       "caseId": "case-uuid",
       "lawyerId": 2,
       "notes": "Assign best available lawyer"
     }'
   ```
