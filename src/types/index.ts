export interface RSAKeyPair {
  publicKey: string;
  privateKey: string;
}

export interface EncryptionData {
  plaintext: string;
  ciphertext: string;
}

export interface DecryptionData {
  ciphertext: string;
  plaintext: string;
}

export interface AppSettings {
  keys: RSAKeyPair | null;
}
