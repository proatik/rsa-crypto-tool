import type { ReactNode } from 'react';
import { createContext, useContext, useState, useEffect } from 'react';

import type { RSAKeyPair } from '../types';

interface KeysContextType {
  keys: RSAKeyPair | null;
  isLoading: boolean;
  saveKeys: (keys: RSAKeyPair | null) => void;
  clearKeys: () => void;
}

const KeysContext = createContext<KeysContextType | undefined>(undefined);

const KEYS_STORAGE_KEY = 'rsa-keys';

export function KeysProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [keys, setKeys] = useState<RSAKeyPair | null>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(KEYS_STORAGE_KEY);
      if (stored) {
        const parsedKeys = JSON.parse(stored);
        setKeys(parsedKeys);
      }
    } catch (error) {
      console.error('Failed to load keys from localStorage:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const saveKeys = (newKeys: RSAKeyPair | null) => {
    try {
      if (newKeys) {
        localStorage.setItem(KEYS_STORAGE_KEY, JSON.stringify(newKeys));
      } else {
        localStorage.removeItem(KEYS_STORAGE_KEY);
      }
      setKeys(newKeys);
    } catch (error) {
      console.error('Failed to save keys to localStorage:', error);
      throw new Error('Failed to save keys');
    }
  };

  const clearKeys = () => {
    try {
      localStorage.removeItem(KEYS_STORAGE_KEY);
      setKeys(null);
    } catch (error) {
      console.error('Failed to clear keys from localStorage:', error);
      throw new Error('Failed to clear keys');
    }
  };

  const value: KeysContextType = {
    keys,
    isLoading,
    saveKeys,
    clearKeys,
  };

  return <KeysContext.Provider value={value}>{children}</KeysContext.Provider>;
}

export function useKeys() {
  const context = useContext(KeysContext);
  if (context === undefined) {
    throw new Error('useKeys must be used within a KeysProvider');
  }
  return context;
}
