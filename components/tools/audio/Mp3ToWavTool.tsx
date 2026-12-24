'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function Mp3ToWavTool() {
  return <AudioConvertTool toolId="mp3-to-wav" mode="mp3-to-wav" accept={['audio/mpeg', '.mp3', 'audio/*']} acceptLabel="MP3" buttonLabelEn="Convert to WAV" buttonLabelKm="បំលែងទៅ WAV" />;
}
