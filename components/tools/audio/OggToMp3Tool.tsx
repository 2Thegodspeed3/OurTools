'use client';
import { AudioConvertTool } from './AudioConvertTool';
export default function OggToMp3Tool() {
  return <AudioConvertTool toolId="ogg-to-mp3" mode="ogg-to-mp3" accept={['audio/ogg', 'audio/opus', '.ogg', '.opus', 'audio/*']} acceptLabel="OGG / Opus" buttonLabelEn="Convert to MP3" buttonLabelKm="បំលែងទៅ MP3" />;
}
