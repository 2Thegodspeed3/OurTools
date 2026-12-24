'use client';
import { SimpleImageConvertTool } from './SimpleImageConvertTool';
export default function JpgToPngTool() {
  return <SimpleImageConvertTool toolId="jpg-to-png" accept={['image/jpeg', '.jpg', '.jpeg']} acceptLabel="JPG / JPEG" outputMime="image/png" outputExt="png" buttonLabelEn="Convert JPG to PNG" buttonLabelKm="បំលែង JPG ទៅ PNG" />;
}
