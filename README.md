# CoLLabAI - Group Coordination System

CoLLabAI is a modern project management and team coordination platform designed for Academic, Workplace, and Startup teams.

## Tech Stack
- **Backend:** Node.js, Express.js
- **Frontend:** React (Vite), Tailwind CSS
- **Database:** MongoDB (Mongoose)
- **Auth:** JWT, bcrypt

## Features
- **Secure Auth:** JWT-based login/register with organization isolation.
- **RBAC:** Admin and Member roles.
- **Project Tracking:** Create and manage projects with deadlines.
- **Task Management:** Assign tasks, set priorities, and update status.
- **AI Assistance:** Simulated AI for productivity and workload tips.
- **Notifications:** Real-time feedback for task assignments and completions.

## Running Locally

1. **Prerequisites:**
   - Node.js installed
   - MongoDB running locally (default: `mongodb://localhost:27000/collabai`)

2. **Setup:**
   ```bash
   npm install        # In root
   cd server && npm install
   cd ../client && npm install
   ```

3. **Environment Variables:**
   - Server `.env` is pre-configured with default values.

4. **Start Application:**
   ```bash
   npm run dev        # Starts both server and client
   ```

## Default Credentials (Once registered)
- Register as an **Admin** to create organizations and projects.
- Register as a **Member** to view and finish tasks.
