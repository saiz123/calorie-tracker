import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { ScanLine, Camera, RefreshCcw } from 'lucide-react';

export function BarcodeScannerCard({ onLookup }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const readerRef = useRef(null);
  const [status, setStatus] = useState('Camera idle');
  const [manualBarcode, setManualBarcode] = useState('');
  const [devices, setDevices] = useState([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isProcessingResult, setIsProcessingResult] = useState(false);

  useEffect(() => {
    readerRef.current = new BrowserMultiFormatReader();
    loadDevices();

    return () => {
      controlsRef.current?.stop();
      readerRef.current?.reset?.();
    };
  }, []);

  async function loadDevices() {
    try {
      const available = await BrowserMultiFormatReader.listVideoInputDevices();
      setDevices(available);

      const backCamera = available.find((device) => /back|rear|environment/i.test(device.label));
      setSelectedDeviceId(backCamera?.deviceId || available[0]?.deviceId || '');

      if (available.length === 0) {
        setStatus('No camera detected. Use manual barcode entry.');
      }
    } catch {
      setStatus('Could not list cameras. Camera permissions may be blocked.');
    }
  }

  async function startScanner() {
    if (!videoRef.current) return;

    try {
      controlsRef.current?.stop();
      setIsScanning(true);
      setStatus('Requesting camera access...');

      const deviceId = selectedDeviceId || undefined;
      controlsRef.current = await readerRef.current.decodeFromVideoDevice(deviceId, videoRef.current, async (result, error, controls) => {
        if (result) {
          if (isProcessingResult) {
            return;
          }

          setIsProcessingResult(true);
          const code = result.getText();
          setStatus(`Found ${code}`);
          controlsRef.current?.stop();
          controls.stop();
          setIsScanning(false);

          try {
            await onLookup(code);
          } finally {
            setIsProcessingResult(false);
          }
          return;
        }

        if (error?.name && error.name !== 'NotFoundException') {
          setStatus(`Scanner error: ${error.message || 'camera read failed'}`);
        } else {
          setStatus('Point the camera at a barcode and hold steady.');
        }
      });
    } catch (error) {
      setIsScanning(false);
      setIsProcessingResult(false);
      setStatus(`Camera access failed: ${error?.message || 'unknown error'}. Try HTTPS, camera permission, or manual entry.`);
    }
  }

  function stopScanner() {
    controlsRef.current?.stop();
    setIsScanning(false);
    setIsProcessingResult(false);
    setStatus('Camera stopped');
  }

  async function submitManual(event) {
    event.preventDefault();
    if (!manualBarcode) return;
    await onLookup(manualBarcode.trim());
    setManualBarcode('');
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-3xl border border-dashed border-line bg-ink/50">
        <video ref={videoRef} className="aspect-[4/3] min-h-0 w-full bg-ink object-cover sm:min-h-48" muted playsInline autoPlay />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-3">
        <button type="button" onClick={startScanner} className="col-span-2 rounded-2xl bg-frost2 px-4 py-3 font-semibold text-nord6 sm:flex-1">
          <span className="inline-flex items-center gap-2"><ScanLine className="h-4 w-4" /> {isScanning ? 'Restart scan' : 'Start scan'}</span>
        </button>
        <button type="button" onClick={stopScanner} className="rounded-2xl border border-line px-4 py-3 text-nord6">
          Stop
        </button>
        <button type="button" onClick={loadDevices} className="rounded-2xl border border-line px-4 py-3 text-nord6">
          <span className="inline-flex items-center gap-2"><RefreshCcw className="h-4 w-4" /> Refresh</span>
        </button>
      </div>

      <div className="rounded-2xl border border-line bg-ink/60 p-3">
        <label className="mb-2 flex items-center gap-2 text-sm text-nord4">
          <Camera className="h-4 w-4" /> Camera source
        </label>
        <select
          className="w-full min-w-0 rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6"
          value={selectedDeviceId}
          onChange={(e) => setSelectedDeviceId(e.target.value)}
        >
          {devices.length === 0 ? <option value="">No camera available</option> : null}
          {devices.map((device, index) => (
            <option key={device.deviceId} value={device.deviceId}>
              {device.label || `Camera ${index + 1}`}
            </option>
          ))}
        </select>
      </div>

      <p className="text-sm text-nord4/65">{status}</p>
      <form className="flex gap-2" onSubmit={submitManual}>
        <input className="min-w-0 flex-1 rounded-2xl border border-line bg-ink/70 px-4 py-3 text-base text-nord6 placeholder:text-nord4/50" inputMode="numeric" placeholder="Enter barcode manually" value={manualBarcode} onChange={(e) => setManualBarcode(e.target.value)} />
        <button className="shrink-0 rounded-2xl bg-panel-3 px-4 py-3 text-nord6">Find</button>
      </form>
    </div>
  );
}
