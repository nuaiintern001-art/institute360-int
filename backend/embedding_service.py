
from sentence_transformers import SentenceTransformer

# Load the embedding model
model = SentenceTransformer("all-MiniLM-L6-v2")


def generate_embedding(text: str):
    """
    Convert text into a numerical embedding.
    """
    embedding = model.encode(text)

    return embedding.tolist()


if __name__ == "__main__":
    sample_text = "Institute 360 is a college chatbot."

    vector = generate_embedding(sample_text)

    print("Original Text:", sample_text)
    print("Embedding Generated Successfully!")
    print("Vector Dimensions:", len(vector))
    print("First 5 Values:", vector[:5])
