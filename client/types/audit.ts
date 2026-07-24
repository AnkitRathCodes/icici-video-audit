export interface MultiplePeopleCheck {
  max_people: number;
  flagged: boolean;
}

export interface FacePresenceCheck {
  passed: boolean;
  frames_with_faces: number;
}

export interface SamePersonCheck {
  passed: boolean;
  identity_switches: number;
}

export interface VisionDetails {
  multiple_people: MultiplePeopleCheck;
  face_presence: FacePresenceCheck;
  same_person: SamePersonCheck;
}

export interface VisionCheck {
  passed: boolean;
  details: VisionDetails;
}

export interface AudioDetails {
  transcript: string;
  pan: string | null;
  pan_found: boolean;
  agent_report: string;
}

export interface AudioCheck {
  passed: boolean;
  details: AudioDetails;
}

export interface AuditChecks {
  vision: VisionCheck;
  audio: AudioCheck;
}

export interface AuditResponse {
  audit_status: "completed" | "failed" | "processing";
  passed: boolean;
  checks: AuditChecks;
}

export interface AuditResult {
  data: AuditResponse;
  isDemo: boolean;
  error?: string;
}
