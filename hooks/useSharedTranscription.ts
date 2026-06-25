"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ConnectionState, RoomEvent, type LocalParticipant } from "livekit-client";
import { useConnectionState, useLocalParticipant, useRoomContext } from "@livekit/components-react";
import { useBrowserSpeechRecognition } from "./useBrowserSpeechRecognition";
import {
  type TranscriptEntry,
  type TranscriptMessage,
  TRANSCRIPT_TOPIC,
  decodeTranscriptMessage,
  encodeTranscriptMessage,
} from "@/lib/transcript";

function upsertEntry(
  entries: TranscriptEntry[],
  message: TranscriptMessage,
): TranscriptEntry[] {
  const next = [...entries];
  const partialIndex = next.findIndex(
    (entry) =>
      entry.senderId === message.senderId &&
      !entry.isFinal &&
      entry.id === message.utteranceId,
  );

  const entry: TranscriptEntry = {
    id: message.utteranceId,
    sender: message.sender,
    senderId: message.senderId,
    text: message.text.trim(),
    isFinal: message.isFinal,
    timestamp: message.timestamp,
  };

  if (!message.isFinal) {
    if (partialIndex >= 0) {
      next[partialIndex] = entry;
    } else {
      next.push(entry);
    }
    return next;
  }

  if (partialIndex >= 0) {
    next[partialIndex] = entry;
    return next;
  }

  const duplicateFinal = next.find(
    (item) =>
      item.senderId === message.senderId &&
      item.isFinal &&
      item.text === entry.text &&
      Math.abs(item.timestamp - entry.timestamp) < 1500,
  );
  if (duplicateFinal) {
    return next;
  }

  next.push(entry);
  return next.slice(-200);
}

export function useSharedTranscription(
  participantName: string,
  isSpeaker: boolean,
) {
  const room = useRoomContext();
  const connectionState = useConnectionState();
  const { localParticipant } = useLocalParticipant();
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const utteranceIdRef = useRef(crypto.randomUUID());
  const publishRef = useRef<
    (text: string, isFinal: boolean, participant: LocalParticipant) => void
  >(() => {});

  const publishTranscript = useCallback(
    (text: string, isFinal: boolean, participant: LocalParticipant) => {
      if (!isSpeaker) return;

      const trimmed = text.trim();
      if (!trimmed) return;

      const message: TranscriptMessage = {
        type: "transcript",
        sender: participantName,
        senderId: participant.identity,
        text: trimmed,
        isFinal,
        timestamp: Date.now(),
        utteranceId: utteranceIdRef.current,
      };

      if (isFinal) {
        utteranceIdRef.current = crypto.randomUUID();
      }

      setEntries((prev) => upsertEntry(prev, message));

      const payload = encodeTranscriptMessage(message);
      void participant.publishData(payload, {
        reliable: true,
        topic: TRANSCRIPT_TOPIC,
      });
    },
    [participantName, isSpeaker],
  );

  publishRef.current = publishTranscript;

  useEffect(() => {
    const onData = (
      payload: Uint8Array,
      participant?: { identity?: string },
      _kind?: unknown,
      topic?: string,
    ) => {
      if (topic && topic !== TRANSCRIPT_TOPIC) return;
      if (participant?.identity === localParticipant.identity) return;

      const message = decodeTranscriptMessage(payload);
      if (!message) return;

      setEntries((prev) => upsertEntry(prev, message));
    };

    room.on(RoomEvent.DataReceived, onData);
    return () => {
      room.off(RoomEvent.DataReceived, onData);
    };
  }, [room, localParticipant.identity]);

  const handleLocalResult = useCallback((text: string, isFinal: boolean) => {
    publishRef.current(text, isFinal, localParticipant);
  }, [localParticipant]);

  const { isSupported } = useBrowserSpeechRecognition({
    enabled:
      isSpeaker && connectionState === ConnectionState.Connected,
    onResult: handleLocalResult,
    onError: (speechError) => {
      if (speechError === "not-allowed") {
        setError("Microphone permission is required for speech recognition.");
      } else if (speechError !== "no-speech") {
        setError(`Speech recognition error: ${speechError}`);
      }
    },
  });

  useEffect(() => {
    if (!isSpeaker) {
      setError(null);
      return;
    }
    if (!isSupported) {
      setError(
        "Browser speech recognition is not supported. Use Chrome or Edge.",
      );
    }
  }, [isSpeaker, isSupported]);

  return {
    entries,
    error,
    isListening:
      isSpeaker &&
      isSupported &&
      connectionState === ConnectionState.Connected &&
      !error,
  };
}
