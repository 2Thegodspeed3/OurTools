'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function AudioVolumeBoosterTool() {
  return <AudioConvertTool toolId="audio-volume-booster" mode="volume" accept={['audio/*', '.mp3', '.wav', '.m4a', '.flac', '.ogg']} acceptLabel="MP3, WAV, M4A, FLAC, OGG" buttonLabelEn="Adjust Volume" buttonLabelKm="កែសម្រួលកម្រិតសំឡេង" />;
}
