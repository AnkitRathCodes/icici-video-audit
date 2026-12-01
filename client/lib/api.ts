import { AuditResponse, AuditResult } from "@/types/audit";

export const MOCK_AUDIT_RESPONSE: AuditResponse = {
  audit_status: "completed",
  passed: false,
  checks: {
    vision: {
      passed: true,
      details: {
        multiple_people: {
          max_people: 1,
          flagged: false,
        },
        face_presence: {
          passed: true,
          frames_with_faces: 12,
        },
        same_person: {
          passed: true,
          identity_switches: 0,
        },
      },
    },
    audio: {
      passed: false,
      details: {
        transcript:
          "Hello, I am Ankitrat, my PAN card number is XYZ ABC, I am this this that that, I am this is from my CSI PANC, I am a card holder.",
        pan: null,
        pan_found: false,
        agent_report:
          "Based on the transcript, here is the evaluation in JSON format:\n\n```json\n{\n    \"pan_stated\": true,\n    \"confidence\": 0.9,\n    \"suspicious\": true,\n    \"fraud_risk\": \"medium\"\n}\n```\n\nHere's the reasoning behind the evaluation:\n\n1. Was PAN clearly stated? **Yes** (although it was not explicitly read out, it was mentioned as \"PAN card number is XYZ ABC\")\n2. Was the PAN repeated or corrected? **No**\n3. Is the speech natural? **Partially**, there seems to be some hesitation and stuttering in the speech.\n4. Are there suspicious signals? **Yes**, the speaker's mention of being a \"card holder\" might indicate an attempt to provide false or misleading information, and the PAN number was not explicitly read out.",
      },
    },
  },
};

const API_BASE = (
  process.env.NEXT_PUBLIC_KYC_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  ""
).replace(/\/+$/, "");

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 300; // ~15 minutes max

interface UploadUrlResponse {
  job_id: string;
  upload_url: string;
  s3_key: string;
  expires_in: number;
}

interface JobStatusResponse {
  job_id: string;
  status: string;
  report_url?: string;
  error?: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function uploadAndAudit(
  file: File,
  onStatusChange?: (status: string) => void
): Promise<AuditResult> {
  try {
    if (!API_BASE) {
      throw new Error("NEXT_PUBLIC_KYC_API_URL is not configured.");
    }

    onStatusChange?.("Requesting secure upload link...");
    const initResponse = await fetch(`${API_BASE}/upload-url`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ filename: file.name }),
    });

    if (!initResponse.ok) {
      throw new Error(`Failed to create upload URL (${initResponse.status})`);
    }

    const { job_id, upload_url } =
      (await initResponse.json()) as UploadUrlResponse;

    onStatusChange?.("Uploading KYC video to S3...");
    const uploadResponse = await fetch(upload_url, {
      method: "PUT",
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error(`S3 video upload failed (${uploadResponse.status})`);
    }

    onStatusChange?.("Video queued in SQS — awaiting AI worker...");
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
      const statusResponse = await fetch(
        `${API_BASE}/status?job_id=${encodeURIComponent(job_id)}`,
        { cache: "no-store" }
      );

      if (!statusResponse.ok) {
        if (statusResponse.status === 400 || statusResponse.status === 404) {
          throw new Error(`Job status check failed (${statusResponse.status})`);
        }
        await sleep(POLL_INTERVAL_MS);
        continue;
      }

      const statusData = (await statusResponse.json()) as JobStatusResponse;

      if (statusData.status === "PROCESSING") {
        onStatusChange?.("Running local AI audit pipeline (Vision + Speech + LLM)...");
      } else if (statusData.status === "FAILED") {
        throw new Error(statusData.error || "Audit job failed during processing.");
      } else if (statusData.status === "COMPLETED") {
        if (!statusData.report_url) {
          throw new Error("Audit completed but report URL is missing.");
        }

        onStatusChange?.("Downloading verified audit report...");
        const reportResponse = await fetch(statusData.report_url, {
          cache: "no-store",
        });

        if (!reportResponse.ok) {
          throw new Error(`Failed to fetch report JSON (${reportResponse.status})`);
        }

        const data = (await reportResponse.json()) as AuditResponse;
        return {
          data,
          isDemo: false,
        };
      }

      await sleep(POLL_INTERVAL_MS);
    }

    throw new Error("Timed out waiting for AI worker to complete the audit.");
  } catch (error) {
    console.warn("Audit API call failed, falling back to mock data:", error);

    if (!API_BASE) {
      await sleep(3500);
    }

    const errorMessage =
      error instanceof Error
        ? error.message
        : "Failed to reach the server. Showing demo data instead.";

    return {
      data: MOCK_AUDIT_RESPONSE,
      isDemo: true,
      error: errorMessage,
    };
  }
}
