'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function AudioFadeTool() {
  return <AudioConvertTool toolId="audio-fade-in-out" mode="fade" accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg']} acceptLabel="MP3, WAV, M4A, FLAC, OGG" buttonLabelEn="Apply Fade" buttonLabelKm="អនុវត្ត Fade" />;
}
