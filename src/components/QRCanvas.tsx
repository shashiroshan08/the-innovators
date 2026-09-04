import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QRCanvasProps {
  value: string;
  className?: string;
}

export function QRCanvas({ value, className = '' }: QRCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;
    QRCode.toCanvas(canvas, value, {
      width: 240,
      margin: 1,
      color: { dark: '#1e3a8a', light: '#ffffff' },
      errorCorrectionLevel: 'M',
    }).catch(() => {});
  }, [value]);

  return (
    <canvas
      ref={canvasRef}
      className={`rounded-lg border-2 border-[#1e3a8a] ${className}`}
    />
  );
}
