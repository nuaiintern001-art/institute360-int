
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from uuid import uuid4
import json
import logging

logger = logging.getLogger(__name__)
from app.models.chat import ChatRequest
from app.services.ai_service import generate_response_stream


router = APIRouter(
    prefix="/api/chat",
    tags=["Chat"]
)


@router.post("")
async def send_message(request: ChatRequest):

    conversation_id = (
        request.conversation_id or str(uuid4())
    )

    history = [
        message.model_dump()
        for message in request.conversation_history
    ]

    async def response_generator():

        # Send conversation ID first
        yield json.dumps({
            "type": "start",
            "conversation_id": conversation_id
        }) + "\n"

        try:

            async for item in generate_response_stream(
                request.message,
                history
            ):

                yield json.dumps(item) + "\n"

        except Exception as error:

            logger.exception("Chat stream failed")
            yield json.dumps({
                "type": "error",
                "content": "Something went wrong. Please try again."
            }) + "\n"

    return StreamingResponse(
        response_generator(),
        media_type="application/x-ndjson",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no"
        }
    )
