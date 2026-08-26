# StudyAI

StudyAI is an AI-powered educational application that allows users to upload study materials and automatically generate summaries, flashcards, and quizzes. It helps users track their learning progress, schedule study sessions, and review their performance through an interactive dashboard.

## Live Demo

**Vercel Demo:** [https://study-ai-two-pi.vercel.app/](https://study-ai-two-pi.vercel.app/)

*(Note: The live demo is active and working. However, some Firebase-dependent functionality may require updated configuration with your own credentials if you choose to deploy or run it yourself.)*

## Overview

StudyAI addresses the challenge of manually parsing through large documents to create study aids. By leveraging AI, the platform processes PDF and DOCX files to automatically extract key concepts, generating interactive tools such as quizzes and flashcards for a streamlined learning experience. 

## Features

- **Document Processing:** Upload and parse PDF and DOCX materials.
- **AI-Generated Content:** Create summaries, quizzes, and flashcards dynamically based on uploaded materials.
- **Progress Tracking:** Interactive charts tracking your learning progress.
- **Dashboard:** A central hub to view recent activity, progress, and study aids.
- **Study Scheduling:** Organize and schedule future study sessions.
- **User Authentication:** Secure login and registration flows.

## Architecture

1. **Frontend:** React-based single-page application built with Vite, interacting with users and rendering visual representations of data (e.g., Chart.js).
2. **Backend API:** Flask server that handles user requests, routing them to the appropriate services.
3. **Document Processing & AI Services:** Backend services that extract text from documents (PyPDF2, python-docx) and interface with the Groq API for AI content generation.
4. **Database:** Firebase Firestore for persistent storage of user data, uploaded content metadata, and progress.

## Tech Stack

**Frontend:**
- React (with Vite)
- React Router (for navigation)
- Axios (for API requests)
- Chart.js & react-chartjs-2 (for progress visualization)
- React Markdown (for rendering AI responses)
- Firebase (Authentication)
- Lucide React / React Icons (for UI icons)

**Backend:**
- Python 3 & Flask
- Flask-CORS
- Groq (LLM integration)
- PyPDF2 & python-docx (Document text extraction)
- Firebase Admin & Google Cloud Firestore (Database)

## Project Structure

- `frontend/`: Contains the React/Vite application, pages, components, and styling.
- `backend/`: Contains the Flask API, route blueprints, document processing logic, and AI service integrations.

## Setup and Installation

### Prerequisites

- Node.js (for frontend)
- Python 3.x (for backend)

### Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   # On Windows:
   venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install the required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Set up the backend environment variables in a `.env` file (see below).
5. Start the Flask development server:
   ```bash
   python app.py
   ```
   *The backend will typically run on `http://127.0.0.1:5000`.*

### Frontend

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install the required dependencies:
   ```bash
   npm install
   ```
3. Set up the frontend environment variables in a `.env` file (see below).
4. Start the Vite development server:
   ```bash
   npm run dev
   ```

## Environment Variables

To run StudyAI locally, you will need to set up the following environment variables. 

**Backend (`backend/.env`):**
```env
GROQ_API_KEY=your_groq_api_key
```

**Frontend (`frontend/.env`):**
```env
VITE_API_URL=http://127.0.0.1:5000/api
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```
*(Do not commit real API keys or Firebase credentials to version control.)*

## Current Status / Limitations

- **Deployment Configuration:** The historical Firebase environment used for the live demo may be expired or require updated credentials. You may need to provide your own Firebase configuration and Groq API key to fully run all functionalities locally.
- **Scalability:** The current setup uses a Flask development server and local file uploads. For production use, a WSGI server (like Gunicorn) and robust cloud storage would be required.
