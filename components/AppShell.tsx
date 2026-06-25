"use client";

import { useCallback, useState } from "react";
import type { ParticipantRole } from "@/lib/roles";
import { JoinForm } from "./JoinForm";
import { RoomView } from "./RoomView";

interface Session {
  token: string;
  roomName: string;
  participantName: string;
  role: ParticipantRole;
}

export function AppShell() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleJoin = useCallback(
    async (
      roomName: string,
      participantName: string,
      role: ParticipantRole,
    ) => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch("/api/token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomName, participantName, role }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error ?? "Failed to get token");
        }

        const { token } = await res.json();
        setSession({ token, roomName, participantName, role });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to join room");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const handleLeave = useCallback(() => {
    setSession(null);
  }, []);

  if (session) {
    return (
      <RoomView
        token={session.token}
        roomName={session.roomName}
        participantName={session.participantName}
        role={session.role}
        onLeave={handleLeave}
      />
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center p-6">
      <JoinForm onJoin={handleJoin} />
      {loading && (
        <p className="mt-4 text-sm text-zinc-500">Connecting…</p>
      )}
      {error && (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
