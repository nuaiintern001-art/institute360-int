
import re
import uuid
from pathlib import Path

from pypdf import PdfReader
from sentence_transformers import SentenceTransformer
from qdrant_client import QdrantClient, models


# =====================================
# CONFIGURATION
# =====================================

DOCUMENT_FOLDER = Path("documents")
COLLECTION_NAME = "document_chunks"

# Connect to permanent Qdrant storage
client = QdrantClient(path="./qdrant_data")

print("Connected to Qdrant successfully!")


# =====================================
# STEP 1: LOAD EMBEDDING MODEL
# =====================================

model = SentenceTransformer("all-MiniLM-L6-v2")

VECTOR_SIZE = 384

print("Embedding model loaded successfully!")


# =====================================
# STEP 2: CREATE COLLECTION
# =====================================

if not client.collection_exists(COLLECTION_NAME):

    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config=models.VectorParams(
            size=VECTOR_SIZE,
            distance=models.Distance.COSINE
        )
    )

    print("Qdrant collection created!")

else:
    print("Qdrant collection already exists!")


# =====================================
# STEP 3: EXTRACT TEXT FROM PDF
# =====================================

def extract_text(pdf_path):

    reader = PdfReader(str(pdf_path))

    pages = []

    for page_number, page in enumerate(reader.pages, start=1):

        text = page.extract_text() or ""

        if text.strip():
            pages.append((page_number, text))

    return pages


# =====================================
# STEP 4: CLEAN AND NORMALIZE TEXT
# =====================================

def clean_text(text):

    # Remove unnecessary whitespace
    text = re.sub(r"\s+", " ", text)

    # Remove unwanted control characters
    text = re.sub(r"[\x00-\x08\x0b-\x1f\x7f]", "", text)

    return text.strip()


# =====================================
# STEP 5: SPLIT TEXT INTO CHUNKS
# =====================================

def split_into_chunks(text, chunk_size=500, overlap=50):

    words = text.split()

    chunks = []

    start = 0

    while start < len(words):

        end = start + chunk_size

        chunk = " ".join(words[start:end])

        if chunk.strip():
            chunks.append(chunk)

        if end >= len(words):
            break

        start += chunk_size - overlap

    return chunks


# =====================================
# STEP 6: REMOVE OLD DOCUMENT DATA
# =====================================

def remove_document(source_name):

    client.delete(
        collection_name=COLLECTION_NAME,
        points_selector=models.FilterSelector(
            filter=models.Filter(
                must=[
                    models.FieldCondition(
                        key="source",
                        match=models.MatchValue(
                            value=source_name
                        )
                    )
                ]
            )
        )
    )

    print("Old document data removed:", source_name)


# =====================================
# STEP 7: PROCESS AND STORE PDF
# =====================================

def process_document(pdf_path):

    source_name = pdf_path.name

    print("\nProcessing:", source_name)

    # Remove previous version before re-indexing
    remove_document(source_name)

    # Extract PDF text
    pages = extract_text(pdf_path)

    all_chunks = []
    metadata = []

    # Clean and split each page
    for page_number, page_text in pages:

        cleaned_text = clean_text(page_text)

        chunks = split_into_chunks(cleaned_text)

        for chunk_index, chunk in enumerate(chunks):

            all_chunks.append(chunk)

            metadata.append({
                "text": chunk,
                "source": source_name,
                "page": page_number,
                "chunk_index": chunk_index
            })

    if not all_chunks:

        print("No readable text found in PDF!")
        return

    print("Total chunks:", len(all_chunks))

    # Generate embeddings
    print("\nGenerating embeddings...")

    embeddings = model.encode(
        all_chunks,
        convert_to_numpy=True,
        show_progress_bar=True
    )

    # Prepare Qdrant points
    points = []

    for i, embedding in enumerate(embeddings):

        # Stable ID for the same source/page/chunk
        point_id = str(uuid.uuid5(
            uuid.NAMESPACE_URL,
            f"{source_name}:{metadata[i]['page']}:{metadata[i]['chunk_index']}"
        ))

        points.append(
            models.PointStruct(
                id=point_id,
                vector=embedding.tolist(),
                payload=metadata[i]
            )
        )

    # Store vectors, text and metadata
    client.upsert(
        collection_name=COLLECTION_NAME,
        points=points
    )

    print("Document successfully stored in Qdrant!")


# =====================================
# STEP 8: SIMILARITY SEARCH
# =====================================

def search_documents(query):

    print("\nSearching for:", query)

    query_vector = model.encode(query)

    results = client.query_points(
        collection_name=COLLECTION_NAME,
        query=query_vector.tolist(),
        limit=3,
        with_payload=True
    ).points

    print("\nSearch Results:")

    for point in results:

        print("\nMatched Text:", point.payload["text"])
        print("Source:", point.payload["source"])
        print("Page:", point.payload["page"])
        print("Similarity Score:", point.score)


# =====================================
# STEP 9: DISPLAY STORED DATA
# =====================================

def display_stored_data():

    result = client.count(
        collection_name=COLLECTION_NAME,
        exact=True
    )

    print("\nTOTAL VECTORS STORED:", result.count)

    records, next_offset = client.scroll(
        collection_name=COLLECTION_NAME,
        limit=5,
        with_payload=True,
        with_vectors=False
    )

    print("\nStored Document Information:")

    for point in records:

        print("\nText:", point.payload["text"])
        print("Source:", point.payload["source"])
        print("Page:", point.payload["page"])
        print("Chunk:", point.payload["chunk_index"])


# =====================================
# STEP 10: PROCESS ALL PDF DOCUMENTS
# =====================================

if __name__ == "__main__":

    pdf_files = list(DOCUMENT_FOLDER.glob("*.pdf"))

    if not pdf_files:

        print("No PDF documents found!")
        print("Place a PDF inside the documents folder.")

    else:

        # Remove indexed documents that are no longer
        # present in the documents folder
        existing, offset = client.scroll(
            collection_name=COLLECTION_NAME,
            limit=1000,
            with_payload=["source"],
            with_vectors=False
        )

        existing_sources = {
            point.payload["source"]
            for point in existing
        }

        current_sources = {
            pdf_file.name
            for pdf_file in pdf_files
        }

        for old_source in existing_sources - current_sources:
            remove_document(old_source)

        # Process and index current PDFs
        for pdf_file in pdf_files:
            process_document(pdf_file)

        # Display stored information
        display_stored_data()

        # Test semantic search
        search_documents("What is Python and how is it used?")

    print("\nPROJECT COMPLETED SUCCESSFULLY!")

    client.close()
