export interface FaceDescriptor {
  userId: string;
  descriptor: number[];
  registeredAt: string;
}

export interface FaceVerificationResult {
  match: boolean;
  confidence: number;
  processingTimeMs: number;
}

export interface FaceRegistrationResult {
  success: boolean;
  descriptorLength: number;
  error?: string;
}

export type FaceStatus =
  | "idle"
  | "scanning"
  | "processing"
  | "success"
  | "fail"
  | "no-face"
  | "multi-face"
  | "timeout"
  | "error";

export type VerifyMode = "register" | "verify";
