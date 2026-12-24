'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function FlacToMp3Tool() {
  return <AudioConvertTool toolId="flac-to-mp3" mode="flac-to-mp3" accept={['audio/flac', '.flac', 'audio/*']} acceptLabel="FLAC" buttonLabelEn="Convert to MP3" buttonLabelKm="បំលែងទៅ MP3" />;
}
