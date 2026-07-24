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

export async function uploadAndAudit(file: File): Promise<AuditResult> {
  const formData = new FormData();
  formData.append("video", file);

  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/audit`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Server returned status code ${response.status}`);
    }

    const data = (await response.json()) as AuditResponse;
    return {
      data,
      isDemo: false,
    };
  } catch (error) {
    console.warn("Audit API call failed, falling back to mock data:", error);

    // Simulate network delay to make the transition look professional and realistic
    await new Promise((resolve) => setTimeout(resolve, 3500));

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
