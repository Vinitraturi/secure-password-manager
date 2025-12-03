import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, Copy, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PasswordEntry } from '../types';
import { cryptoService } from '../services/CryptoService';

interface PasswordModalProps {
    isOpen: boolean;
    onClose: () => void;
    entry?: PasswordEntry | null;
}

const PasswordModal: React.FC<PasswordModalProps> = ({ isOpen, onClose, entry }) => {
    const { addEntry, updateEntry } = useAuth();
    const [formData, setFormData] = useState({
        title: '',
        username: '',
        password: '',
        url: '',
        notes: '',
    });
    const [generatorOptions, setGeneratorOptions] = useState({
        length: 16,
        includeUppercase: true,
        includeLowercase: true,
        includeNumbers: true,
        includeSymbols: true,
    });
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (entry) {
            setFormData({
                title: entry.title,
                username: entry.username,
                password: entry.password,
                url: entry.url || '',
                notes: entry.notes || '',
            });
        } else {
            setFormData({
                title: '',
                username: '',
                password: '',
                url: '',
                notes: '',
            });
        }
    }, [entry, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (entry) {
            await updateEntry(entry.id, formData);
        } else {
            await addEntry(formData);
        }
        onClose();
    };

    const generatePassword = () => {
        const newPassword = cryptoService.generatePassword(generatorOptions);
        setFormData({ ...formData, password: newPassword });
    };

    const copyPassword = async () => {
        await navigator.clipboard.writeText(formData.password);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const strength = cryptoService.calculatePasswordStrength(formData.password);
    const getStrengthColor = () => {
        if (strength >= 80) return 'bg-green-500';
        if (strength >= 50) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                    />

                    {/* Modal */}
                    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="w-full max-w-2xl glass rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
                        >
                            {/* Header */}
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-white">
                                    {entry ? 'Edit Password' : 'Add Password'}
                                </h2>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-400 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-4">
                                {/* Title */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Title *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500"
                                        placeholder="e.g., Gmail, Facebook"
                                        required
                                    />
                                </div>

                                {/* Username */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Username / Email *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500"
                                        placeholder="user@example.com"
                                        required
                                    />
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Password *
                                    </label>
                                    <div className="flex space-x-2">
                                        <input
                                            type="text"
                                            value={formData.password}
                                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                            className="flex-1 px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500 font-mono"
                                            placeholder="Enter or generate password"
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={copyPassword}
                                            className="px-4 py-3 bg-slate-700/50 hover:bg-slate-700 rounded-lg transition-colors text-slate-300"
                                        >
                                            {copied ? <Check className="w-5 h-5 text-green-400" /> : <Copy className="w-5 h-5" />}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={generatePassword}
                                            className="px-4 py-3 bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors text-white"
                                        >
                                            <RefreshCw className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Strength Bar */}
                                    {formData.password && (
                                        <div className="mt-2">
                                            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                                                <span>Password Strength</span>
                                                <span>{strength}%</span>
                                            </div>
                                            <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
                                                <motion.div
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${strength}%` }}
                                                    className={`h-full ${getStrengthColor()}`}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Password Generator Options */}
                                <div className="glass-dark rounded-lg p-4 space-y-3">
                                    <h3 className="text-sm font-semibold text-slate-300">Generator Options</h3>

                                    {/* Length Slider */}
                                    <div>
                                        <div className="flex justify-between text-xs text-slate-400 mb-2">
                                            <span>Length</span>
                                            <span>{generatorOptions.length}</span>
                                        </div>
                                        <input
                                            type="range"
                                            min="8"
                                            max="32"
                                            value={generatorOptions.length}
                                            onChange={(e) =>
                                                setGeneratorOptions({ ...generatorOptions, length: parseInt(e.target.value) })
                                            }
                                            className="w-full"
                                        />
                                    </div>

                                    {/* Checkboxes */}
                                    <div className="grid grid-cols-2 gap-2">
                                        <label className="flex items-center space-x-2 text-sm text-slate-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={generatorOptions.includeUppercase}
                                                onChange={(e) =>
                                                    setGeneratorOptions({ ...generatorOptions, includeUppercase: e.target.checked })
                                                }
                                                className="rounded border-slate-600 bg-slate-700"
                                            />
                                            <span>Uppercase (A-Z)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-slate-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={generatorOptions.includeLowercase}
                                                onChange={(e) =>
                                                    setGeneratorOptions({ ...generatorOptions, includeLowercase: e.target.checked })
                                                }
                                                className="rounded border-slate-600 bg-slate-700"
                                            />
                                            <span>Lowercase (a-z)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-slate-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={generatorOptions.includeNumbers}
                                                onChange={(e) =>
                                                    setGeneratorOptions({ ...generatorOptions, includeNumbers: e.target.checked })
                                                }
                                                className="rounded border-slate-600 bg-slate-700"
                                            />
                                            <span>Numbers (0-9)</span>
                                        </label>
                                        <label className="flex items-center space-x-2 text-sm text-slate-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={generatorOptions.includeSymbols}
                                                onChange={(e) =>
                                                    setGeneratorOptions({ ...generatorOptions, includeSymbols: e.target.checked })
                                                }
                                                className="rounded border-slate-600 bg-slate-700"
                                            />
                                            <span>Symbols (!@#$)</span>
                                        </label>
                                    </div>
                                </div>

                                {/* URL */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Website URL
                                    </label>
                                    <input
                                        type="url"
                                        value={formData.url}
                                        onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500"
                                        placeholder="https://example.com"
                                    />
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block text-sm font-medium text-slate-300 mb-2">
                                        Notes
                                    </label>
                                    <textarea
                                        value={formData.notes}
                                        onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                        rows={3}
                                        className="w-full px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-white placeholder-slate-500 resize-none"
                                        placeholder="Additional notes..."
                                    />
                                </div>

                                {/* Actions */}
                                <div className="flex space-x-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex-1 px-4 py-3 bg-slate-700/50 hover:bg-slate-700 rounded-lg font-medium text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg font-semibold text-white shadow-lg hover:shadow-xl transition-shadow"
                                    >
                                        {entry ? 'Update' : 'Add'} Password
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
};

export default PasswordModal;
