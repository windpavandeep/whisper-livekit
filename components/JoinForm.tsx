"use client";

import { useState } from "react";
import type { ParticipantRole } from "@/lib/roles";

interface JoinFormProps {
  onJoin: (
    roomName: string,
    participantName: string,
    role: ParticipantRole,
  ) => void;
}

export function JoinForm({ onJoin }: JoinFormProps) {
  const [roomName, setRoomName] = useState("transcription-room");
  const [participantName, setParticipantName] = useState("");

  const handleSubmit = (role: ParticipantRole) => {
    const name =
      participantName.trim() ||
      `user-${Math.random().toString(36).slice(2, 8)}`;
    onJoin(roomName.trim() || "transcription-room", name, role);
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">
        LiveKit Realtime Transcription
      </h1>
      <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
        Start a meeting as the speaker, or join as a viewer to watch live
        transcription only — viewers cannot hear or speak.
      </p>

      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-4"
      >
        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Room name
          </span>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="transcription-room"
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Your name
          </span>
          <input
            type="text"
            value={participantName}
            onChange={(e) => setParticipantName(e.target.value)}
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-zinc-700 dark:bg-zinc-800"
            placeholder="Optional — auto-generated if empty"
          />
        </label>

        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={() => handleSubmit("speaker")}
            className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            Start meeting
          </button>
          <button
            type="button"
            onClick={() => handleSubmit("viewer")}
            className="flex-1 rounded-lg border border-zinc-300 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          >
            Join as viewer
          </button>
        </div>
      </form>
    </div>
  );
}
