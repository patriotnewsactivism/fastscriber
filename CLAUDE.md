# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

FastScribe is a video transcription application that extracts audio client-side using FFmpeg.wasm to save bandwidth, then transcribes it using OpenAI Whisper. The app uses React + Vite for the frontend and Express + TypeScript for the backend.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (runs both Vite dev server and Express backend)
npm run dev

# Build for production
npm run build

# Start production server (serves static files from dist/)
npm run start

# Preview production build
npm run preview

# TypeScript type checking (linting)
npm run lint

# Clean build artifacts
npm run clean
```

## Architecture

### Frontend (Client-Side)
- **Framework**: React 19 with Vite build system
- **Styling**: Tailwind CSS v4 with custom class merging utility (`cn()`)
- **Animations**: Motion/React for smooth UI transitions
- **Key Libraries**:
  - `@ffmpeg/ffmpeg`: Client-side audio extraction from video files
  - `lucide-react`: Icon set
  - `clsx` + `tailwind-merge`: Conditional class utilities

### Backend (Server-Side)
- **Framework**: Express.js with TypeScript via tsx
- **File Uploads**: Multer for handling multipart/form-data
- **AI Transcription**: OpenAI Whisper API (or Azure OpenAI)
- **Dev Mode**: Uses Vite's middleware mode for HMR
- **Production Mode**: Serves static files from `dist/`

### Key Workflow

1. User uploads video file → `Dropzone` component
2. Client extracts audio locally using `ffmpeg.ts` → Extracts MP3 from video
3. Client uploads audio blob to `/api/transcribe` endpoint
4. Server processes with OpenAI Whisper → Returns transcribed text
5. Display results with copy-to-clipboard functionality

## Important Implementation Details

### FFmpeg.wasm Configuration
- FFmpeg core loads from unpkg.com CDN
- Requires special COOP/COEP headers for SharedArrayBuffer support
- First-time use downloads ~30MB WebAssembly files
- Progress callbacks use 0-1 range for extraction progress

### Transcription Service (`whisperService.ts`)
- Simulates processing progress (0-99%) during server transcription
- Actual server processing is indeterminate - simulation provides UX feedback
- Upload progress is real, processing progress is simulated until response arrives
- Stops simulation immediately when real response returns

### Environment Variables
Required for local development (create `.env.local`):
- `OPENAI_API_KEY` or `AZURE_OPENAI_API_KEY`: For Whisper transcription
- `AZURE_OPENAI_ENDPOINT`, `AZURE_OPENAI_DEPLOYMENT`, `AZURE_OPENAI_API_VERSION`: Optional, for Azure OpenAI
- `GEMINI_API_KEY`: Currently imported but not actively used
- `APP_URL`: Auto-injected in production for self-referential links

### Server Configuration
- Listens on port 3000 (`0.0.0.0`)
- Serves from `dist/` in production mode
- `/api/health` endpoint for health checks
- `/api/transcribe` endpoint for audio transcription
- Requires `.mp3` file extension for OpenAI format inference (renames multer temp files)

### Type Safety
- TypeScript with strict type checking
- Path alias: `@/*` maps to project root
- JSX configured for React (`react-jsx`)

## File Structure

```
src/
├── App.tsx                  # Main application component with state machine
├── main.tsx                 # React entry point
├── components/
│   └── Dropzone.tsx         # Drag & drop file upload component
├── lib/
│   ├── ffmpeg.ts             # FFmpeg.wasm wrapper for audio extraction
│   └── utils.ts             # cn() utility for class merging
├── services/
│   └── whisperService.ts     # API client for transcription
└── index.css                # Global styles
```

## Common Patterns

### State Machine in App.tsx
The app uses a status state machine: `'idle' | 'initializing' | 'extracting' | 'uploading' | 'transcribing' | 'success' | 'error'`

### Progress Callbacks
- FFmpeg extraction: 0-1 range (multiply by 100 for percentage)
- Transcription: Uses two-phase callback (`'uploading' | 'processing'`, percentage)
- Display: Round to integers for UI

### Error Handling
- Client: Try/catch in async handlers, set error state, display error UI
- Server: Try/catch in Express route, return 500 with error message
- User feedback: Clear error messages with "Try Again" button
