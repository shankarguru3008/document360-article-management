# Setup Instructions (Backend + Frontend)

## Backend Setup (Node.js + SQL Server)

### 1. Navigate to the Backend folder

```bash
cd Backend
```

### 2. Install dependencies

```bash
npm install (or) npm i
```

### 3. Create a .env file

Add the following inside the Backend folder:

```env
PORT=PORT_NUMBER

# Database
DB_SERVER=SERVER_NAME
DB_NAME=DATABASE_NAME
DB_USER=SQL_USER_NAME
DB_PASSWORD=SQL_USER_PASSWORD

# Document360 Base URL
D360_BASE_URL=https://api.document360.com/v2

# JWT Secret
JWT_SECRET=JWT_SECRET_KEY

# Encryption Key
PASSPHRASE=ENCRYPTION_PASSPHRASE
```

### 4. Start the backend server

```bash
npm start
```

or

```bash
node Index.js
```

## Frontend Setup (React + Vite)

### 1. Navigate to the Frontend folder

```bash
cd Frontend
```

### 2. Install dependencies

```bash
npm install (or) npm i
```

### 3. Create a .env file

Add this inside the Frontend folder:

```env
VITE_API_URL=BACKEND_URL
```

### 4. Start the development server

```bash
npm run dev
```

Frontend runs at: `http://localhost:5173`

### 5. Build for production

```bash
npm run build
```
