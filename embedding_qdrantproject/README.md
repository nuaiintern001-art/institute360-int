# 📄 Embedding and Qdrant – PDF Processing & Vector Search

<p align="center">
  <b>PDF Text Extraction, Embedding Generation and Vector Storage using Sentence Transformers and Qdrant</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Sentence_Transformers-000000?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Qdrant-DC244C?style=for-the-badge" />
  <img src="https://img.shields.io/badge/PyPDF-4B8BBE?style=for-the-badge" />
</p>

---

## 📌 Project Overview

This project demonstrates a complete workflow for processing PDF documents, extracting text, generating numerical embeddings, and storing vector representations using **Qdrant**.

It uses **Sentence Transformers** to convert extracted text into embeddings and Qdrant to store and retrieve relevant information through semantic similarity search.

## ✨ Key Features

- 📄 Extracts text from PDF documents.
- ⚙️ Processes extracted text for embedding generation.
- 🤖 Generates text embeddings using Sentence Transformers.
- 🗄️ Stores vector embeddings in Qdrant.
- 🔍 Supports semantic similarity search.
- 📚 Retrieves relevant information from stored document vectors.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Project implementation |
| Sentence Transformers | Text embedding generation |
| Qdrant | Vector database and storage |
| PyPDF | PDF text extraction |

## 📂 Project Structure

```text
embedding_qdrant_project/
│
├── embedding_test.py
├── requirements.txt
├── .gitignore
│
└── documents/
    └── sample.pdf
```

## ⚙️ Installation and Setup

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Run the Project

```bash
python embedding_test.py
```

## 🔄 Project Workflow

1. Load the sample PDF document.
2. Extract text using PyPDF.
3. Process the extracted text.
4. Generate embeddings using Sentence Transformers.
5. Store the generated vectors in Qdrant.
6. Perform semantic similarity search.
7. Retrieve relevant information based on the search query.

## 🗄️ Vector Database

**Qdrant** is used to store the generated text embeddings as vectors.

These stored vectors support semantic similarity search, allowing relevant document information to be retrieved based on the meaning of a query.

## 🎯 Project Objective

The objective of this project is to understand the fundamental workflow of PDF text extraction, embedding generation, vector database storage, and semantic retrieval.

It demonstrates the core components used in document-based Retrieval-Augmented Generation (RAG) applications.

---

<p align="center">
  <b>🚀 Exploring Document Processing • Embeddings • Vector Search</b>
</p>
