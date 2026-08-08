import requests
import json
import time

URL = "http://localhost:8000/api/interview"
CANDIDATES_URL = "http://localhost:8000/api/candidates"

print("1. Fetching candidates...")
res = requests.get(CANDIDATES_URL)
candidates = res.json()["candidates"]
c = candidates[0]
print(f"Selected candidate: {c['member']['name']}")

print("\n2. Starting interview session...")
session_id = f"test-session-{int(time.time())}"
payload = {
    "sessionId": session_id,
    "candidate": c
}
res = requests.post(URL, json=payload)
data = res.json()
print("Response:")
print(json.dumps(data, indent=2))

print("\n3. Sending a candidate answer...")
payload = {
    "sessionId": session_id,
    "message": "I used pinecone for vector storage and chunked the documents by paragraph."
}
res = requests.post(URL, json=payload)
data = res.json()
print("Response:")
print(json.dumps(data, indent=2))
