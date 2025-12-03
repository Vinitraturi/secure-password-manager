import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Search,
    LogOut,
    Shield,
    Eye,
    EyeOff,
    Copy,
    Edit2,
    Trash2,
    Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PasswordEntry } from '../types';
import PasswordModal from '../components/PasswordModal';
import { cryptoService } from '../services/CryptoService';

const Vault: React.FC = () => {
    const { entries, logout, deleteEntry } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingEntry, setEditingEntry] = useState<PasswordEntry | null>(null);
    const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set());
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const filteredEntries = entries.filter(
        (entry) =>
            entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.url?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const togglePasswordVisibility = (id: string) => {
        setVisiblePasswords((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    };

    const copyToClipboard = async (text: string, id: string) => {
        await navigator.clipboard.writeText(text);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    const handleEdit = (entry: PasswordEntry) => {
        setEditingEntry(entry);
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this password?')) {
            await deleteEntry(id);
        }
    };

    const getPasswordStrength = (password: string) => {
        const strength = cryptoService.calculatePasswordStrength(password);
        if (strength >= 80) return { label: 'Strong', color: 'text-green-400' };
        if (strength >= 50) return { label: 'Medium', color: 'text-yellow-400' };
        return { label: 'Weak', color: 'text-red-400' };
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            {/* Header */}
            <header className="glass-dark border-b border-slate-700/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                                <Shield className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-white">Secure Vault</h1>
                                <p className="text-xs text-slate-400">{entries.length} passwords stored</p>
                            </div>
                        </div>
                        <button
                            onClick={logout}
                            className="flex items-center space-x-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 transition-colors"
                        >
                            <LogOut className="w-4 h-4" />
                            <span>Lock</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Search and Add */}
                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search passwords..."
                            className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500"
                        />
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                            setEditingEntry(null);
                            setShowModal(true);
                        }}
                        className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow"
                    >
                        <Plus className="w-5 h-5" />
                        <span>Add Password</span>
                    </motion.button>
                </div>

                {/* Password List */}
                {filteredEntries.length === 0 ? (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center py-16"
                    >
                        <Shield className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-slate-400 mb-2">
                            {searchQuery ? 'No passwords found' : 'No passwords yet'}
                        </h3>
                        <p className="text-slate-500">
                            {searchQuery
                                ? 'Try a different search term'
                                : 'Click "Add Password" to store your first password'}
                        </p>
                    </motion.div>
                ) : (
                    <div className="grid gap-4">
                        <AnimatePresence>
                            {filteredEntries.map((entry) => {
                                const strength = getPasswordStrength(entry.password);
                                const isVisible = visiblePasswords.has(entry.id);

                                return (
                                    <motion.div
                                        key={entry.id}
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, x: -100 }}
                                        className="glass rounded-xl p-6 hover:bg-slate-800/30 transition-colors"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1">
                                                <h3 className="text-lg font-semibold text-white mb-1">
                                                    {entry.title}
                                                </h3>
                                                <p className="text-sm text-slate-400 mb-3">{entry.username}</p>

                                                {/* Password Field */}
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <code className="flex-1 px-3 py-2 bg-slate-900/50 rounded border border-slate-700 text-sm text-slate-300 font-mono">
                                                        {isVisible ? entry.password : '••••••••••••'}
                                                    </code>
                                                    <button
                                                        onClick={() => togglePasswordVisibility(entry.id)}
                                                        className="p-2 hover:bg-slate-700/50 rounded transition-colors text-slate-400 hover:text-white"
                                                    >
                                                        {isVisible ? (
                                                            <EyeOff className="w-4 h-4" />
                                                        ) : (
                                                            <Eye className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                    <button
                                                        onClick={() => copyToClipboard(entry.password, entry.id)}
                                                        className="p-2 hover:bg-slate-700/50 rounded transition-colors text-slate-400 hover:text-white"
                                                    >
                                                        {copiedId === entry.id ? (
                                                            <Check className="w-4 h-4 text-green-400" />
                                                        ) : (
                                                            <Copy className="w-4 h-4" />
                                                        )}
                                                    </button>
                                                </div>

                                                {/* Strength Indicator */}
                                                <div className="flex items-center space-x-2 text-xs">
                                                    <span className="text-slate-500">Strength:</span>
                                                    <span className={strength.color}>{strength.label}</span>
                                                </div>

                                                {entry.url && (
                                                    <a
                                                        href={entry.url}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-xs text-blue-400 hover:underline mt-2 inline-block"
                                                    >
                                                        {entry.url}
                                                    </a>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex space-x-2 ml-4">
                                                <button
                                                    onClick={() => handleEdit(entry)}
                                                    className="p-2 hover:bg-blue-500/20 rounded transition-colors text-blue-400"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(entry.id)}
                                                    className="p-2 hover:bg-red-500/20 rounded transition-colors text-red-400"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </main>

            {/* Password Modal */}
            <PasswordModal
                isOpen={showModal}
                onClose={() => {
                    setShowModal(false);
                    setEditingEntry(null);
                }}
                entry={editingEntry}
            />
        </div>
    );
};

export default Vault;
