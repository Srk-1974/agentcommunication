# AI Agent Team System - Mission Control

A beautiful, reactive multi-agent system visualization where a **Commander** (Manager), **Architect** (Developer), and **Validator** (Tester) work together to solve complexity.

## 🚀 Getting Started

### 1. Backend (FastAPI)
Navigate to the `backend` folder and install dependencies:
```bash
cd backend
pip install -r requirements.txt
python main.py
```
The backend runs on `http://localhost:8000`.

### 2. Frontend (React + Vite)
Navigate to the `frontend` folder and start the dev server:
```bash
cd frontend
npm install
npm run dev
```
The frontend runs on `http://localhost:3000`.

## 🧠 Architectural Overview
- **Command Dispatcher**: Receives user intent and translates it into an agent workflow.
- **WebSocket Loop**: Real-time communication between the Python backend and React frontend.
- **Agent Roles**:
  - **Commander**: Breaks down high-level objectives into granular tasks.
  - **Architect**: Synthesizes logic and generates implementation artifacts.
  - **Validator**: Ensures quality and runs virtual test suites.

## 🎨 Design Philosophy
- **Glassmorphism**: Transparent, blurred UI elements for a modern "OS" feel.
- **Dynamic State**: Visual indicators (pulses, glows) show which agent is currently active.
- **Reactive Logs**: Live-scrolling logs with syntax highlighting for code outputs.
