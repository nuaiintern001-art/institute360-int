
from app.services.retrieval_service import retrieve_information

queries = [
    "Departments available at Rajalakshmi Institute of Technology",
    "List of academic departments at RIT Chennai",
    "What engineering branches and courses are offered at RIT?",
    "Computer Science Engineering department at Rajalakshmi Institute of Technology"
]

for query in queries:

    print("\n" + "=" * 70)
    print("SEARCH QUERY:", query)
    print("=" * 70)

    results = retrieve_information(query, limit=8)

    if not results:
        print("NO RESULTS FOUND")
        continue

    for index, item in enumerate(results, start=1):

        print(f"\nRESULT {index}")
        print("Score:", item.get("score"))
        print("Source:", item.get("source"))
        print("Text:", item.get("text", "")[:1000])
