# NyayaAI Backend - Node.js/Express

Production-ready legal AI backend with chat, case summary generation, and lawyer assignment features.

## Features

- **User Authentication** - Register and login with role-based access (consumer/lawyer)
- **Chat System** - Create chats, exchange messages with AI, store conversation history
- **Case Summary Generation** - AI-powered generation of structured legal case summaries
- **Lawyer Assignment** - Assign lawyers to cases with status tracking
- **Lawyer Dashboard** - View assigned cases, client details, and chat history
- **Activity Logging** - Track all important actions

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MySQL
- **ORM**: Sequelize
- **Authentication**: JWT
- **Validation**: express-validator

## Project Structure

```
backend-node/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── controllers/
│   │   ├── AuthController.js    # Authentication logic
│   │   ├── ChatController.js    # Chat management
│   │   ├── CaseController.js    # Case & summary management
│   │   └── LawyerController.js  # Lawyer dashboard
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication & role checks
│   │   ├── errorHandler.js      # Global error handling
│   │   └── validators.js        # Request validation
│   ├── models/
│   │   ├── index.js             # Sequelize initialization
│   │   ├── User.js              # User model
│   │   ├── Lawyer.js            # Lawyer model
│   │   ├── Chat.js              # Chat model
│   │   ├── Message.js           # Message model
│   │   ├── CaseSummary.js       # Case summary model
│   │   ├── LawyerAssignment.js  # Case-lawyer assignment
│   │   └── ActivityLog.js       # Activity logging
│   ├── routes/
│   │   ├── authRoutes.js        # Auth endpoints
│   │   ├── chatRoutes.js        # Chat endpoints
│   │   ├── caseRoutes.js        # Case endpoints
│   │   └── lawyerRoutes.js      # Lawyer endpoints
│   ├── services/
│   │   ├── AuthService.js       # Auth business logic
│   │   ├── ChatService.js       # Chat business logic
│   │   └── CaseSummaryService.js # Case summary generation
│   ├── utils/
│   └── index.js                 # Main application file
├── database/
│   ├── schema.sql               # Complete database schema
│   ├── migrations/              # Sequelize migrations
│   └── seeders/                 # Database seeders
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies
└── API_DOCUMENTATION.md         # Complete API docs
```

## Installation

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Setup Environment Variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=5000
   NODE_ENV=development
   
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=nyayaai
   
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRY=7d
   
   CORS_ORIGIN=http://localhost:3000
   ```

3. **Setup MySQL Database**
   ```bash
   # Create database and import schema
   mysql -u root -p < database/schema.sql
   ```

4. **Run Migrations** (if using Sequelize migrations)
   ```bash
   npm run migrate
   ```

## Running the Server

### Development
```bash
npm run dev
```

### Production
```bash
npm start
```

Server will run on `http://localhost:5000`

## Database Schema

### Tables

1. **users** - Store user information (consumer/lawyer)
2. **lawyers** - Lawyer specialization and credentials
3. **chats** - Conversation sessions
4. **messages** - Individual chat messages
5. **case_summaries** - Generated legal case summaries
6. **lawyer_assignments** - Case-lawyer associations
7. **activity_logs** - Audit trail of actions

See [schema.sql](database/schema.sql) for detailed schema.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Chat
- `POST /api/chat/start` - Start new chat
- `POST /api/chat/message` - Add message to chat
- `GET /api/chat` - Get user's chats
- `GET /api/chat/:chatId` - Get chat history
- `PUT /api/chat/:chatId/title` - Update chat title

### Cases
- `POST /api/case/generate-summary` - Generate case summary
- `GET /api/case` - Get user's cases
- `GET /api/case/:caseId` - Get case details
- `POST /api/case/assign-lawyer` - Assign lawyer
- `PUT /api/case/assignment/:assignmentId/status` - Update assignment status

### Lawyer
- `GET /api/lawyer` - List all lawyers
- `GET /api/lawyer/profile/:lawyerId` - Get lawyer profile
- `GET /api/lawyer/dashboard` - Lawyer dashboard (authenticated)
- `GET /api/lawyer/cases` - Lawyer's assigned cases
- `GET /api/lawyer/case/:caseId` - Case details for lawyer

See [API_DOCUMENTATION.md](API_DOCUMENTATION.md) for complete details.

## Models Relationships

```
User (1) ──── (1) Lawyer
  │
  ├─── (1) ──── (Many) Chat
  │             │
  │             └─── (Many) Message
  │             └─── (1) CaseSummary
  │                      │
  │                      └─── (Many) LawyerAssignment
  │                               │
  │                               └─── (Many) Lawyer
  │
  └─── (Many) ActivityLog
```

## Key Features

### 1. Authentication & Authorization
- JWT-based authentication
- Role-based access control (consumer/lawyer)
- Password hashing with bcryptjs

### 2. Chat System
- UUID-based chat IDs
- Message history storage
- Sender identification (user/ai)
- Timestamp tracking

### 3. Case Summary Generation
- Analyzes chat content
- Extracts case facts and legal issues
- Generates structured summary with:
  - Client details
  - Case type classification
  - Facts of case
  - Legal issues
  - Actions taken
  - Relief sought
  - Urgency level
  - Suggested next steps

### 4. Lawyer Management
- Lawyer specialization tracking
- Experience and ratings
- Case assignment with status
- Dashboard for case tracking

### 5. Activity Logging
- Audit trail for case actions
- User activity tracking

## Error Handling

- Comprehensive error messages
- HTTP status codes
- Validation error details
- Global error middleware

## Security Features

- JWT token validation
- Password hashing
- CORS configuration
- Input validation
- SQL injection prevention (via ORM)

## Environment Variables

```env
PORT                - Server port (default: 5000)
NODE_ENV           - Environment (development/test/production)
DB_HOST            - Database host
DB_PORT            - Database port
DB_USER            - Database user
DB_PASSWORD        - Database password
DB_NAME            - Database name
JWT_SECRET         - JWT signing secret
JWT_EXPIRY         - Token expiration time
CORS_ORIGIN        - Allowed CORS origin
AI_API_KEY         - AI service API key (for future integration)
AI_MODEL           - AI model to use (for future integration)
```

## Testing

```bash
npm test
```

## Deployment

1. Set environment to production:
   ```env
   NODE_ENV=production
   ```

2. Build/compile if needed

3. Run:
   ```bash
   npm start
   ```

## Future Enhancements

- [ ] AI service integration (GPT-4, Claude, etc.)
- [ ] Real-time messaging with WebSockets
- [ ] File uploads (documents, evidence)
- [ ] Email notifications
- [ ] Payment integration
- [ ] Advanced analytics
- [ ] Case templates
- [ ] Video consultations
- [ ] Mobile app support

## License

ISC

## Support

For issues or questions, please create an issue in the repository.
