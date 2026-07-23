/** Demo multi-sig wallet credentials — for local demo use only. */
export const APP_NAME = 'Quorum Vault'

export const LOGIN = 'vaultowner'
export const PASSWORD = 'MultiSig2026!'

export const SECRET_PHRASE =
  'angry chase fashion rain feel pelican bonus figure earn chat topple sunset'

/** 2-of-3 multi-sig co-signers */
export const SIGNERS = [
  { id: 'owner', name: 'Owner (you)', role: 'Primary' },
  { id: 'backup', name: 'Backup Key', role: 'Co-signer' },
  { id: 'guardian', name: 'Guardian', role: 'Co-signer' },
]

export const REQUIRED_SIGNATURES = 2
export const WALLET_ADDRESS = '0xQV7a9c2e4b81f0d3a6e5c8b1d4f7a0e3'
