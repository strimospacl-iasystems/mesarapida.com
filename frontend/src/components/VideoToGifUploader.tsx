/**
 * VideoToGifUploader.tsx
 * Upload a video clip, pick start/end with dual-range sliders,
 * send to POST /api/menu/:id/gif and display the resulting GIF.
 */
import { useRef, useState, useEffect } from 'react';
import { Upload, Film, CheckCircle, X, Loader } from 'lucide-react';
import api from '../services/api';

interface Props {
  itemId:    string;
  currentGifUrl?: string | null;
  onSuccess: (gifUrl: string) => void;
}

export default function VideoToGifUploader({ itemId, currentGifUrl, onSuccess }: Props) {
  const fileRef           = useRef<HTMLInputElement>(null);
  const videoRef          = useRef<HTMLVideoElement>(null);

  const [videoFile,    setVideoFile]    = useState<File | null>(null);
  const [videoSrc,     setVideoSrc]     = useState<string>('');
  const [duration,     setDuration]     = useState(0);
  const [startSec,     setStartSec]     = useState(0);
  const [endSec,       setEndSec]       = useState(2);
  const [uploading,    setUploading]    = useState(false);
  const [progress,     setProgress]     = useState(0);
  const [resultGif,    setResultGif]    = useState<string | null>(currentGifUrl ?? null);
  const [error,        setError]        = useState('');

  // Keep result in sync if parent passes new currentGifUrl
  useEffect(() => { setResultGif(currentGifUrl ?? null); }, [currentGifUrl]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    setError('');
    setResultGif(null);
    const url = URL.createObjectURL(file);
    setVideoSrc(url);
  }

  function handleVideoLoaded() {
    const vid = videoRef.current;
    if (!vid) return;
    const dur = vid.duration;
    setDuration(dur);
    setStartSec(0);
    setEndSec(Math.min(2, dur));
  }

  function handleStartChange(v: number) {
    const s = Math.min(v, endSec - 0.1);
    setStartSec(s);
    if (videoRef.current) videoRef.current.currentTime = s;
  }

  function handleEndChange(v: number) {
    const e2 = Math.max(v, startSec + 0.1);
    // enforce max 2s
    const clamped = Math.min(e2, startSec + 2);
    setEndSec(clamped);
  }

  async function upload() {
    if (!videoFile) return;
    setUploading(true);
    setProgress(0);
    setError('');

    const formData = new FormData();
    formData.append('video', videoFile);
    formData.append('start', String(startSec));
    formData.append('end',   String(endSec));

    try {
      const { data } = await api.post<{ gif_url: string }>(`/menu/${itemId}/gif`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 90));
        },
      });
      setProgress(100);
      setResultGif(data.gif_url);
      onSuccess(data.gif_url);
      // Clean up blob URL
      URL.revokeObjectURL(videoSrc);
      setVideoSrc('');
      setVideoFile(null);
    } catch (err: any) {
      setError(err.response?.data?.error ?? 'Error al procesar el video');
    } finally {
      setUploading(false);
    }
  }

  function clearVideo() {
    if (videoSrc) URL.revokeObjectURL(videoSrc);
    setVideoSrc('');
    setVideoFile(null);
    setStartSec(0);
    setEndSec(2);
    setDuration(0);
    if (fileRef.current) fileRef.current.value = '';
  }

  const selDuration = endSec - startSec;

  return (
    <div className="space-y-3">
      {/* Current GIF preview */}
      {resultGif && !videoFile && (
        <div className="flex items-center gap-3 rounded-xl p-3"
             style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
          <div className="w-10 overflow-hidden rounded-lg flex-shrink-0" style={{ aspectRatio: '9/16' }}>
            <img
              src={resultGif}
              alt="GIF actual"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <CheckCircle size={13} className="text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">GIF listo</span>
            </div>
            <p className="text-xs t-muted mt-0.5 font-light truncate">{resultGif}</p>
          </div>
          <button
            type="button"
            onClick={() => { setResultGif(null); if (fileRef.current) fileRef.current.value = ''; }}
            className="t-muted hover:text-red-400 transition-colors flex-shrink-0"
            title="Reemplazar GIF"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* File picker */}
      {!videoFile && (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-sm t-muted transition-colors hover:t-primary"
          style={{ border: '1px dashed var(--border-strong)' }}
        >
          {resultGif ? <Film size={15} /> : <Upload size={15} />}
          {resultGif ? 'Reemplazar GIF' : 'Subir video (MP4, MOV · máx 100 MB)'}
        </button>
      )}

      <input
        ref={fileRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Video preview + trim */}
      {videoFile && videoSrc && (
        <div className="rounded-xl overflow-hidden space-y-3"
             style={{ border: '1px solid var(--border)' }}>
          {/* Video preview */}
          <div className="relative bg-black flex items-center justify-center" style={{ aspectRatio: '9/16', maxHeight: 240 }}>
            <video
              ref={videoRef}
              src={videoSrc}
              className="h-full max-h-[240px] object-contain"
              onLoadedMetadata={handleVideoLoaded}
              muted
              playsInline
            />
            <button
              type="button"
              onClick={clearVideo}
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white/80 flex items-center justify-center hover:text-white"
            >
              <X size={12} />
            </button>
          </div>

          {/* Trim controls */}
          {duration > 0 && (
            <div className="px-4 pb-4 space-y-2.5">
              <p className="text-xs t-muted font-medium">
                Recorte: {startSec.toFixed(1)}s — {endSec.toFixed(1)}s
                <span className="ml-2 text-accent">({selDuration.toFixed(1)}s · máx 2s)</span>
              </p>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] t-muted w-12">Inicio</span>
                  <input
                    type="range"
                    min={0}
                    max={Math.max(0, duration - 0.1)}
                    step={0.1}
                    value={startSec}
                    onChange={e => handleStartChange(parseFloat(e.target.value))}
                    className="flex-1 accent-emerald-500 h-1.5 rounded cursor-pointer"
                  />
                  <span className="text-[10px] t-muted w-8 text-right">{startSec.toFixed(1)}s</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] t-muted w-12">Fin</span>
                  <input
                    type="range"
                    min={Math.min(0.1, duration)}
                    max={duration}
                    step={0.1}
                    value={endSec}
                    onChange={e => handleEndChange(parseFloat(e.target.value))}
                    className="flex-1 accent-emerald-500 h-1.5 rounded cursor-pointer"
                  />
                  <span className="text-[10px] t-muted w-8 text-right">{endSec.toFixed(1)}s</span>
                </div>
              </div>

              {selDuration > 2 && (
                <p className="text-xs text-orange-400">
                  ⚠️ El servidor recortará a máximo 2 segundos
                </p>
              )}

              {error && <p className="text-xs text-red-400">{error}</p>}

              <button
                type="button"
                onClick={upload}
                disabled={uploading}
                className="w-full py-2.5 rounded-xl text-sm font-medium text-white transition-all disabled:opacity-60 flex items-center justify-center gap-2"
                style={{ background: 'linear-gradient(135deg, #059669, #10b981)' }}
              >
                {uploading ? (
                  <>
                    <Loader size={14} className="animate-spin" />
                    {progress < 90 ? `Subiendo ${progress}%` : 'Procesando con ffmpeg...'}
                  </>
                ) : (
                  <>
                    <Film size={14} />
                    Convertir a GIF
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
