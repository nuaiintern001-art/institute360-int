
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient, models

# Load embedding model
print("Loading embedding model...")

model = SentenceTransformer("all-MiniLM-L6-v2")

# Connect to persistent Qdrant storage
client = QdrantClient(path="./qdrant_data")

COLLECTION_NAME = "embedding_test"

# Create collection if it does not exist
if not client.collection_exists(COLLECTION_NAME):
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(
            size=384,
            distance=models.Distance.COSINE
        )
    )

print("Qdrant connected successfully!")

# Sample text
texts = [
    "I love learning Python programming.",
    "Python is a popular programming language.",
    "Machine learning uses artificial intelligence."
]

# Generate embeddings
vectors = model.encode(texts)

# Store embeddings in Qdrant
points = []

for i, text in enumerate(texts):
    points.append(
        models.PointStruct(
            id=i + 1,
            vector=vectors[i].tolist(),
            payload={"text": text}
        )
    )

client.upsert(
    collection_name=COLLECTION_NAME,
    points=points
)

print("Embeddings stored successfully in Qdrant!")

# Search for similar text
query = "I enjoy Python coding"

query_vector = model.encode(query).tolist()

results = client.query_points(
    collection_name=COLLECTION_NAME,
    query=query_vector,
    limit=3
).points

print("\nEmbedding Dimensions:", len(query_vector))

print("\nSimilarity Search Results:")

for result in results:
    print("Matched Text:", result.payload["text"])
    print("Similarity Score:", result.score)
    print()

print("PROJECT COMPLETED SUCCESSFULLY!")

# Close Qdrant connection
client.close()
