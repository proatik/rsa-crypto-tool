import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { Lock, Unlock, Settings, Linkedin, Github } from 'lucide-react';

import { RSAUtils } from '../utils/rsa';
import { useKeys } from '../contexts/KeysContext';

export function MainInterface() {
  const { keys, isLoading } = useKeys();
  const [plaintext, setPlaintext] = useState('');
  const [decryptedText, setDecryptedText] = useState('');
  const [encryptedOutput, setEncryptedOutput] = useState('');
  const [ciphertextInput, setCiphertextInput] = useState('');

  const handleEncrypt = () => {
    if (!keys) {
      toast.error('No keys found. Please generate keys in settings first.');
      return;
    }

    if (!plaintext.trim()) {
      toast.error('Please enter text to encrypt.');
      return;
    }

    try {
      const encrypted = RSAUtils.encrypt(plaintext, keys.publicKey);
      setEncryptedOutput(encrypted);
      toast.success('Text encrypted successfully!');
    } catch (error) {
      toast.error('Encryption failed: ' + (error as Error).message);
    }
  };

  const handleDecrypt = () => {
    if (!keys) {
      toast.error('No keys found. Please generate keys in settings first.');
      return;
    }

    if (!ciphertextInput.trim()) {
      toast.error('Please enter encrypted text to decrypt.');
      return;
    }

    try {
      const decrypted = RSAUtils.decrypt(ciphertextInput, keys.privateKey);
      setDecryptedText(decrypted);
      toast.success('Text decrypted successfully!');
    } catch (error) {
      toast.error('Decryption failed. Please check your encrypted text and ensure you have the correct private key.');
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy to clipboard.');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto"></div>
          <p className="mt-4 text-slate-400">Loading...</p>
        </div>
      </div>
    );
  }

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-100">RSA Encrypt & Decrypt</h1>
            <p className="text-slate-400 mt-1">Secure encryption and decryption using RSA keys</p>
          </div>
          <Link
            to="/settings"
            className="flex items-center px-2.5 py-1 bg-slate-800 text-slate-100 border border-slate-700 rounded hover:bg-slate-700 transition-colors text-xs"
          >
            <Settings className="h-4 w-4 mr-2 text-slate-300" />
            Settings
          </Link>
        </div>

        {!keys && (
          <div className="mb-6 bg-amber-950/30 border border-amber-800/50 rounded-lg p-4">
            <div>
              <h3 className="text-amber-300 font-medium">No RSA Keys Found</h3>
              <p className="text-amber-400 text-sm mt-1">
                You need to generate RSA keys first. Go to{' '}
                <Link to="/settings" className="underline hover:no-underline text-amber-300 hover:text-amber-200">Settings</Link>{' '}
                to create your key pair.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-slate-900 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <Lock className="h-6 w-6 text-blue-400 mr-3" />
              <h2 className="text-xl font-semibold text-slate-100">Encrypt</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Plain Text
                </label>
                <textarea
                  value={plaintext}
                  onChange={(e) => setPlaintext(e.target.value)}
                  placeholder="Enter text to encrypt..."
                  className="w-full min-h-[144px] p-3 bg-slate-800 border border-slate-700 rounded text-slate-100 placeholder-slate-500 resize-none no-scrollbar focus:outline-none focus:border-blue-600 transition-colors"
                />
              </div>

              <button
                onClick={handleEncrypt}
                disabled={!keys || !plaintext.trim()}
                className="w-full flex items-center justify-center px-4 py-1.5 bg-blue-700 text-blue-100 border border-blue-600 rounded hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                <Lock className="h-4 w-4 mr-2" />
                Encrypt
              </button>

              {encryptedOutput && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Encrypted Text
                  </label>
                  <textarea
                    readOnly
                    value={encryptedOutput}
                    className="w-full min-h-[144px] p-3 bg-slate-950 border border-slate-700 rounded font-mono text-sm text-slate-100 resize-none no-scrollbar focus:outline-none"
                  />
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => copyToClipboard(encryptedOutput)}
                      className="px-2.5 py-1 text-xs bg-slate-800 text-slate-300 border border-slate-700 rounded hover:bg-slate-700 transition-colors"
                    >
                      Copy Encrypted Text
                    </button>
                    <button
                      onClick={() => setCiphertextInput(encryptedOutput)}
                      className="px-2.5 py-1 text-xs bg-blue-700 text-blue-100 border border-blue-600 rounded hover:bg-blue-600 transition-colors"
                    >
                      Use for Decryption
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
            <div className="flex items-center mb-4">
              <Unlock className="h-6 w-6 text-green-400 mr-3" />
              <h2 className="text-xl font-semibold text-slate-100">Decrypt</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Encrypted Text
                </label>
                <textarea
                  value={ciphertextInput}
                  onChange={(e) => setCiphertextInput(e.target.value)}
                  placeholder="Paste encrypted text here..."
                  className="w-full min-h-[144px] p-3 bg-slate-800 border border-slate-700 rounded text-slate-100 placeholder-slate-500 resize-none no-scrollbar focus:outline-none focus:border-green-600 transition-colors"
                />
              </div>

              <button
                onClick={handleDecrypt}
                disabled={!keys || !ciphertextInput.trim()}
                className="w-full flex items-center justify-center px-4 py-1.5 bg-green-700 text-green-100 border border-green-600 rounded hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm"
              >
                <Unlock className="h-4 w-4 mr-2" />
                Decrypt
              </button>

              {decryptedText && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Decrypted Text
                  </label>
                  <textarea
                    readOnly
                    value={decryptedText}
                    className="w-full min-h-[144px] p-3 bg-slate-950 border border-slate-700 rounded font-mono text-sm text-slate-100 resize-none no-scrollbar focus:outline-none"
                  />
                  <button
                    onClick={() => copyToClipboard(decryptedText)}
                    className="mt-2 px-2.5 py-1 text-xs bg-slate-800 text-slate-300 border border-slate-700 rounded hover:bg-slate-700 transition-colors"
                  >
                    Copy Decrypted Text
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <footer className="mt-auto py-6 text-center">
        <p className="text-slate-500 text-sm mb-3">Created by ProAtik</p>
        <div className="flex items-center justify-center gap-4">
          <a
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn Profile"
            href="https://bd.linkedin.com/in/proatik"
            className="text-slate-400 hover:text-[#0077B5] transition-colors p-2 rounded-full border border-slate-700/30 hover:border-[#0077B5]/50"
          >
            <Linkedin className="h-5 w-5" />
          </a>
          <a
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub Profile"
            href="https://github.com/proatik"
            className="text-slate-400 hover:text-white transition-colors p-2 rounded-full border border-slate-700/30 hover:border-slate-500/50"
          >
            <Github className="h-5 w-5" />
          </a>
        </div>
      </footer>
    </div>
  );
}
