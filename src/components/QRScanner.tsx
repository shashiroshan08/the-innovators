import { useEffect, useRef, useState, useCallback } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { ScanLine, Camera, CameraOff, RefreshCw, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';

interface QRScannerProps {
  onScan: (decoded: string) => void;
  isActive: boolean;
}

type ScanStatus = 'idle' | 'requesting' | 'scanning' | 'success' | 'error';

export function QRScanner({ onScan, isActive }: QRScannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const onScanRef = useRef(onScan);
  onScanRef.current = onScan;
  const hasScannedRef = useRef(false);

  const [status, setStatus] = useState<ScanStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (scanner) {
      try {
        if (scanner.isScanning) await scanner.stop();
        scanner.clear();
      } catch {
        // ignore
      }
      scannerRef.current = null;
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (!containerRef.current) return;
    setStatus('requesting');
    setErrorMsg('');
    hasScannedRef.current = false;

    try {
      const scanner = new Html5Qrcode('qr-reader-container');
      scannerRef.current = scanner;

      const config = {
        fps: 10,
        qrbox: { width: 200, height: 200 },
        aspectRatio: 1.0,
        disableFlip: false,
      };

      await scanner.start(
        { facingMode: 'environment' },
        config,
        (decodedText: string) => {
          if (hasScannedRef.current) return;
          hasScannedRef.current = true;
          setStatus('success');
          onScanRef.current(decodedText);
          stopScanner();
        },
        () => {
          // per-frame failure — ignore, keep scanning
        }
      );

      setStatus('scanning');
    } catch (err) {
      const e = err as Error;
      if (e.message?.includes('Permission') || e.message?.includes('NotAllowed')) {
        setErrorMsg('Camera permission denied. Please allow camera access in your browser settings and try again.');
      } else if (e.message?.includes('NotFound') || e.message?.includes('No camera')) {
        setErrorMsg('No camera found on this device. A camera is required for QR scanning.');
      } else if (e.message?.includes('NotReadable') || e.message?.includes('in use')) {
        setErrorMsg('Camera is already in use by another application. Close it and try again.');
      } else {
        setErrorMsg(`Unable to access camera: ${e.message || 'Unknown error'}`);
      }
      setStatus('error');
    }
  }, [stopScanner]);

  useEffect(() => {
    if (isActive && status === 'idle') {
      startScanner();
    }
    if (!isActive) {
      stopScanner();
      setStatus('idle');
      setErrorMsg('');
    }
    return () => {
      stopScanner();
    };
  }, [isActive, startScanner, stopScanner]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-lg border-2 border-slate-300 bg-slate-900">
        <div
          ref={containerRef}
          id="qr-reader-container"
          className="absolute inset-0 h-full w-full"
          style={{ display: status === 'scanning' || status === 'requesting' ? 'block' : 'none' }}
        />

        {status === 'requesting' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-white">
            <Loader2 className="h-8 w-8 animate-spin text-blue-300" />
            <p className="text-xs font-medium text-blue-200">Requesting camera...</p>
          </div>
        )}

        {status === 'idle' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400">
            <Camera className="h-10 w-10" />
            <p className="text-xs font-medium">Camera ready</p>
          </div>
        )}

        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
            <CameraOff className="h-8 w-8 text-rose-400" />
            <p className="text-xs font-medium text-rose-300">{errorMsg}</p>
            <button
              onClick={() => { setStatus('idle'); startScanner(); }}
              className="mt-1 flex items-center gap-1.5 rounded-md border border-rose-400/50 bg-rose-500/20 px-3 py-1.5 text-[11px] font-semibold text-rose-200 transition-colors hover:bg-rose-500/30"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        {status === 'success' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-emerald-950/80">
            <CheckCircle2 className="h-12 w-12 text-emerald-400" />
            <p className="text-sm font-semibold text-emerald-300">QR Detected</p>
          </div>
        )}

        {status === 'scanning' && (
          <>
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute left-6 top-6 h-8 w-8 rounded-tl-lg border-l-4 border-t-4 border-[#1e3a8a]" />
              <div className="absolute right-6 top-6 h-8 w-8 rounded-tr-lg border-r-4 border-t-4 border-[#1e3a8a]" />
              <div className="absolute bottom-6 left-6 h-8 w-8 rounded-bl-lg border-b-4 border-l-4 border-[#1e3a8a]" />
              <div className="absolute bottom-6 right-6 h-8 w-8 rounded-br-lg border-b-4 border-r-4 border-[#1e3a8a]" />
              <div className="absolute left-6 right-6 top-1/2 h-0.5 animate-pulse bg-[#1e3a8a] shadow-[0_0_8px_#1e3a8a]" />
            </div>
            <div className="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-[10px] font-medium text-white">
              <ScanLine className="h-3 w-3" />
              Scanning...
            </div>
          </>
        )}
      </div>

      {status === 'scanning' && (
        <p className="text-center text-xs text-slate-500">Point camera at the projector QR code</p>
      )}
      {status === 'success' && (
        <div className="flex items-center gap-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
          <CheckCircle2 className="h-4 w-4" />
          Attendance Marked Successfully
        </div>
      )}
      {status === 'error' && (
        <div className="flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="max-w-xs">{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
