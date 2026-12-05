export type MediaDataUrl = Readonly<{
  dataUrl: string;
  kind: 'image' | 'audio';
  mime: string;
}>;

/** Convert decrypted media bytes to an embeddable data URL, sniffing the type. */
export function mediaBytesToDataUrl(bytes: ArrayBuffer | Uint8Array): MediaDataUrl {
  const view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const isJpeg = view[0] === 0xff && view[1] === 0xd8;
  const isPng = view[0] === 0x89 && view[1] === 0x50;
  const mime = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : 'audio/webm';
  let binary = '';
  for (let i = 0; i < view.length; i += 0x8000) {
    binary += String.fromCharCode(...view.subarray(i, i + 0x8000));
  }
  return {
    dataUrl: `data:${mime};base64,${btoa(binary)}`,
    kind: isJpeg || isPng ? 'image' : 'audio',
    mime,
  };
}
