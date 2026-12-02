
import os

# Qdrant configuration
COLLECTION_NAME = "institute_360"
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
VECTOR_SIZE = 384
QDRANT_PATH = "./qdrant_data"

# Ollama configuration
OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_MODEL_NAME = "llama3.2:1b"

# AI configuration
AI_TIMEOUT = 120.0
KEEP_ALIVE = "30m"

