"use client";

import type { TranscriptEntry } from "@/lib/transcript";

interface TranscriptionPanelProps {
  entries: TranscriptEntry[];
  isListening: boolean;
  isSpeaker: boolean;
}

export function TranscriptionPanel({
  entries,
  isListening,
  isSpeaker,
}: TranscriptionPanelProps) {
  return (
    <div className="flex h-full min-h-80 flex-col rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <h2 className="text-sm font-semibold">Live transcription</h2>
        {isListening && (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Listening
          </span>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {entries.length === 0 ? (
          <p className="text-sm text-zinc-400">
            {isSpeaker
              ? "Start speaking — viewers in the room will see your transcript here in realtime."
              : "Waiting for the speaker to start talking. You can read the live transcript here."}
          </p>
        ) : (
          entries.map((entry) => (
            <div key={entry.id} className="text-sm leading-relaxed">
              <span className="font-medium text-blue-600 dark:text-blue-400">
                {entry.sender}:{" "}
              </span>
              <span
                className={
                  entry.isFinal
                    ? "text-zinc-800 dark:text-zinc-200"
                    : "text-zinc-400"
                }
              >
                {entry.text}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
