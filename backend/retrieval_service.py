
import asyncio
import logging

from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient

from app.config import (
    COLLECTION_NAME,
    EMBEDDING_MODEL_NAME,
    QDRANT_PATH
)

logger = logging.getLogger(__name__)

# Load embedding model once
logger.info("Loading embedding model...")
model = SentenceTransformer(EMBEDDING_MODEL_NAME)

# Create one shared Qdrant client
client = QdrantClient(path=QDRANT_PATH)


def _retrieve_information(question: str, limit: int = 3):

    # Expand undergraduate programme questions
    question_lower = question.lower()

    programme_keywords = [
        "undergraduate",
        "under graduate",
        "ug programme",
        "ug program",
        "ug course",
        "degree",
        "engineering branch",
        "courses offered",
        "programs offered",
        "programmes offered"
    ]

    if any(keyword in question_lower for keyword in programme_keywords):
        question = (
            "UNDERGRADUATE PROGRAMMES offered by Rajalakshmi "
            "Institute of Technology RIT: "
            "Computer Science and Engineering CSE, "
            "Artificial Intelligence and Machine Learning AI ML, "
            "Artificial Intelligence and Data Science AI DS, "
            "Computer and Communication Engineering CCE, "
            "Electronics and Communication Engineering ECE, "
            "Mechanical Engineering, Biotechnology, "
            "VLSI Design and Technology, "
            "Computer Science and Business Systems CSBS. "
            + question
        )

    # Convert question into embedding
    question_embedding = model.encode(question).tolist()

    # Search Qdrant
    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=question_embedding,
        limit=limit,
        with_payload=True
    )

    # Extract matching text
    retrieved_chunks = []

    for point in results.points:
        if not point.payload:
            continue

        retrieved_chunks.append({
            "text": point.payload["text"],
            "score": point.score,
            "source": point.payload["source"]
        })

    return retrieved_chunks


async def retrieve_information(question: str, limit: int = 3):

    try:
        return await asyncio.to_thread(
            _retrieve_information,
            question,
            limit
        )

    except Exception:
        logger.exception("Qdrant retrieval failed")
        raise
