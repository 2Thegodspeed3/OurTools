'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function M4aToMp3Tool() {
  return <AudioConvertTool toolId="m4a-to-mp3" mode="m4a-to-mp3" accept={['audio/mp4', 'audio/x-m4a', '.m4a', 'audio/*']} acceptLabel="M4A / AAC" buttonLabelEn="Convert to MP3" buttonLabelKm="បំលែងទៅ MP3" />;
}
