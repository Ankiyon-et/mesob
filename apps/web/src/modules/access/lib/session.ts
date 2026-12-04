let currentDek: CryptoKey | null = null;

export function getDek(): CryptoKey | null {
  return currentDek;
}

export function setDek(dek: CryptoKey) {
  currentDek = dek;
}

export function clearDek() {
  currentDek = null;
}
