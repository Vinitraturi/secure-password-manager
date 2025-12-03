import { Vault, PasswordEntry } from '../types';
import { cryptoService } from './CryptoService';

/**
 * StorageService - Handles vault persistence to localStorage
 * In a real Electron app, this would use IPC to save to disk
 */
class StorageService {
    private readonly VAULT_KEY = 'secure_vault';

    /**
     * Save encrypted vault to localStorage
     */
    async saveVault(
        entries: PasswordEntry[],
        masterPassword: string
    ): Promise<void> {
        // Generate salt and IV
        const salt = cryptoService.generateSalt();
        const iv = cryptoService.generateIV();

        // Derive key from master password
        const key = await cryptoService.deriveKey(masterPassword, salt);

        // Encrypt the vault data
        const vaultData = JSON.stringify({ entries });
        const encryptedData = await cryptoService.encrypt(vaultData, key, iv);

        // Create vault object
        const vault: Vault = {
            version: '1.0',
            entries: [], // We don't store plaintext entries
            salt: cryptoService.arrayBufferToBase64(salt),
            iv: cryptoService.arrayBufferToBase64(iv),
        };

        // Store encrypted data and metadata
        localStorage.setItem(this.VAULT_KEY, JSON.stringify(vault));
        localStorage.setItem(
            `${this.VAULT_KEY}_data`,
            cryptoService.arrayBufferToBase64(encryptedData)
        );
    }

    /**
     * Load and decrypt vault from localStorage
     */
    async loadVault(masterPassword: string): Promise<PasswordEntry[]> {
        const vaultJson = localStorage.getItem(this.VAULT_KEY);
        const encryptedDataBase64 = localStorage.getItem(`${this.VAULT_KEY}_data`);

        if (!vaultJson || !encryptedDataBase64) {
            // No vault exists, return empty array
            return [];
        }

        const vault: Vault = JSON.parse(vaultJson);

        // Convert base64 back to ArrayBuffer
        const salt = new Uint8Array(cryptoService.base64ToArrayBuffer(vault.salt));
        const iv = new Uint8Array(cryptoService.base64ToArrayBuffer(vault.iv));
        const encryptedData = cryptoService.base64ToArrayBuffer(encryptedDataBase64);

        // Derive key from master password
        const key = await cryptoService.deriveKey(masterPassword, salt);

        try {
            // Decrypt the vault data
            const decryptedJson = await cryptoService.decrypt(encryptedData, key, iv);
            const { entries } = JSON.parse(decryptedJson);
            return entries;
        } catch (error) {
            throw new Error('Invalid master password or corrupted vault');
        }
    }

    /**
     * Check if a vault exists
     */
    vaultExists(): boolean {
        return localStorage.getItem(this.VAULT_KEY) !== null;
    }

    /**
     * Delete the vault (use with caution!)
     */
    deleteVault(): void {
        localStorage.removeItem(this.VAULT_KEY);
        localStorage.removeItem(`${this.VAULT_KEY}_data`);
    }

    /**
     * Export vault as encrypted JSON (for backup)
     */
    exportVault(): string | null {
        const vaultJson = localStorage.getItem(this.VAULT_KEY);
        const encryptedDataBase64 = localStorage.getItem(`${this.VAULT_KEY}_data`);

        if (!vaultJson || !encryptedDataBase64) {
            return null;
        }

        return JSON.stringify({
            vault: JSON.parse(vaultJson),
            data: encryptedDataBase64,
        });
    }

    /**
     * Import vault from encrypted JSON backup
     */
    importVault(backupJson: string): void {
        const backup = JSON.parse(backupJson);
        localStorage.setItem(this.VAULT_KEY, JSON.stringify(backup.vault));
        localStorage.setItem(`${this.VAULT_KEY}_data`, backup.data);
    }
}

export const storageService = new StorageService();
