export const TRANSCRIPT_TOPIC = "transcription";

export interface TranscriptMessage {
  type: "transcript";
  sender: string;
  senderId: string;
  text: string;
  isFinal: boolean;
  timestamp: number;
  utteranceId: string;
}

export interface TranscriptEntry {
  id: string;
  sender: string;
  senderId: string;
  text: string;
  isFinal: boolean;
  timestamp: number;
}

export function encodeTranscriptMessage(message: TranscriptMessage): Uint8Array {
  return new TextEncoder().encode(JSON.stringify(message));
}

export function decodeTranscriptMessage(
  payload: Uint8Array,
): TranscriptMessage | null {
  try {
    const data = JSON.parse(
      new TextDecoder().decode(payload),
    ) as TranscriptMessage;
    if (data.type !== "transcript" || !data.text?.trim()) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}
