import React, { createContext, useContext, useState, useCallback } from 'react';
import { PasswordEntry } from '../types';
import { storageService } from '../services/StorageService';

interface AuthContextType {
    isAuthenticated: boolean;
    entries: PasswordEntry[];
    login: (password: string) => Promise<void>;
    logout: () => void;
    createVault: (password: string) => Promise<void>;
    addEntry: (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
    updateEntry: (id: string, updates: Partial<PasswordEntry>) => Promise<void>;
    deleteEntry: (id: string) => Promise<void>;
    masterPassword: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [entries, setEntries] = useState<PasswordEntry[]>([]);
    const [masterPassword, setMasterPassword] = useState<string | null>(null);

    const login = useCallback(async (password: string) => {
        try {
            const loadedEntries = await storageService.loadVault(password);
            setEntries(loadedEntries);
            setMasterPassword(password);
            setIsAuthenticated(true);
        } catch (error) {
            throw new Error('Invalid master password');
        }
    }, []);

    const logout = useCallback(() => {
        setIsAuthenticated(false);
        setEntries([]);
        setMasterPassword(null);
    }, []);

    const createVault = useCallback(async (password: string) => {
        await storageService.saveVault([], password);
        setMasterPassword(password);
        setIsAuthenticated(true);
        setEntries([]);
    }, []);

    const addEntry = useCallback(
        async (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
            if (!masterPassword) throw new Error('Not authenticated');

            const newEntry: PasswordEntry = {
                ...entry,
                id: crypto.randomUUID(),
                createdAt: Date.now(),
                updatedAt: Date.now(),
            };

            const updatedEntries = [...entries, newEntry];
            await storageService.saveVault(updatedEntries, masterPassword);
            setEntries(updatedEntries);
        },
        [entries, masterPassword]
    );

    const updateEntry = useCallback(
        async (id: string, updates: Partial<PasswordEntry>) => {
            if (!masterPassword) throw new Error('Not authenticated');

            const updatedEntries = entries.map((entry) =>
                entry.id === id
                    ? { ...entry, ...updates, updatedAt: Date.now() }
                    : entry
            );

            await storageService.saveVault(updatedEntries, masterPassword);
            setEntries(updatedEntries);
        },
        [entries, masterPassword]
    );

    const deleteEntry = useCallback(
        async (id: string) => {
            if (!masterPassword) throw new Error('Not authenticated');

            const updatedEntries = entries.filter((entry) => entry.id !== id);
            await storageService.saveVault(updatedEntries, masterPassword);
            setEntries(updatedEntries);
        },
        [entries, masterPassword]
    );

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated,
                entries,
                login,
                logout,
                createVault,
                addEntry,
                updateEntry,
                deleteEntry,
                masterPassword,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
