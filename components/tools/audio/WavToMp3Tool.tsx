'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function WavToMp3Tool() {
  return <AudioConvertTool toolId="wav-to-mp3" mode="wav-to-mp3" accept={['audio/wav', 'audio/x-wav', '.wav', 'audio/*']} acceptLabel="WAV" buttonLabelEn="Convert to MP3" buttonLabelKm="បំលែងទៅ MP3" />;
}
