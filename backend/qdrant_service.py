
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams

COLLECTION_NAME = "institute_360"

client = QdrantClient(path="./qdrant_data")

try:
    if not client.collection_exists(COLLECTION_NAME):
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(
                size=384,
                distance=Distance.COSINE
            )
        )

    print("Qdrant connected successfully!")
    print("Collection:", COLLECTION_NAME)

finally:
    client.close()
