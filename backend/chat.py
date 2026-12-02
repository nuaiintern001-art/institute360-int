
from pydantic import BaseModel
from typing import Optional, List


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    conversation_id: Optional[str] = None
    message: str
    conversation_history: List[ChatMessage] = []


class ChatResponse(BaseModel):
    conversation_id: str
    reply: str
    sources: List[str] = []
