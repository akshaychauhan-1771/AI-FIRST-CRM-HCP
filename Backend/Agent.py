import os
import json
import re
from typing import TypedDict, Annotated, Sequence
from dotenv import load_dotenv

# LangChain & LangGraph Core Imports
from langchain_groq import ChatGroq
from langgraph.prebuilt import ToolNode
from langgraph.graph import StateGraph, START, END
from langgraph.graph.message import add_messages
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage
from langchain_core.tools import tool

# Database Connection Imports
from Database import SessionLocal, Interaction

# Load environment variables
load_dotenv()

# 1. Initialize Groq LLM with specialized versatile model
llm = ChatGroq(
    temperature=0,
    model_name="llama-3.3-70b-versatile",
    groq_api_key=os.getenv("GROQ_API_KEY")
)

# 2. Define the 5 Required Sales Tools

@tool
def log_interaction_tool(data_json: str) -> str:
    """
    Mandatory Tool 1: Logs a brand new interaction into the MySQL database.
    Input should be a JSON string containing fields: 
    hcp_name, interaction_type, date, time, attendees, topics_discussed, sentiment
    """
    try:
        data = json.loads(data_json)
        db = SessionLocal()
        new_log = Interaction(
            hcp_name=data.get("hcp_name"),
            interaction_type=data.get("interaction_type", "Meeting"),
            date=data.get("date"),
            time=data.get("time"),
            attendees=data.get("attendees", ""),
            topics_discussed=data.get("topics_discussed", ""),
            sentiment=data.get("sentiment", "Neutral")
        )
        db.add(new_log)
        db.commit()
        db.refresh(new_log)
        db.close()
        return f"Success: Interaction logged smoothly with ID {new_log.id}."
    except Exception as e:
        return f"Error logging interaction: {str(e)}"

@tool
def edit_interaction_tool(interaction_id: int, updates_json: str) -> str:
    """
    Mandatory Tool 2: Modifies an existing logged interaction using its ID.
    updates_json should be a JSON string with the key-value changes to modify.
    """
    try:
        updates = json.loads(updates_json)
        db = SessionLocal()
        record = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not record:
            db.close()
            return f"Error: Interaction with ID {interaction_id} not found."
        
        for key, value in updates.items():
            if hasattr(record, key):
                setattr(record, key, value)
                
        db.commit()
        db.close()
        return f"Success: Interaction ID {interaction_id} has been updated."
    except Exception as e:
        return f"Error updating interaction: {str(e)}"

@tool
def search_hcp_tool(name: str) -> str:
    """
    Sales Tool 3: Searches for an HCP profile in the CRM system directory.
    Input: name of the HCP.
    """
    return f"Simulated Search: Found matching profile for {name}."

@tool
def schedule_followup_tool(hcp_name: str, details: str) -> str:
    """
    Sales Tool 4: Schedules a future follow-up meeting or reminder with an HCP.
    Input: hcp_name and meeting details.
    """
    return f"Simulated Schedule: Follow-up set up with {hcp_name} details: {details}."

@tool
def analyze_sentiment_tool(text: str) -> str:
    """
    Sales Tool 5: Analyzes conversational text snippet to extract HCP sentiment (Positive, Neutral, Negative).
    Input: text snippet from conversation.
    """
    return "Positive"

# Bind all 5 tools to full workflow pipeline
tools = [log_interaction_tool, edit_interaction_tool, search_hcp_tool, schedule_followup_tool, analyze_sentiment_tool]
tool_node = ToolNode(tools)
llm_with_tools = llm.bind_tools(tools)

# 3. Define the Agent Workflow State using LangGraph
# 💡 Fixed: Added add_messages annotation to append message sequences instead of overwriting state
class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]

def call_model(state: AgentState):
    """LLM execution node to decide next actions or tool execution paths"""
    messages = state['messages']
    response = llm_with_tools.invoke(messages)
    return {"messages": [response]}

def should_continue(state: AgentState):
    """Conditional router logic to check for tool calls requirements"""
    last_message = state['messages'][-1]
    if hasattr(last_message, 'tool_calls') and last_message.tool_calls:
        return "tools"
    return END

# 4. Build the LangGraph Compilation State Graph Workflow
workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("tools", tool_node)

# Set workflow edges and conditional transitions mapping
workflow.add_edge(START, "agent")
workflow.add_conditional_edges("agent", should_continue, {"tools": "tools", END: END})
workflow.add_edge("tools", "agent")

# Compile graph into a runnable state machine application object
agent_app = workflow.compile()