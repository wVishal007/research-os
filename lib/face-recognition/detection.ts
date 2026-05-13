import type { FaceStatus } from "./types";

export interface DetectionResult {
  descriptor: number[] | null;
  status: FaceStatus;
  confidence: number;
}

const MIN_CONFIDENCE = 0.6;

export async function detectSingleFace(
  video: HTMLVideoElement,
): Promise<DetectionResult> {
  try {
    const faceapi = await import("face-api.js");

    const detection = await faceapi
      .detectSingleFace(video, new faceapi.SsdMobilenetv1Options())
      .withFaceLandmarks()
      .withFaceDescriptor();

    if (!detection) {
      return {
        descriptor: null,
        status: "no-face",
        confidence: 0,
      };
    }

    if (detection.detection.score < MIN_CONFIDENCE) {
      return {
        descriptor: null,
        status: "no-face",
        confidence: detection.detection.score,
      };
    }

    return {
      descriptor: Array.from(detection.descriptor),
      status: "success",
      confidence: detection.detection.score,
    };
  } catch (error) {
    console.error("Face detection error:", error);
    return {
      descriptor: null,
      status: "error",
      confidence: 0,
    };
  }
}

export async function detectAllFaces(
  video: HTMLVideoElement,
): Promise<{ count: number; descriptors: number[][] }> {
  try {
    const faceapi = await import("face-api.js");

    const detections = await faceapi
      .detectAllFaces(video, new faceapi.SsdMobilenetv1Options())
      .withFaceLandmarks()
      .withFaceDescriptors();

    return {
      count: detections.length,
      descriptors: detections.map((d) => Array.from(d.descriptor)),
    };
  } catch {
    return { count: 0, descriptors: [] };
  }
}
