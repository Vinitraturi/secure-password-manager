export interface PasswordEntry {
    id: string;
    title: string;
    username: string;
    password: string;
    url?: string;
    notes?: string;
    tags?: string[];
    createdAt: number;
    updatedAt: number;
}

export interface Vault {
    version: string;
    entries: PasswordEntry[];
    salt: string;
    iv: string;
}

export interface PasswordGeneratorOptions {
    length: number;
    includeUppercase: boolean;
    includeLowercase: boolean;
    includeNumbers: boolean;
    includeSymbols: boolean;
}
