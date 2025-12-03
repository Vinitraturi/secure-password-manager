import { PasswordGeneratorOptions } from '../types';

/**
 * CryptoService - Handles all encryption, decryption, and key derivation
 * Uses Web Crypto API for browser compatibility
 */
class CryptoService {
    private encoder = new TextEncoder();
    private decoder = new TextDecoder();

    /**
     * Derive an encryption key from a master password using PBKDF2
     */
    async deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
        const passwordKey = await crypto.subtle.importKey(
            'raw',
            this.encoder.encode(password),
            'PBKDF2',
            false,
            ['deriveBits', 'deriveKey']
        );

        return crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: 600000, // OWASP recommendation for PBKDF2-SHA256
                hash: 'SHA-256',
            },
            passwordKey,
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt', 'decrypt']
        );
    }

    /**
     * Generate a random salt for key derivation
     */
    generateSalt(): Uint8Array {
        return crypto.getRandomValues(new Uint8Array(16));
    }

    /**
     * Generate a random IV for AES-GCM encryption
     */
    generateIV(): Uint8Array {
        return crypto.getRandomValues(new Uint8Array(12));
    }

    /**
     * Encrypt data using AES-256-GCM
     */
    async encrypt(data: string, key: CryptoKey, iv: Uint8Array): Promise<ArrayBuffer> {
        const encodedData = this.encoder.encode(data);
        return crypto.subtle.encrypt(
            {
                name: 'AES-GCM',
                iv: iv,
            },
            key,
            encodedData
        );
    }

    /**
     * Decrypt data using AES-256-GCM
     */
    async decrypt(encryptedData: ArrayBuffer, key: CryptoKey, iv: Uint8Array): Promise<string> {
        const decryptedData = await crypto.subtle.decrypt(
            {
                name: 'AES-GCM',
                iv: iv,
            },
            key,
            encryptedData
        );
        return this.decoder.decode(decryptedData);
    }

    /**
     * Convert ArrayBuffer to Base64 string for storage
     */
    arrayBufferToBase64(buffer: ArrayBuffer): string {
        const bytes = new Uint8Array(buffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return btoa(binary);
    }

    /**
     * Convert Base64 string back to ArrayBuffer
     */
    base64ToArrayBuffer(base64: string): ArrayBuffer {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i);
        }
        return bytes.buffer;
    }

    /**
     * Generate a secure random password
     */
    generatePassword(options: PasswordGeneratorOptions): string {
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const numbers = '0123456789';
        const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

        let charset = '';
        let password = '';

        if (options.includeUppercase) charset += uppercase;
        if (options.includeLowercase) charset += lowercase;
        if (options.includeNumbers) charset += numbers;
        if (options.includeSymbols) charset += symbols;

        if (charset.length === 0) {
            throw new Error('At least one character type must be selected');
        }

        // Generate password using crypto.getRandomValues for cryptographic randomness
        const randomValues = new Uint32Array(options.length);
        crypto.getRandomValues(randomValues);

        for (let i = 0; i < options.length; i++) {
            password += charset[randomValues[i] % charset.length];
        }

        return password;
    }

    /**
     * Calculate password strength (0-100)
     */
    calculatePasswordStrength(password: string): number {
        let strength = 0;

        // Length bonus
        strength += Math.min(password.length * 4, 40);

        // Character variety
        if (/[a-z]/.test(password)) strength += 10;
        if (/[A-Z]/.test(password)) strength += 10;
        if (/[0-9]/.test(password)) strength += 10;
        if (/[^a-zA-Z0-9]/.test(password)) strength += 20;

        // Penalty for common patterns
        if (/(.)\1{2,}/.test(password)) strength -= 10; // Repeated characters
        if (/^[0-9]+$/.test(password)) strength -= 20; // Only numbers
        if (/^[a-zA-Z]+$/.test(password)) strength -= 10; // Only letters

        return Math.max(0, Math.min(100, strength));
    }
}

export const cryptoService = new CryptoService();
