# TaskFlow – MERN Task Management Application

A full-stack task management application built using the MERN stack.

## Features

- User registration and login
- JWT-based authentication
- Secure password hashing with bcrypt
- Create, read, update and delete tasks
- Task priority management
- Task status management
- User-specific task management
- MongoDB database integration
- Responsive React interface

## Technology Stack

**Frontend:** React.js, Vite, CSS

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**Authentication:** JWT, bcrypt

**Version Control:** Git and GitHub

## Project Structure

```text
TaskFlow-MERN/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── public/
│   └── src/
└── .gitignore
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/pkedare/TaskFlow-MERN.git
cd TaskFlow-MERN
```

### 2. Backend setup

```bash
cd backend
npm install
```

Configure your `.env` file using `.env.example`.

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

### 4. Start backend

In another terminal:

```bash
cd backend
npm start
```

## Security

- Passwords are hashed using bcrypt.
- Authentication uses JWT.
- Environment variables are excluded from Git.

## Author

Piyush Kedare

GitHub: https://github.com/pkedare

---

**Project:** TaskFlow MERN Application
