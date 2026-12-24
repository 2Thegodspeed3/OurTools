'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function AudioTrimmerTool() {
  return <AudioConvertTool toolId="audio-trimmer" mode="trim" accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg']} acceptLabel="MP3, WAV, M4A, FLAC, OGG" buttonLabelEn="Trim Audio" buttonLabelKm="កាត់សំឡេង" />;
}
