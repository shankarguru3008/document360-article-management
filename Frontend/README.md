# Document360 Article Management App – Frontend

A lightweight React application that interacts with the backend service to perform CRUD operations on Document360 Knowledge Base articles.  
This project is part of the Full-Stack Development Task.

---

## 📌 Overview

This frontend provides a simple and intuitive UI to manage Knowledge Base articles through the backend developed using Node.js/Express.  
All CRUD actions (Create, Read, Update, Delete) are handled through backend API endpoints.

---

## 🚀 Features

- Display list of articles  
- Create article (title + content)  
- Edit article  
- Delete article with confirmation  
- Communicates only with backend (no direct Document360 calls)  
- Basic search, sort, and pagination  
- Login + session handling  
- Token management panel for Document360 Access Token  

---

## 🛠 Tech Stack

- React (Vite)
- React Router DOM
- Axios
- JWT Decode
- CSS (custom)

---

## 📁 Project Structure

```
src/
│── API/Axios.js # Axios instance
│── Pages/Login.jsx # Client login
│── Pages/Register.jsx # Register client
│── Pages/Articles.jsx # List + Create + Edit + Delete
│── Services/ClientService.js # All backend API calls
│── App.jsx # Routing setup
│── main.jsx
│── style.css
```

---

## ⚙️ Installation & Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Environment variables

Create a `.env` file:

```
VITE_API_URL=BACKEND_END_URL (Based on backend development server)
```

### 4. Start development server
```bash
npm run dev
```

Runs at: http://localhost:5173

### 5. Build for production
```bash
npm run build
```

---

## 🔌 API Integration (Backend Endpoints Used)

| Method | Endpoint                  | Purpose                             |
| ------ | ------------------------- | ---------------------------------   |
| POST   | /doc360/register          | Used for user registration          |
| POST   | /doc360/login             | Used for user login                 |
| POST   | /doc360/getArticles       | Used to fetch articles              |
| POST   | /doc360/createArticle     | Used to create an article           |
| POST   | /doc360/updateArticle     | Used for updating an article        |
| POST   | /doc360/deleteArticle     | Used for deleting an article        |
| POST   | /doc360/updateAccessToken | Used for Doc360 access token update |
| POST   | /doc360/getDropdownValues | Used to fetch dropdown values       |


All calls are made through `ClientService.js`.

---

## 🔐 Authentication

- JWT returned by backend on login
- Stored in sessionStorage
- Auto redirect to login if token missing or expired
- Logout clears session

---

## 🖥️ Usage Guide

### 1. Login

- Enter email + password
- Redirect to articles dashboard

### 2. Articles Page

- View article list
- Search and sort
- Create new article
- Edit article
- Delete article with confirmation
- Log out from the application (Session will be cleared)

### 3. Token Management

- View Document 360 Access Token
- Update Document360 Access Token from UI

---

## 🧪 Troubleshooting

| Issue                | Cause                   | Solution                     |
| -------------        | ---------------         | ----------------             |
| Cannot load articles | Backend not running     | Start backend                |
| 404/Network error    | Wrong URL in .env       | Correct VITE_API_URL         |
| Login failing        | Invalid credentials     | Create user / check backend  |
| CORS error           | Missing CORS on backend | Enable CORS middleware       |

---
