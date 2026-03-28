import { StorageService } from './storage';

export class CryptoService {
  private static readonly ALGORITHM = {
    name: 'RSA-OAEP',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  };

  /**
   * Generates a new RSA-OAEP key pair and saves it to IndexedDB.
   */
  static async generateKeyPair(): Promise<CryptoKeyPair> {
    const pair = await window.crypto.subtle.generateKey(
      this.ALGORITHM,
      true, // extractable
      ['encrypt', 'decrypt']
    );
    await StorageService.saveKeyPair(pair);
    return pair;
  }

  /**
   * Loads the current identity key pair from IndexedDB.
   */
  static async loadIdentity(): Promise<CryptoKeyPair | null> {
    return await StorageService.getKeyPair();
  }

  /**
   * Exports a public key to a Base64 string.
   */
  static async exportPublicKey(publicKey: CryptoKey): Promise<string> {
    const exported = await window.crypto.subtle.exportKey('spki', publicKey);
    return this.arrayBufferToBase64(exported);
  }

  /**
   * Imports a public key from a Base64 string.
   */
  static async importPublicKey(base64Key: string): Promise<CryptoKey> {
    const binaryKey = this.base64ToArrayBuffer(base64Key);
    return await window.crypto.subtle.importKey(
      'spki',
      binaryKey,
      this.ALGORITHM,
      true,
      ['encrypt']
    );
  }

  /**
   * Encrypts a cleartext message using a recipient's public key.
   */
  static async encrypt(message: string, publicKey: CryptoKey): Promise<string> {
    const encodedMessage = new TextEncoder().encode(message);
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      publicKey,
      encodedMessage
    );
    return this.arrayBufferToBase64(encrypted);
  }

  /**
   * Decrypts an encrypted message blob using a private key.
   */
  static async decrypt(encryptedBlob: string, privateKey: CryptoKey): Promise<string> {
    const encryptedData = this.base64ToArrayBuffer(encryptedBlob);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'RSA-OAEP' },
      privateKey,
      encryptedData
    );
    return new TextDecoder().decode(decrypted);
  }

  // Helper functions for Base64 conversion
  private static arrayBufferToBase64(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  private static base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
  }
}
