# 🧠 Embedding Model and Qdrant Vector Search

<p align="center">
  <b>Text Embedding Generation and Semantic Search using Sentence Transformers and Qdrant</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Sentence_Transformers-000000?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Qdrant-DC244C?style=for-the-badge" />
  <img src="https://img.shields.io/badge/PyTorch-EE4C2C?style=for-the-badge&logo=pytorch&logoColor=white" />
</p>

---

## 📌 Project Overview

This project demonstrates how to generate text embeddings using **Sentence Transformers** and store them persistently in **Qdrant** for semantic similarity search.

It uses the `all-MiniLM-L6-v2` pre-trained embedding model to convert text into numerical vectors of **384 dimensions**.

The generated embeddings are stored in a local Qdrant database and used to retrieve relevant text based on semantic similarity.

## ✨ Key Features

- 🤖 Loads a pre-trained Sentence Transformers model.
- 🔢 Converts text into numerical embeddings.
- 📐 Generates 384-dimensional vectors.
- 🗄️ Stores embeddings in persistent Qdrant storage.
- 🔍 Performs semantic similarity search.
- 📄 Retrieves relevant text based on user queries.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Project implementation |
| Sentence Transformers | Text embedding generation |
| all-MiniLM-L6-v2 | Pre-trained embedding model |
| Qdrant | Vector database |
| PyTorch | Deep learning framework |

## 📂 Project Structure

```text
embedding_model_test/
│
├── embedding_test.py
├── requirements.txt
├── .gitignore
└── qdrant_data/          # Created automatically
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/nuaiintern001-art/institute360-int/tree/main/ingestion_workflow
```

### 2. Navigate to the Project Folder

```bash
cd embedding_model_test
```

### 3. Create a Virtual Environment

```bash
python -m venv .venv
```

### 4. Activate the Virtual Environment

**Windows:**

```bash
.venv\Scripts\activate
```

### 5
 Install Dependencies
pip install -r requirements.txt
▶️ Run the Project
Execute the Python script:

python embedding_test.py
📊 Expected Output
Model loaded successfully.

Qdrant connected successfully.

Embeddings stored successfully.

Embedding dimensions: 384.

Semantic similarity search results displayed.

Project completed successfully.

🗄️ Qdrant Vector Storage
This project uses local persistent storage through Qdrant.

Implementation:

client = QdrantClient(path="./qdrant_data")
The qdrant_data folder is automatically created when the program runs.

It stores the generated vectors locally, allowing the project to retain its vector database between program executions.

🔄 Workflow
Load the pre-trained embedding model.

Provide the input text.

Convert the text into 384-dimensional embeddings.

Connect to the local Qdrant database.

Store the generated embeddings.

Perform semantic similarity search.

Retrieve the most relevant text for the query.

🎯 Conclusion
This project demonstrates the fundamental concepts of text embedding generation, vector database storage, and semantic similarity search using Sentence Transformers and Qdrant.

It provides a practical introduction to the embedding and retrieval components used in Retrieval-Augmented Generation (RAG) systems.

<p align="center">
  <b>🚀 Exploring Embeddings • Vector Databases • Semantic Search</b>
</p>
