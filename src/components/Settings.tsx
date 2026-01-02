import { useState } from 'react';
import { Key, RefreshCw, Trash2, Copy, Check, Home, Edit3, Save, X, Linkedin, Github, AlertTriangle, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { useKeys } from '../contexts/KeysContext';
import { RSAUtils } from '../utils/rsa';

export function Settings() {
  const { keys, saveKeys, clearKeys } = useKeys();
  const [editingKeys, setEditingKeys] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editedPublicKey, setEditedPublicKey] = useState('');
  const [editedPrivateKey, setEditedPrivateKey] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleGenerateKeys = async () => {
    setIsGenerating(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      const newKeys = RSAUtils.generateKeyPair();
      saveKeys(newKeys);
    } catch (error) {
      console.error('Failed to generate keys:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClearKeys = () => {
    if (window.confirm('Are you sure you want to delete your current keys? This action cannot be undone.')) {
      clearKeys();
    }
  };

  const copyToClipboard = async (text: string, keyType: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(keyType);
      toast.success(`${keyType} key copied to clipboard!`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch (error) {
      toast.error('Failed to copy to clipboard');
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const startEditing = () => {
    if (keys) {
      setEditingKeys(true);
      setEditedPublicKey(keys.publicKey);
      setEditedPrivateKey(keys.privateKey);
    }
  };

  const cancelEditing = () => {
    setEditingKeys(false);
    setEditedPublicKey('');
    setEditedPrivateKey('');
  };

  const saveEditedKeys = () => {
    if (!RSAUtils.isValidPublicKey(editedPublicKey)) {
      toast.error('Invalid public key format');
      return;
    }
    if (!RSAUtils.isValidPrivateKey(editedPrivateKey)) {
      toast.error('Invalid private key format');
      return;
    }

    const confirmSave = window.confirm('Are you sure you want to save these edited keys? This will replace your current keys.');
    if (confirmSave) {
      saveKeys({
        publicKey: editedPublicKey,
        privateKey: editedPrivateKey
      });
      setEditingKeys(false);
      toast.success('Keys saved successfully!');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 py-8 flex flex-col">
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: '#1e293b',
            color: '#e2e8f0',
            border: '1px solid #334155',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#e2e8f0',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#e2e8f0',
            },
          },
        }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Key className="h-8 w-8 text-blue-400 mr-3" />
              <h1 className="text-3xl font-bold text-slate-100">RSA Key Management</h1>
            </div>
            <Link
              to="/"
              className="flex items-center px-2.5 py-1 bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 transition-colors text-xs"
            >
              <Home className="h-4 w-4 mr-2 text-slate-300" />
              Back to Home
            </Link>
          </div>

          <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
              <h2 className="text-xl font-semibold text-slate-200 mb-4">Key Generation</h2>
              <div className="flex gap-4">
                <button
                  onClick={handleGenerateKeys}
                  disabled={isGenerating}
                  className="flex items-center px-2.5 py-1 bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs"
                >
                  <RefreshCw className={`h-4 w-4 mr-2 text-blue-400 ${isGenerating ? 'animate-spin' : ''}`} />
                  {isGenerating ? 'Generating...' : 'Generate New Keys'}
                </button>

                {keys && (
                  <button
                    onClick={handleClearKeys}
                    className="flex items-center px-2.5 py-1 bg-red-800 text-red-100 border border-red-700 rounded hover:bg-red-700 transition-colors text-xs"
                  >
                    <Trash2 className="h-4 w-4 mr-2 text-red-200" />
                    Clear Keys
                  </button>
                )}
              </div>
            </div>

            {keys ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-slate-200">Current Keys</h2>
                  <div className="flex gap-2">
                    {!editingKeys ? (
                      <button
                        onClick={startEditing}
                        className="flex items-center px-2.5 py-1 text-xs bg-slate-700 text-slate-300 border border-slate-600 rounded hover:bg-green-700 hover:text-white transition-colors opacity-60 hover:opacity-100"
                      >
                        <Edit3 className="h-4 w-4 mr-1 text-green-400" />
                        Edit Keys
                      </button>
                    ) : (
                      <div className="flex gap-2">
                        <button
                          onClick={saveEditedKeys}
                          className="flex items-center px-2.5 py-1 text-xs bg-green-700 text-green-100 border border-green-600 rounded hover:bg-green-600 transition-colors"
                        >
                          <Save className="h-4 w-4 mr-1 text-green-200" />
                          Save
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="flex items-center px-2.5 py-1 text-xs bg-slate-700 text-slate-300 border border-slate-600 rounded hover:bg-slate-600 transition-colors"
                        >
                          <X className="h-4 w-4 mr-1 text-slate-400" />
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-slate-300">Public Key</h3>
                    <button
                      onClick={() => copyToClipboard(editingKeys ? editedPublicKey : keys.publicKey, 'public')}
                      className="flex items-center px-2.5 py-1 text-xs bg-slate-800 text-slate-300 border border-slate-700 rounded hover:bg-slate-700 transition-colors"
                    >
                      {copiedKey === 'public' ? (
                        <Check className="h-4 w-4 mr-1 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1 text-blue-400" />
                      )}
                      {copiedKey === 'public' ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <textarea
                    readOnly={!editingKeys}
                    value={editingKeys ? editedPublicKey : keys.publicKey}
                    onChange={(e) => setEditedPublicKey(e.target.value)}
                    className={`w-full min-h-[144px] p-3 border rounded font-mono text-sm resize-none text-slate-100 no-scrollbar focus:outline-none transition-colors ${editingKeys
                      ? 'bg-slate-800 border-slate-500 focus:border-emerald-500'
                      : 'bg-slate-800 border-slate-600'
                      }`}
                  />
                  <p className="text-sm text-slate-400 mt-2 flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-blue-400" />
                    Use this key to encrypt messages. You can share this key publicly.
                  </p>
                </div>

                <div className="bg-slate-800/30 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-slate-300">Private Key</h3>
                    <button
                      onClick={() => copyToClipboard(editingKeys ? editedPrivateKey : keys.privateKey, 'private')}
                      className="flex items-center px-2.5 py-1 text-xs bg-slate-800 text-slate-300 border border-slate-700 rounded hover:bg-slate-700 transition-colors"
                    >
                      {copiedKey === 'private' ? (
                        <Check className="h-4 w-4 mr-1 text-green-400" />
                      ) : (
                        <Copy className="h-4 w-4 mr-1 text-blue-400" />
                      )}
                      {copiedKey === 'private' ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <textarea
                    readOnly={!editingKeys}
                    value={editingKeys ? editedPrivateKey : keys.privateKey}
                    onChange={(e) => setEditedPrivateKey(e.target.value)}
                    className={`w-full min-h-[144px] p-3 border rounded font-mono text-sm resize-none text-slate-100 no-scrollbar focus:outline-none transition-colors ${editingKeys
                      ? 'bg-slate-800 border-slate-500 focus:border-emerald-500'
                      : 'bg-slate-800 border-slate-600'
                      }`}
                  />
                  <p className="text-sm text-slate-400 mt-2 flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4 text-red-400" />
                    Keep this key secret! Use it only to decrypt messages.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-amber-950/30 border border-amber-800/50 rounded-lg p-4">
                <h3 className="text-lg font-medium text-amber-300 mb-2">No Keys Found</h3>
                <p className="text-amber-400">
                  You haven't generated any RSA keys yet. Click "Generate New Keys" to create your key pair.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <footer className="mt-auto py-6 text-center">
        <p className="text-slate-500 text-sm mb-3">Created by ProAtik</p>
        <div className="flex items-center justify-center gap-4">
          <a
            href="https://bd.linkedin.com/in/proatik"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-[#0077B5] transition-colors p-2 rounded-full border border-slate-700/30 hover:border-[#0077B5]/50"
            aria-label="LinkedIn Profile"
          >
            <Linkedin className="h-5 w-5" />
          </a>
          <a
            href="https://github.com/proatik"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-400 hover:text-white transition-colors p-2 rounded-full border border-slate-700/30 hover:border-slate-500/50"
            aria-label="GitHub Profile"
          >
            <Github className="h-5 w-5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
