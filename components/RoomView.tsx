"use client";

import {
  LiveKitRoom,
  useConnectionState,
} from "@livekit/components-react";
import { ConnectionState } from "livekit-client";
import type { ParticipantRole } from "@/lib/roles";
import { TranscriptionPanel } from "./TranscriptionPanel";
import { useSharedTranscription } from "@/hooks/useSharedTranscription";

interface RoomViewProps {
  token: string;
  roomName: string;
  participantName: string;
  role: ParticipantRole;
  onLeave: () => void;
}

export function RoomView({
  token,
  roomName,
  participantName,
  role,
  onLeave,
}: RoomViewProps) {
  const serverUrl = process.env.NEXT_PUBLIC_LIVEKIT_URL!;
  const isSpeaker = role === "speaker";

  return (
    <LiveKitRoom
      token={token}
      serverUrl={serverUrl}
      connect
      audio={isSpeaker}
      video={false}
      onDisconnected={onLeave}
      className="flex h-full w-full flex-col"
    >
      <RoomContent
        roomName={roomName}
        participantName={participantName}
        role={role}
        onLeave={onLeave}
      />
    </LiveKitRoom>
  );
}

function RoomContent({
  roomName,
  participantName,
  role,
  onLeave,
}: {
  roomName: string;
  participantName: string;
  role: ParticipantRole;
  onLeave: () => void;
}) {
  const connectionState = useConnectionState();
  const isSpeaker = role === "speaker";
  const { entries, error, isListening } = useSharedTranscription(
    participantName,
    isSpeaker,
  );

  const statusLabel =
    connectionState === ConnectionState.Connected
      ? "Connected"
      : connectionState === ConnectionState.Connecting
        ? "Connecting…"
        : "Disconnected";

  const roleLabel = isSpeaker ? "Speaker" : "Viewer";

  return (
    <div className="flex h-full flex-1 flex-col gap-4 p-4 md:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold">{roomName}</h1>
          <p className="text-sm text-zinc-500">
            {participantName} · {roleLabel} · {statusLabel}
          </p>
        </div>
        <button
          onClick={onLeave}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          Leave room
        </button>
      </header>

      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {error}
        </div>
      )}

      {!isSpeaker && connectionState === ConnectionState.Connected && (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          You are watching as a viewer. Audio is disabled — only the speaker can
          talk and be transcribed.
        </div>
      )}

      <TranscriptionPanel
        entries={entries}
        isListening={isListening}
        isSpeaker={isSpeaker}
      />
    </div>
  );
}
