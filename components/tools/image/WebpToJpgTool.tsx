'use client';
import { SimpleImageConvertTool } from './SimpleImageConvertTool';
export default function WebpToJpgTool() {
  return <SimpleImageConvertTool toolId="webp-to-jpg" accept={['image/webp', '.webp']} acceptLabel="WebP" outputMime="image/jpeg" outputExt="jpg" buttonLabelEn="Convert WebP to JPG" buttonLabelKm="បំលែង WebP ទៅ JPG" />;
}
