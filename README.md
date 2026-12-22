# Tasky – Task Management System

Tasky is a full-stack task management application designed to help managers and employees organize tasks, collaborate, track deadlines, and monitor project progress through a centralized workspace.

## Live Demo

- Frontend: https://tasky-zeta-dusky.vercel.app/
- Backend API: https://tasky-backend-five.vercel.app/
- GitHub: https://github.com/Hammadshaikh123-p/Tasky

## Features

### Manager Module

- Secure login and role-based authorization
- Create, update, assign, and delete tasks
- Manage employee accounts
- Monitor employee performance
- Track task completion and deadlines
- View dashboard statistics and reports

### Employee Module

- Secure registration and login
- View assigned tasks
- Update task status
- Manage subtasks
- Participate in task discussions
- Upload and download attachments
- View deadline notifications

### Task Management

- Task title and description
- Employee assignment
- Start and due dates
- Task priorities: Low, Medium, High, Urgent
- Task statuses: Pending, In Progress, Completed, Overdue
- Subtasks and comments
- File attachments
- Search and filtering
- Automatic overdue status updates

### Visualization and Reporting

- Interactive dashboard
- Drag-and-drop Kanban board
- Calendar view
- Gantt chart
- Employee performance reports
- Task completion statistics
- In-app deadline notifications
- Responsive user interface

## Technology Stack

### Frontend

- React.js
- Vite
- React Router DOM
- Axios
- Recharts
- Lucide React
- React Big Calendar
- Dnd Kit
- Date-fns
- React Hot Toast
- CSS3

### Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (JWT)
- Bcrypt.js
- Multer
- CORS
- Dotenv

### Deployment

- Vercel
- GitHub
- MongoDB Atlas

## Project Structure

```text
Tasky/
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── server.js
│   ├── package.json
│   └── vercel.json
├── public/
├── src/
│   ├── api/
│   ├── context/
│   ├── layouts/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── package.json
├── vite.config.js
├── vercel.json
└── README.md
```

## Local Installation

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account

### Clone Repository

```bash
git clone https://github.com/Hammadshaikh123-p/Tasky.git
cd Tasky
```

### Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal in the repository root.

```bash
npm install
```

Create a `.env` file in the repository root.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

## Database Collections

### Users

Stores user accounts, encrypted password hashes, names, email addresses, and roles.

### Tasks

Stores task information, assigned employees, creators, priorities, statuses, deadlines, subtasks, and comments.

### Attachments

Stores uploaded files, file metadata, associated tasks, and uploader references.

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register employee |
| POST | /api/auth/login | Authenticate user |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | Retrieve accessible tasks |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |

### Subtasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks/:id/subtasks | Add subtask |
| PUT | /api/tasks/:id/subtasks/:subtaskId | Update subtask |
| DELETE | /api/tasks/:id/subtasks/:subtaskId | Delete subtask |

### Comments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks/:id/comments | Add comment |

### Attachments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/tasks/:id/attachments | Upload file |
| GET | /api/tasks/:id/attachments | List attachments |
| GET | /api/tasks/:id/attachments/:attachmentId | Download file |
| DELETE | /api/tasks/:id/attachments/:attachmentId | Delete attachment |

### Employees

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employees | List employees |
| POST | /api/employees | Create employee |
| PUT | /api/employees/:id | Update employee |

### Dashboard and Reports

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/dashboard/stats | Dashboard statistics |
| GET | /api/dashboard/performance | Employee performance reports |

### Notifications

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/notifications | Retrieve deadline notifications |

## Authentication and Authorization

Protected API endpoints require a valid JWT token.

```http
Authorization: Bearer YOUR_TOKEN
```

The application supports two roles:

- Manager: Employee management, task administration, and performance reporting.
- Employee: Assigned task access, status updates, and collaboration.

Public registration creates employee accounts only. Manager accounts must be provisioned by an authorized administrator.

## Security Features

- Bcrypt password hashing
- JWT authentication
- Role-based access control
- Protected API endpoints
- Task ownership validation
- Environment variable protection
- File upload validation
- Database access restrictions

## Deployment Architecture

```text
React Frontend (Vercel)
          |
          | HTTPS / REST API
          |
Express Backend (Vercel)
          |
          | Mongoose
          |
MongoDB Atlas
```

## Known Limitations

- Notifications are available inside the application.
- Overdue task updates are triggered by API requests.
- File uploads are subject to Vercel Functions payload limits.
- The Gantt chart provides timeline visualization.
- Employee performance is measured using task completion statistics.

## Future Enhancements

- Email and push notifications
- Real-time collaboration
- Advanced reporting
- PDF and CSV report exports
- Cloud file storage
- Task dependencies
- Dark mode

## Developer

**Muhammad Hammad Jameel**

Full Stack Web Developer

GitHub: https://github.com/Hammadshaikh123-p

## Project Purpose

This project was developed as an academic full-stack development assignment to demonstrate practical knowledge of React, Node.js, Express.js, MongoDB, REST APIs, authentication, database management, and cloud deployment.

---

**Tasky – Organize. Collaborate. Achieve.**
