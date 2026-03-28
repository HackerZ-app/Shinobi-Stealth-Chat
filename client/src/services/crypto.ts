import { StorageService } from './storage';

interface EncryptedPayload {
  encrypted_blob: string;
  encrypted_key?: string;
  iv?: string;
  encryption_scheme: 'rsa_oaep' | 'hybrid_aes_gcm_rsa_oaep';
}

export class CryptoService {
  private static readonly ALGORITHM = {
    name: 'RSA-OAEP',
    modulusLength: 2048,
    publicExponent: new Uint8Array([1, 0, 1]),
    hash: 'SHA-256',
  };

  private static readonly AES_ALGORITHM = {
    name: 'AES-GCM',
    length: 256,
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

  /**
   * Encrypts message content with AES-GCM and wraps the AES key using recipient RSA public key.
   */
  static async encryptForRecipient(message: string, publicKey: CryptoKey): Promise<EncryptedPayload> {
    const aesKey = await window.crypto.subtle.generateKey(
      this.AES_ALGORITHM,
      true,
      ['encrypt', 'decrypt']
    );

    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const encodedMessage = new TextEncoder().encode(message);

    const encryptedMessage = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      aesKey,
      encodedMessage
    );

    const exportedAesKey = await window.crypto.subtle.exportKey('raw', aesKey);
    const wrappedAesKey = await window.crypto.subtle.encrypt(
      { name: 'RSA-OAEP' },
      publicKey,
      exportedAesKey
    );

    return {
      encrypted_blob: this.arrayBufferToBase64(encryptedMessage),
      encrypted_key: this.arrayBufferToBase64(wrappedAesKey),
      iv: this.arrayBufferToBase64(iv.buffer),
      encryption_scheme: 'hybrid_aes_gcm_rsa_oaep',
    };
  }

  /**
   * Decrypts either legacy RSA payloads or hybrid AES-GCM payloads.
   */
  static async decryptMessage(payload: EncryptedPayload, privateKey: CryptoKey): Promise<string> {
    if (
      payload.encryption_scheme === 'hybrid_aes_gcm_rsa_oaep' &&
      payload.encrypted_key &&
      payload.iv
    ) {
      const wrappedKey = this.base64ToArrayBuffer(payload.encrypted_key);
      const rawAesKey = await window.crypto.subtle.decrypt(
        { name: 'RSA-OAEP' },
        privateKey,
        wrappedKey
      );

      const aesKey = await window.crypto.subtle.importKey(
        'raw',
        rawAesKey,
        { name: 'AES-GCM' },
        false,
        ['decrypt']
      );

      const encryptedData = this.base64ToArrayBuffer(payload.encrypted_blob);
      const iv = new Uint8Array(this.base64ToArrayBuffer(payload.iv));
      const decrypted = await window.crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        aesKey,
        encryptedData
      );
      return new TextDecoder().decode(decrypted);
    }

    return this.decrypt(payload.encrypted_blob, privateKey);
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
