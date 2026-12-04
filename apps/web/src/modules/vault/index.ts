export { VaultShell } from './components/vault-shell';
export {
  addEntry,
  deleteAll,
  deleteEntry,
  getEntry,
  latestChainHead,
  listEntries,
  loadMedia,
  saveMedia,
  updateEntry,
  verifyIntegrity,
  exportRawVault,
  importRawVault,
  type VaultEntry,
  type RawVaultDump,
} from './lib/repo';
export { resetMemoryBackend } from './lib/storage';
export { deleteEnvelope, listEnvelopes, writeEnvelope, type Envelope } from './lib/envelopes';
