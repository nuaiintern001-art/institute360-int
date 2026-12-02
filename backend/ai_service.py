
import httpx
import json
import logging

from app.config import (
    OLLAMA_URL,
    OLLAMA_MODEL_NAME,
    AI_TIMEOUT,
    KEEP_ALIVE
)

from app.services.retrieval_service import retrieve_information


logger = logging.getLogger(__name__)


# =====================================
# CONFIGURATION
# =====================================

SIMILARITY_THRESHOLD = 0.60

COLLEGE_KEYWORDS = [
    "rit",
    "rajalakshmi",
    "institute 360",
    "college",
    "campus",
    "admission",
    "admissions",
    "undergraduate",
    "postgraduate",
    "ug course",
    "pg course",
    "programmes",
    "programs",
    "courses",
    "departments",
    "placements",
    "placement",
    "hostel",
    "tuition fee",
    "fees",
    "scholarship",
    "faculty",
    "principal",
    "contact details",
    "college location",
    "college address",
    "engineering branch"
]


# =====================================
# GENERAL AI PROMPT
# =====================================

GENERAL_SYSTEM_PROMPT = """
You are a helpful general-purpose AI assistant.

Answer questions about programming, science, mathematics,
education, technology, writing and everyday topics.

Use your general knowledge to answer general questions.

Understand follow-up questions using conversation history.

Give clear, accurate and friendly responses.
If you are unsure, be honest.
"""


# =====================================
# COLLEGE RAG PROMPT
# =====================================

COLLEGE_SYSTEM_PROMPT = """
You are Institute 360, a college information assistant
for Rajalakshmi Institute of Technology (RIT).

Answer college-related questions using ONLY the
college information provided in the retrieved context.

Important rules:
1. Do not invent college information.
2. Do not use general knowledge to fill missing college facts.
3. If the requested information is not present in the
   retrieved context, say:
   "I couldn't find this information in the available
   college records. Please contact the college for details."
4. Give clear and concise answers.
"""


# =====================================
# QUESTION CLASSIFICATION
# =====================================

def is_college_question(message: str) -> bool:

    question = message.lower()

    return any(
        keyword in question
        for keyword in COLLEGE_KEYWORDS
    )


# =====================================
# CONVERSATION HISTORY
# =====================================

def prepare_history(history):

    messages = []

    for message in history[-6:]:

        role = message.get("role")
        content = message.get("content")

        if role in ["user", "assistant"] and content:

            messages.append({
                "role": role,
                "content": content
            })

    return messages


def prepare_messages(message, history, system_prompt):

    messages = [
        {
            "role": "system",
            "content": system_prompt
        }
    ]

    messages.extend(prepare_history(history))

    messages.append({
        "role": "user",
        "content": message
    })

    return messages


# =====================================
# RETRIEVE COLLEGE INFORMATION
# =====================================

async def get_college_context(message: str):

    retrieved_data = await retrieve_information(message)

    if not retrieved_data:
        return None, []

    relevant_chunks = [
        chunk for chunk in retrieved_data
        if chunk.get("score", 0) >= SIMILARITY_THRESHOLD
    ]

    if not relevant_chunks:
        return None, []

    context = "\n\n".join(
        chunk["text"] for chunk in relevant_chunks
    )

    sources = list(dict.fromkeys(
        chunk["source"]
        for chunk in relevant_chunks
        if chunk.get("source")
    ))

    return context, sources


# =====================================
# GENERATE NON-STREAMING RESPONSE
# =====================================

async def generate_response(message, history=None):

    if history is None:
        history = []

    try:

        if is_college_question(message):

            context, sources = await get_college_context(message)

            if not context:

                return {
                    "reply": (
                        "I couldn't find this information in the "
                        "available college records. Please contact "
                        "the college for details."
                    ),
                    "sources": []
                }

            system_prompt = (
                COLLEGE_SYSTEM_PROMPT
                + "\n\nRETRIEVED COLLEGE CONTEXT:\n"
                + context
            )

        else:

            system_prompt = GENERAL_SYSTEM_PROMPT
            sources = []

        messages = prepare_messages(
            message,
            history,
            system_prompt
        )

        payload = {
            "model": OLLAMA_MODEL_NAME,
            "messages": messages,
            "stream": False,
            "keep_alive": KEEP_ALIVE,
            "options": {
                "temperature": 0.5,
                "num_predict": 1024
            }
        }

        async with httpx.AsyncClient(
            timeout=AI_TIMEOUT
        ) as client:

            response = await client.post(
                OLLAMA_URL,
                json=payload
            )

            response.raise_for_status()

            data = response.json()

            reply = data.get(
                "message", {}
            ).get("content", "")

            return {
                "reply": reply,
                "sources": sources
            }

    except httpx.ConnectError:

        logger.exception("Ollama connection failed")

        return {
            "reply": "Unable to connect to the AI service. Please make sure Ollama is running.",
            "sources": []
        }

    except httpx.TimeoutException:

        logger.exception("AI response timed out")

        return {
            "reply": "The AI response took too long. Please try again.",
            "sources": []
        }

    except Exception:

        logger.exception("AI response generation failed")

        return {
            "reply": "Something went wrong while generating the response. Please try again.",
            "sources": []
        }


# =====================================
# GENERATE STREAMING RESPONSE
# =====================================

async def generate_response_stream(message, history=None):

    if history is None:
        history = []

    try:

        if is_college_question(message):

            context, sources = await get_college_context(message)

            if not context:

                yield {
                    "type": "token",
                    "content": (
                        "I couldn't find this information in the "
                        "available college records. Please contact "
                        "the college for details."
                    )
                }

                yield {
                    "type": "sources",
                    "sources": []
                }

                return

            system_prompt = (
                COLLEGE_SYSTEM_PROMPT
                + "\n\nRETRIEVED COLLEGE CONTEXT:\n"
                + context
            )

        else:

            system_prompt = GENERAL_SYSTEM_PROMPT
            sources = []

        messages = prepare_messages(
            message,
            history,
            system_prompt
        )

        payload = {
            "model": OLLAMA_MODEL_NAME,
            "messages": messages,
            "stream": True,
            "keep_alive": KEEP_ALIVE,
            "options": {
                "temperature": 0.5,
                "num_predict": 1024
            }
        }

        async with httpx.AsyncClient(
            timeout=AI_TIMEOUT
        ) as client:

            async with client.stream(
                "POST",
                OLLAMA_URL,
                json=payload
            ) as response:

                response.raise_for_status()

                async for line in response.aiter_lines():

                    if not line:
                        continue

                    data = json.loads(line)

                    token = data.get(
                        "message", {}
                    ).get("content", "")

                    if token:

                        yield {
                            "type": "token",
                            "content": token
                        }

                yield {
                    "type": "sources",
                    "sources": sources
                }

    except httpx.ConnectError:

        logger.exception("Ollama streaming connection failed")

        yield {
            "type": "error",
            "content": "Unable to connect to the AI service. Please make sure Ollama is running."
        }

    except httpx.TimeoutException:

        logger.exception("AI streaming timed out")

        yield {
            "type": "error",
            "content": "The AI response took too long. Please try again."
        }

    except Exception:

        logger.exception("AI streaming failed")

        yield {
            "type": "error",
            "content": "Something went wrong while generating the response. Please try again."
        }
