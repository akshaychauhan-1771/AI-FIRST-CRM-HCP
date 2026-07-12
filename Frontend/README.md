# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

# HCP CRM AI

A full-stack CRM assistant application with a React frontend and a FastAPI backend powered by AI. The app helps capture and manage HCP interaction details through a chat-based workflow.

## Tech Stack

- Frontend: React + Vite + Redux for state management
- Backend: FastAPI + Python
- Database: MySQL
- AI Integration: Groq + LangGraph

## Prerequisites

Before running the project locally, make sure you have the following installed:

- Node.js and npm
- Python 3.9 or above
- MySQL Server
- Git

## Install & Run

### 1. Clone the repository

```bash
git clone <repository-url>
cd HCP-CRM-AI
```

### 2. Set up the database

1. Start your MySQL server.
2. Create a database named `hcp_crm`.
3. Make sure the database connection details in the backend environment file are correct.

The backend already contains a sample environment configuration in the `Backend` folder. Verify that the `DATABASE_URL` points to your local MySQL instance.

### 3. Set up the backend

Open a terminal and run:

```bash
cd Backend
python -m venv venv
```

Activate the virtual environment:

On Windows:

```bash
venv\Scripts\activate
```

On macOS/Linux:

```bash
source venv/bin/activate
```

Install the required Python packages:

```bash
pip install fastapi uvicorn sqlalchemy pymysql python-dotenv langchain-groq langgraph langchain-core pydantic
```

Start the backend server:

```bash
python Main.py
```

The backend will run at:

```text
http://127.0.0.1:8000
```

### 4. Set up the frontend

Open a new terminal and run:

```bash
cd Frontend
npm install
npm run dev
```

The frontend will start at:

```text
http://localhost:5173
```

### 5. Open the application

Open your browser and visit:

```text
http://localhost:5173
```

## Project Structure

```text
Backend/     - FastAPI backend and AI agent logic
Frontend/    - React + Vite frontend
```

## Notes

- Ensure the backend is running before using the frontend.
- If the AI features do not work, verify that your Groq API key is valid and available in the backend environment settings.
