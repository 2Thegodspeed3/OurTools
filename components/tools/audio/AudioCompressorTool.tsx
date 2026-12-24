'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function AudioCompressorTool() {
  return <AudioConvertTool toolId="audio-compressor" mode="compress" accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg']} acceptLabel="MP3, WAV, M4A, FLAC, OGG" buttonLabelEn="Compress Audio" buttonLabelKm="បង្រួមសំឡេង" />;
}
