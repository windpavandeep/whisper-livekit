export type ParticipantRole = "speaker" | "viewer";

export interface ParticipantMetadata {
  role: ParticipantRole;
}

export function parseParticipantMetadata(
  metadata: string | undefined,
): ParticipantMetadata | null {
  if (!metadata) return null;
  try {
    const parsed = JSON.parse(metadata) as ParticipantMetadata;
    if (parsed.role === "speaker" || parsed.role === "viewer") {
      return parsed;
    }
  } catch {
    // Ignore invalid metadata.
  }
  return null;
}

export function encodeParticipantMetadata(role: ParticipantRole): string {
  return JSON.stringify({ role } satisfies ParticipantMetadata);
}
