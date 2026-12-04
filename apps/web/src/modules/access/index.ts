export { PinSetup } from './components/pin-setup';
export { clearDek, getDek, setDek } from './lib/session';
export {
  createVault,
  changePin,
  deleteEverything,
  rewrapVaultDek,
  validatePins,
  MIN_PIN_LENGTH,
} from './lib/setup';
export { tryUnlock, failureDelay, type UnlockResult } from './lib/unlock';
export { hasVault, shredVaultData } from './lib/vault-config';
