# LiveKit Realtime Transcription

Next.js app that joins a LiveKit audio room and shares live speech-to-text with all participants using the browser Web Speech API.

## Features

- **LiveKit** — WebRTC room connection with audio
- **Browser Speech API** — Real-time transcription via `SpeechRecognition` (Chrome / Edge)
- **Shared transcripts** — Partial and final transcripts are broadcast to all room participants via LiveKit data channel

## Setup

1. Copy environment variables:

```bash
cp .env.example .env.local
```

2. Fill in your LiveKit credentials in `.env.local`:

```
LIVEKIT_API_KEY=your_key
LIVEKIT_API_SECRET=your_secret
LIVEKIT_URL=wss://your-livekit-server
NEXT_PUBLIC_LIVEKIT_URL=wss://your-livekit-server
```

3. Install and run:

```bash
npm install
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000), join a room, and allow microphone access.

## How it works

Each participant runs browser speech recognition on their microphone. Transcripts are sent to everyone in the room over LiveKit's data channel. All participants see a unified live feed of who said what.

```
User A mic → Web Speech API → LiveKit data channel → User B UI
User B mic → Web Speech API → LiveKit data channel → User A UI
```

## Browser support

Speech recognition works best in **Chrome** and **Edge**. Safari has limited support. Firefox does not support the Web Speech API for recognition.

## Project structure

```
app/api/token/route.ts   # LiveKit access token
hooks/
  useBrowserSpeechRecognition.ts
  useSharedTranscription.ts
components/
  RoomView.tsx
  TranscriptionPanel.tsx
```
