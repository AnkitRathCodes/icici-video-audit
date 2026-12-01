# ICICI Digital KYC Video Audit (AWS + Local Docker Hybrid)

Automated enterprise KYC video compliance auditing system combining a cloud-hosted **Next.js 16** dashboard on **AWS Amplify** with a **local Docker + Ollama (`llama3.1:8b`)** AI inference engine bridged asynchronously via **S3, SQS, DynamoDB, and AWS Lambda**.

---

## Architecture

```mermaid
flowchart LR
    U[User Browser<br/>AWS Amplify Next.js 16] -->|1. POST /upload-url| L[AWS Lambda<br/>kyc-generate-upload-url]
    L -->|2. PutItem PENDING_UPLOAD| D[(DynamoDB<br/>KYC_Audit_Jobs)]
    L -->|3. Pre-signed PUT URL| U
    U -->|4. Direct PUT video| S3[(S3 Bucket<br/>icici-kyc-audit-ankit-2026)]
    S3 -->|5. ObjectCreated videos/*| SQS[SQS Queue<br/>kyc-audit-queue]
    SQS -->|6. Long-poll| W[Local Courier<br/>worker/sqs_worker.py]
    W -->|7. Update PROCESSING| D
    W -->|8. POST /audit| DK[Docker: kyc-audit<br/>FastAPI :8000]
    DK -->|9. LLM Reasoning| OL[Host Ollama<br/>llama3.1:8b :11434]
    DK -->|10. Audit JSON| W
    W -->|11. PutObject reports/*.json| S3
    W -->|12. Update COMPLETED| D
    U -->|13. Poll GET /status| L
    L -->|14. Pre-signed GET report| U
```

---

## Live Endpoints & AWS Infrastructure (`ap-southeast-2`)

| Component | Resource / URL | Purpose |
| :--- | :--- | :--- |
| **Frontend (Amplify)** | `https://main.d3cdt7vtwluvbd.amplifyapp.com` | Next.js 16 UI (`appRoot: client`) |
| **API (Lambda Function URL)** | `https://fmd7uerrraxovfieqw75vkew4e0ilspk.lambda-url.ap-southeast-2.on.aws` | `POST /upload-url` & `GET /status?job_id=...` |
| **Object Storage (S3)** | `icici-kyc-audit-ankit-2026` | Private bucket (`videos/{job_id}/...` & `reports/{job_id}/audit_result.json`) |
| **Queue (SQS)** | `kyc-audit-queue` (DLQ: `kyc-audit-dlq`) | Buffers S3 upload events (`VisibilityTimeout=1800`, `maxReceiveCount=3`) |
| **State Store (DynamoDB)** | `KYC_Audit_Jobs` | Tracks `job_id`, `status` (`PENDING_UPLOAD` → `PROCESSING` → `COMPLETED`), `report_s3_key` |

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Cloud Serverless:** AWS Amplify, AWS Lambda (Python 3.11), Amazon S3, Amazon SQS, Amazon DynamoDB, IAM (least-privilege `kyc-local-worker`)
- **Local AI Pipeline (Docker `ankitriescode/icici-wipro:v1`):** FastAPI, YOLOv8 ONNX, OpenCV, InsightFace, Faster Whisper, Ollama (`llama3.1:8b`)

---

## Local Setup & Startup

### 1. Start Ollama (`llama3.1:8b`)
Ensure Ollama is running natively on Windows (`localhost:11434`) with the model pulled:
```powershell
ollama pull llama3.1:8b
ollama serve
```

### 2. Start the Local AI Docker Container
```powershell
docker run -d --name kyc-audit -p 8000:8000 ankitriescode/icici-wipro:v1
```
Verify it is healthy:
```powershell
curl http://localhost:8000/health
```

### 3. Start the Local SQS Worker
```powershell
pip install -r worker/requirements.txt
python worker/sqs_worker.py
```

### 4. (Optional) Run Frontend Locally
Create `client/.env.local` (ignored by Git):
```env
NEXT_PUBLIC_KYC_API_URL=https://fmd7uerrraxovfieqw75vkew4e0ilspk.lambda-url.ap-southeast-2.on.aws
```
Then start the dev server:
```powershell
cd client
npm install
npm run dev
```

---

## End-to-End Data Flow & Output Schema

1. **Upload:** Browser requests `POST /upload-url` with `{ "filename": "kyc.mp4" }`, receives a 10-minute S3 pre-signed `PUT` URL, and uploads the video directly to `s3://icici-kyc-audit-ankit-2026/videos/{job_id}/{filename}`.
2. **Queue & Process:** S3 `ObjectCreated:*` triggers `kyc-audit-queue`. `worker/sqs_worker.py` marks DynamoDB `PROCESSING`, downloads the video, `POST`s it to `http://localhost:8000/audit`, uploads the result to `reports/{job_id}/audit_result.json`, and marks DynamoDB `COMPLETED`.
3. **Display:** Frontend polls `GET /status?job_id=...` until `COMPLETED`, fetches the pre-signed `GET` report JSON, and renders the compliance dashboard.

### Expected Audit Output JSON Schema
```json
{
  "audit_status": "completed",
  "passed": false,
  "checks": {
    "vision": {
      "passed": true,
      "details": {
        "multiple_people": { "max_people": 1, "flagged": false },
        "face_presence": { "passed": true, "frames_with_faces": 12 },
        "same_person": { "passed": true, "identity_switches": 0 }
      }
    },
    "audio": {
      "passed": false,
      "details": {
        "transcript": "...",
        "pan": null,
        "pan_found": false,
        "agent_report": "```json\n{\"pan_stated\": true, \"confidence\": 0.9, \"suspicious\": true, \"fraud_risk\": \"medium\"}\n```..."
      }
    }
  }
}
```
