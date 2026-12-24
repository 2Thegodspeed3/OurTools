'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function AudioSpeedChangerTool() {
  return <AudioConvertTool toolId="audio-speed-changer" mode="speed" accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg']} acceptLabel="MP3, WAV, M4A, FLAC, OGG" buttonLabelEn="Change Speed" buttonLabelKm="ប្តូរល្បឿនសំឡេង" />;
}
