import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { NextRequest, NextResponse } from "next/server";
import {
  type ParticipantRole,
  encodeParticipantMetadata,
  parseParticipantMetadata,
} from "@/lib/roles";

function livekitHttpUrl(wssUrl: string): string {
  return wssUrl.replace(/^wss:\/\//, "https://").replace(/^ws:\/\//, "http://");
}

export async function POST(request: NextRequest) {
  const { roomName, participantName, role } = (await request.json()) as {
    roomName?: string;
    participantName?: string;
    role?: ParticipantRole;
  };

  if (!roomName || !participantName) {
    return NextResponse.json(
      { error: "roomName and participantName are required" },
      { status: 400 },
    );
  }

  if (role !== "speaker" && role !== "viewer") {
    return NextResponse.json(
      { error: 'role must be "speaker" or "viewer"' },
      { status: 400 },
    );
  }

  const apiKey = process.env.LIVEKIT_API_KEY;
  const apiSecret = process.env.LIVEKIT_API_SECRET;
  const livekitUrl = process.env.LIVEKIT_URL;

  if (!apiKey || !apiSecret || !livekitUrl) {
    return NextResponse.json(
      { error: "LiveKit credentials are not configured" },
      { status: 500 },
    );
  }

  if (role === "speaker") {
    const roomService = new RoomServiceClient(
      livekitHttpUrl(livekitUrl),
      apiKey,
      apiSecret,
    );

    try {
      const participants = await roomService.listParticipants(roomName);
      const hasSpeaker = participants.some(
        (participant) =>
          parseParticipantMetadata(participant.metadata)?.role === "speaker",
      );

      if (hasSpeaker) {
        return NextResponse.json(
          {
            error:
              "This room already has a speaker. Join as a viewer to watch the transcription.",
          },
          { status: 409 },
        );
      }
    } catch {
      // Room may not exist yet — first speaker creates it on join.
    }
  }

  const token = new AccessToken(apiKey, apiSecret, {
    identity: participantName,
    name: participantName,
    metadata: encodeParticipantMetadata(role),
    ttl: "6h",
  });

  const isSpeaker = role === "speaker";

  token.addGrant({
    room: roomName,
    roomJoin: true,
    canPublish: isSpeaker,
    canSubscribe: false,
    canPublishData: isSpeaker,
  });

  const jwt = await token.toJwt();

  return NextResponse.json({ token: jwt, role });
}
