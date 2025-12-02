# Document360 Article Management — Backend

A lightweight Node.js/Express backend that integrates with the Document360 REST API to perform CRUD operations on Knowledge Base articles. This backend provides authentication, encrypted token storage, request validation, centralized error handling, using a layered architecture.

## Features

- CRUD operations for Document360 knowledge base articles
- JWT authentication (45-minute expiry)
- Encrypted storage for client passwords and Document360 access tokens
- Request validation using AJV
- Centralized error handling and error logging to the database
- Layered architecture (Router → BusinessLayer → DataAccessLayer)

## Technology Stack

- Node.js (ES Modules)
- Express
- Axios
- SQL Server (Sequelize)
- JWT
- AJV
- dotenv

## Folder Structure

```
Backend/
├── Index.js
├── package.json
├── .env
├── BusinessLayer/
│   ├── ArticlesBL.js
│   ├── ManageClientBL.js
    ├── ErrorHandlerBL.js
    └── CommonBL.js
├── DataAccessLayer/
│   ├── ArticlesDL.js
│   └── CommonDL.js
├── Router/
│   └── Doc360Router.js
└── Util/
    ├── API.js
    ├── CommonBO.js
    ├── ValidatorSchema.js
    └── Query.js
```

## Setup

1. Install dependencies

```powershell
npm install
```

2. Create a `.env` file at the project root with values similar to below:

```ini
PORT=PORT_NUMBER

# Database
DB_SERVER=SERVER_NAME
DB_NAME=DATABASE_NAME
DB_USER=SQL_USER_NAME
DB_PASSWORD=SQL_USER_PASSWORD

# Document360 Base URL
D360_BASE_URL=https://api.document360.com/v1

# JWT Secret
JWT_SECRET=JWT_SECRET_KEY

# Encryption Key
PASSPHRASE=ENCRYPTION_PASSPHRASE
```

3. Start the backend

```powershell
npm start
# or
node Index.js
```

## Database Overview

Tables used:

- `manageClient` — stores encrypted client credentials and Document360 access tokens (fields: `username`, `password` (encrypted), `accessToken` (encrypted), `createdAt`, `modifiedAt`)
- `errorLogs` — stores application errors (fields: `id`, `route`, `message`, `stacktrace`, `timestamp`)

## Authentication Flow

1. Client registers with `/register` (public)
2. Client logs in via `/login` and receives a JWT which is stored in session storage (expires in 45 minutes)
3. Protected routes require the JWT in the request (current implementation expects the token in the request body as `{ "token": "<jwt>" }`).

## API Endpoints

Public routes

| Method | Endpoint    | Description                        |
|--------|-------------|------------------------------------|
| POST   | /register   | Register a new client              |
| POST   | /login      | Authenticate user & return JWT     |

Protected routes (JWT required)

| Method | Endpoint                 | Description                          |
|--------|--------------------------|--------------------------------------|
| POST   | /getArticles             | Fetch all Document360 articles       |
| POST   | /createArticle           | Create an article                    |
| POST   | /updateArticle           | Update an article by ID              |
| POST   | /deleteArticle           | Delete an article by ID              |
| POST   | /updateAccessToken       | Fetch dropdown values                |
| POST   | /getDropdownValues       | Update encrypted Document360 token   |

External API's Used

| Method | Endpoint                 | Description                          |
|--------|--------------------------|--------------------------------------|
| GET    | /articles                | Fetch all Document360 articles       |
| POST   | /articles                | Create an article                    |
| PUT    | /articles/:id            | Update an article by ID              |
| DELETE | /articles/:id            | Delete an article by ID              |

## Error Handling

- All unhandled or major failures are routed to a centralized error handler.
- Errors are persisted to the `errorLogs` table for diagnostics.
- API returns consistent JSON responses with appropriate HTTP status codes.

## Deliverables

- Complete backend source code
- Full CRUD operations + authentication
- SQL DB structures
- Environment configuration template
- Postman collection
