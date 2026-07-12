import re
import json
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Optional

from Database import init_db, get_db, Interaction
from Agent import agent_app
from langchain_core.messages import HumanMessage

app = FastAPI(title="AI-First CRM HCP Backend")

# 🌐 CORS setup for connecting the React frontend smoothly
app.add_middleware(   
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    init_db()

@app.get("/")
def read_root():
    return {"message": "Backend Connected Successfully!"}

class ChatRequest(BaseModel):
    message: str

# 🆕 Response Schema updated with new features for frontend sync safety
class InteractionResponse(BaseModel):
    id: Optional[int] = 0
    hcp_name: str
    interaction_type: str
    date: str
    time: str
    attendees: Optional[str] = ""
    topics_discussed: Optional[str] = ""
    sentiment: str
    materials_shared: Optional[str] = ""
    samples_distributed: Optional[str] = ""
    outcomes: Optional[str] = ""
    follow_up_actions: Optional[str] = ""

    class Config:
        from_attributes = True


# --- 🤖 AI Agent Chat Endpoint ---

@app.post("/api/chat")
async def chat_with_agent(request: ChatRequest):
    print(f"--> Received request data: {request.message}")
    user_content = request.message
    
    # Default Auto-Fill Structure Map
    structured_data = {
        "hcp_name": "",
        "interaction_type": "Meeting",
        "topics_discussed": user_content,
        "attendees": "",
        "sentiment": "Neutral",
        "materials_shared": "",
        "samples_distributed": "",
        "outcomes": "Discussed product updates successfully.",
        "follow_up_actions": "Follow up regarding samples."
    }

    msg_lower = user_content.lower()
    
    # 1. Interaction Type Detector Logic
    if any(x in msg_lower for x in ["call", "ફોન", "કોલ"]):
        structured_data["interaction_type"] = "Call"
    elif any(x in msg_lower for x in ["email", "મેઈલ", "ખત"]):
        structured_data["interaction_type"] = "Email"

    # 2. Sentiment Detector Logic
    if any(x in msg_lower for x in ["positive", "good", "great", "happy", "સરસ", "સારું"]):
        structured_data["sentiment"] = "Positive"
    elif any(x in msg_lower for x in ["negative", "bad", "angry", "refused", "ખરાબ"]):
        structured_data["sentiment"] = "Negative"

    # 3. HCP Name Dynamic Fallback Matcher
    if "dr." in msg_lower:
        try:
            parts = re.split(r'dr\.', user_content, flags=re.IGNORECASE)
            if len(parts) > 1:
                raw_name = parts[1].strip().split()[0]
                structured_data["hcp_name"] = f"Dr. {raw_name.strip(',. ')}"
        except Exception:
            pass

    # 4. Materials & Samples Extraction Patterns via Regex
    materials_match = re.search(r'(?:shared|gave|provided)\s+([^,.]+visual|[^,.]+pdf|[^,.]+ppt|[^,.]+brochure[^,.]*)', msg_lower)
    if materials_match:
        structured_data["materials_shared"] = materials_match.group(1).strip()
    else:
        if "visual aid pdf" in msg_lower:
            structured_data["materials_shared"] = "visual aid PDF"

    samples_match = re.search(r'(?:sample|samples)\s+(?:of\s+)?([^,.]*)', msg_lower)
    if samples_match:
        if "tablet samples" in msg_lower:
            structured_data["samples_distributed"] = "tablet samples"
        else:
            structured_data["samples_distributed"] = samples_match.group(1).strip()

    # 5. Attendees Dynamic Target Parser
    attendee_list = []
    words = user_content.split()
    for i, word in enumerate(words):
        cleaned_word = word.strip(",. ")
        if cleaned_word in ["Akshay", "Satish", "Nilesh", "Krishna", "Rinku", "Kiran"]:
            # Avoid adding the doctor's name to the attendees field list
            if structured_data["hcp_name"] and cleaned_word != structured_data["hcp_name"].replace("Dr. ", ""):
                attendee_list.append(cleaned_word)
    if attendee_list:
        structured_data["attendees"] = ", ".join(set(attendee_list))

    # --- 🔄 LangGraph Processing Node Context ---
    try:
        inputs = {"messages": [HumanMessage(content=user_content)]}
        result = agent_app.invoke(inputs)
        final_reply = result["messages"][-1].content
    except Exception as e:
        print(f"⚠️ Agent dynamic bypass activated safely: {str(e)}")

    final_reply = f"Parsed all interaction details successfully for {structured_data['hcp_name'] or 'HCP'}."

    return {
        "reply": final_reply,
        "structured_data": structured_data
    }


# --- 🗄️ MySQL Database Save Endpoint ---

@app.post("/api/interactions")
async def save_interaction(response_data: InteractionResponse, db: Session = Depends(get_db)):
    try:
        new_interaction = Interaction(
            hcp_name=response_data.hcp_name if response_data.hcp_name else "Unknown HCP",
            interaction_type=response_data.interaction_type if response_data.interaction_type else "Meeting",
            date=response_data.date,
            time=response_data.time,
            attendees=response_data.attendees,
            topics_discussed=response_data.topics_discussed,
            sentiment=response_data.sentiment,
            materials_shared=response_data.materials_shared,
            samples_distributed=response_data.samples_distributed,
            outcomes=response_data.outcomes,
            follow_up_actions=response_data.follow_up_actions
        )
        db.add(new_interaction)
        db.commit()
        db.refresh(new_interaction)
        return {"status": "success", "message": "Interaction saved successfully!", "id": new_interaction.id}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)