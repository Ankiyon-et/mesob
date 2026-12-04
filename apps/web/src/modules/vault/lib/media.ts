const MAX_DIMENSION = 1_600;

/**
 * Downscales a photo to at most 1600 px on its longest side using a canvas.
 * Re-encoding through the canvas also strips EXIF metadata (incl. location).
 */
export async function downscaleImage(file: File | Blob): Promise<Uint8Array> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas unavailable');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.85),
  );
  if (!blob) throw new Error('Image encoding failed');
  return new Uint8Array(await blob.arrayBuffer());
}

export const MAX_AUDIO_MS = 3 * 60 * 1_000;

/** Records audio with MediaRecorder, capped at 3 minutes. */
export function createAudioRecorder(
  onComplete: (bytes: Uint8Array, mimeType: string) => void,
  onError: () => void,
) {
  let recorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let timeout: number | null = null;
  const chunks: Blob[] = [];

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recorder = new MediaRecorder(stream);
      chunks.length = 0;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.push(event.data);
      };
      recorder.onstop = () => {
        stream?.getTracks().forEach((track) => track.stop());
        stream = null;
        const blob = new Blob(chunks, { type: recorder?.mimeType || 'audio/webm' });
        void blob.arrayBuffer().then((buffer) => onComplete(new Uint8Array(buffer), blob.type));
      };
      recorder.start();
      timeout = window.setTimeout(() => stop(), MAX_AUDIO_MS);
    } catch {
      onError();
    }
  }

  function stop() {
    if (timeout !== null) window.clearTimeout(timeout);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
  }

  function cancel() {
    chunks.length = 0;
    if (timeout !== null) window.clearTimeout(timeout);
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    recorder = null;
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
  }

  return { start, stop, cancel };
}

/** Tracks object URLs so every one of them can be revoked on lock/unmount. */
const activeUrls = new Set<string>();

export function trackBlobUrl(url: string): string {
  activeUrls.add(url);
  return url;
}

export function revokeBlobUrl(url: string) {
  activeUrls.delete(url);
  URL.revokeObjectURL(url);
}

export function revokeAllBlobUrls() {
  for (const url of activeUrls) URL.revokeObjectURL(url);
  activeUrls.clear();
}
