# Document360 Article Management App

A full-stack application demonstrating CRUD operations on Document360 Knowledge Base articles using a **Node.js/Express backend** and a **React (Vite) frontend**.

---

## Project Overview

This system allows users to:

- View all Document360 articles inside a project
- Create new articles  
- Edit existing articles  
- Delete articles  
- Manage access tokens and API communication securely via backend  

The backend acts as a **middleware layer** between the frontend and the Document360 API, ensuring API keys never reach the client.

---

## Architecture

```
Frontend (React)  -->  Backend API (Node.js/Express)  -->  Document360 REST API
```

### **Key Responsibilities**
- **Frontend** → UI, forms, routing, user interactions  
- **Backend** → Document360 API calls, validation, business logic, error handling  
- **Document360 API** → Stores and manages KB articles  

---

## Folder Structure

```
Development/
│
│── Backend/
│   ├── BusinessLayer/
│   ├── DataAccessLayer/
│   ├── Router/
│   ├── Util/
│   └── ... backend code files
│
│── Frontend/
│   ├── src/
│   ├── public/
│   └── ... frontend code files
│
│── Setup Instructions.md   <-- contains detailed setup steps
│── README.md               <-- overall project description
```

---

## Features Implemented

### **🔹 Article Listing**
- Fetch and display all articles  
- Shows Title, ID, Last Modified Date  

### **🔹 Create Article**
- Title + Content form  
- Submits request through backend  
- Saves article in Document360  

### **🔹 Edit Article**
- Fetches article data by ID  
- Pre-filled form  
- Updates article and saves changes  

### **🔹 Delete Article**
- Confirmation modal  
- Deletes securely via backend  

### **🔹 Error Handling**
- Backend BL/DL architecture  
- Centralized error layer  
- Clean API responses  

### **🔹 API Token & Security**
- Document360 API key stored **only in backend**  
- Safe server-side communication  

---

## Tech Stack

### **Backend**
- Node.js  
- Express  
- Axios  
- AJV (validation)  
- Modular architecture (BL/DL pattern)

### **Frontend**
- React  
- Vite  
- Axios  
- React Router  
- CSS (custom)

---

## API Endpoints Implemented

| Method | Endpoint         | Description             |
|--------|------------------|-------------------------|
| GET    | /articles        | Fetch all articles      |
| POST   | /articles        | Create article          |
| PUT    | /articles/:id    | Update article          |
| DELETE | /articles/:id    | Delete article          |

---

## Notes

This project demonstrates:

- Well-structured backend architecture  
- Clean folder organization  
- Proper Document360 API integration  
- Modular React components  
- Centralized error handling  
- End-to-end CRUD functionality  
- Professional documentation  

---
