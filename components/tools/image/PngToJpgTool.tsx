'use client';
import { SimpleImageConvertTool } from './SimpleImageConvertTool';
export default function PngToJpgTool() {
  return <SimpleImageConvertTool toolId="png-to-jpg" accept={['image/png', '.png']} acceptLabel="PNG" outputMime="image/jpeg" outputExt="jpg" buttonLabelEn="Convert PNG to JPG" buttonLabelKm="បំលែង PNG ទៅ JPG" />;
}
