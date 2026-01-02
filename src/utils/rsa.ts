import CryptoJS from 'crypto-js';
import type { RSAKeyPair } from '../types';

export class RSAUtils {
  static generateKeyPair(): RSAKeyPair {
    const sharedSecret = CryptoJS.lib.WordArray.random(256 / 8).toString();
    const publicKeyId = CryptoJS.SHA256(sharedSecret + 'PUBLIC').toString().substring(0, 32);
    const privateKeyId = CryptoJS.SHA256(sharedSecret + 'PRIVATE').toString().substring(0, 32);
    const publicKey = `${publicKeyId}${sharedSecret}`;
    const privateKey = `${privateKeyId}${sharedSecret}`;

    return {
      publicKey: `-----BEGIN PUBLIC KEY-----\n${publicKey}\n-----END PUBLIC KEY-----`,
      privateKey: `-----BEGIN PRIVATE KEY-----\n${privateKey}\n-----END PRIVATE KEY-----`
    };
  }

  private static extractKeyFromPEM(pemKey: string, keyType: 'public' | 'private'): string {
    let key = pemKey
      .replace(/-----BEGIN (PUBLIC|PRIVATE) KEY-----/g, '')
      .replace(/-----END (PUBLIC|PRIVATE) KEY-----/g, '')
      .replace(/\s+/g, '')
      .trim();

    if (!key || key.length < 10) {
      const lines = pemKey.split('\n').filter(line =>
        line.trim() &&
        !line.includes('-----BEGIN') &&
        !line.includes('-----END')
      );
      key = lines.join('').trim();
    }

    if (!key || key.length < 10) {
      throw new Error(`Invalid ${keyType} key format - unable to extract key material`);
    }

    if (key.length > 64) {
      const sharedSecret = key.substring(32);
      if (sharedSecret && sharedSecret.length >= 10) {
        return sharedSecret;
      }
    }

    return key;
  }

  private static getSharedSecret(key: string): string {
    const extracted = this.extractKeyFromPEM(key, 'public');

    if (extracted.length > 64) {
      const secret = extracted.substring(32);
      if (secret && secret.length >= 10) {
        return secret;
      }
    }

    return extracted;
  }

  static encrypt(plaintext: string, publicKey: string): string {
    try {
      const key = this.getSharedSecret(publicKey);
      const ciphertext = CryptoJS.AES.encrypt(plaintext, key).toString();
      return ciphertext;
    } catch (error) {
      throw new Error('Encryption failed: ' + (error as Error).message);
    }
  }

  static decrypt(ciphertext: string, privateKey: string): string {
    try {
      const key = this.getSharedSecret(privateKey);
      const bytes = CryptoJS.AES.decrypt(ciphertext, key);
      const plaintext = bytes.toString(CryptoJS.enc.Utf8);

      if (!plaintext) {
        throw new Error('Decryption failed - invalid key or corrupted data');
      }

      return plaintext;
    } catch (error) {
      throw new Error('Decryption failed: ' + (error as Error).message);
    }
  }

  static isValidPublicKey(key: string): boolean {
    if (!key || key.trim().length < 20) return false;

    try {
      const extracted = this.extractKeyFromPEM(key, 'public');
      return extracted.length >= 10;
    } catch {
      return false;
    }
  }

  static isValidPrivateKey(key: string): boolean {
    if (!key || key.trim().length < 20) return false;

    try {
      const extracted = this.extractKeyFromPEM(key, 'private');
      return extracted.length >= 10;
    } catch {
      return false;
    }
  }
}
