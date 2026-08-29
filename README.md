# QueueLess Campus 🎓

QueueLess Campus is a modern, real-time queue management system designed for educational institutions. It eliminates physical waiting lines at campus facilities like the Canteen, Library, Administration Office, Accounts Section, and Examination Cell by providing a digital token-based approach.

## 🌟 Features

* **Role-Based Access Control:** Distinct dashboards for Students, Staff, and Admins.
* **Real-Time Updates:** Live queue status, token generation, and counter updates powered by Socket.IO.
* **Dynamic ETA Calculation:** Smart estimated wait time predictions based on historical service data.
* **Priority Queueing:** Support for normal, staff, faculty, and emergency priorities.
* **Counter Break Management:** Real-time visibility into active counters and breaks.
* **Analytics & History:** View past tokens, submit feedback, and allow admins to see system-wide analytics.

## 🛠️ Tech Stack

* **Frontend:** React, Vite, Tailwind CSS (v4), Zustand (State Management), React Router, Recharts
* **Backend:** Node.js, Express.js, Socket.IO, JWT (Authentication)
* **Database:** MongoDB (Mongoose)

## 🚀 Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/PavanTeja077/queue_less_campus.git
cd queue_less_campus
```

### 2. Setup the Backend
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory and add the following:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/queueless_campus
JWT_SECRET=your_super_secret_key_123
```
Run the backend development server:
```bash
npm run dev
```

### 3. Setup the Frontend
Open a new terminal and navigate to the frontend directory:
```bash
cd frontend
npm install
```
Run the frontend development server:
```bash
npm run dev
```
Your frontend should now be running on `http://localhost:3000`.

## 📦 Deployment
Please refer to the `deployment_guide.md` (or the guide provided during development) for instructions on deploying the application to Render (Backend), Vercel (Frontend), and MongoDB Atlas (Database).
