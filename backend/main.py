from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import json
import uuid

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
async def root():
    return {"message": "AI Agent Team Backend is running. Please use http://localhost:3000 for the UI."}


class TaskRequest(BaseModel):
    objective: str

# Mock Agent Logic
class Agent:
    def __init__(self, name: str, role: str, color: str):
        self.name = name
        self.role = role
        self.color = color

    async def speak(self, message: str, websocket: WebSocket = None):
        data = {
            "agent": self.name,
            "role": self.role,
            "color": self.color,
            "message": message,
            "timestamp": "now"
        }
        print(f"[{self.name}] {message}")
        if websocket:
            await websocket.send_json(data)
        return data

manager = Agent("Commander", "Manager", "#8B5CF6")
developer = Agent("Architect", "Developer", "#10B981")
tester = Agent("Validator", "Tester", "#F59E0B")

@app.post("/execute")
async def execute_task(request: TaskRequest):
    # This would normally be a long-running process
    # For simplicity, we'll return a start signal
    return {"status": "started", "task_id": str(uuid.uuid4())}

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("✅ WebSocket client connected")
    try:
        while True:
            try:
                data = await websocket.receive_text()
                request = json.loads(data)
                objective = request.get("objective", "No objective provided")

                # Manager takes over
                await manager.speak(f"Received new objective: {objective}", websocket)
                await asyncio.sleep(1)
                await manager.speak("Analyzing requirements and decomposing tasks...", websocket)
                await asyncio.sleep(1.5)
                await manager.speak("Task defined: Implement a solution for the given objective.", websocket)

                # Delegate to Developer
                await manager.speak("Handing over to Architect for implementation.", websocket)
                await asyncio.sleep(1)

                await developer.speak("I'm on it. Generating the implementation...", websocket)
                await asyncio.sleep(2)
                code = "def fib(n):\n    if n <= 1: return n\n    return fib(n-1) + fib(n-2)"
                await developer.speak(f"Implementation complete:\n```python\n{code}\n```", websocket)
                await asyncio.sleep(1)

                # Hand over to Tester
                await developer.speak("Sending to Validator for testing.", websocket)
                await asyncio.sleep(1)

                await tester.speak("Starting test suite generation...", websocket)
                await asyncio.sleep(1.5)
                await tester.speak("Running test cases: fib(0)=0, fib(1)=1, fib(5)=5... All passed!", websocket)
                await asyncio.sleep(1)
                await tester.speak("Code is stable. Reporting back to Commander.", websocket)

                # Final Report
                await asyncio.sleep(1)
                await manager.speak("✅ Objective completed successfully. Project is ready for deployment.", websocket)
                # Stay open - do NOT close. Wait for next mission.

            except Exception as inner_err:
                print(f"⚠️ Mission error (connection likely closed): {inner_err}")
                break  # exit while loop if client disconnected

    finally:
        print("🔌 WebSocket client disconnected")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
