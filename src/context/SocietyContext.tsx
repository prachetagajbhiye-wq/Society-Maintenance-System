import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { societies, Society } from '@/data/mockData';

interface SocietyContextType {
  currentSociety: Society;
  setSociety: (id: string) => void;
  allSocieties: Society[];
  copilotMode: boolean;
  setCopilotMode: (v: boolean) => void;
  isOffline: boolean;
}

const SocietyContext = createContext<SocietyContextType | undefined>(undefined);

export function SocietyProvider({ children }: { children: ReactNode }) {
  const [currentId, setCurrentId] = useState(societies[0].id);
  const [copilotMode, setCopilotMode] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const currentSociety = societies.find(s => s.id === currentId) || societies[0];

  useEffect(() => {
    const on = () => setIsOffline(false);
    const off = () => setIsOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);

  // Apply society theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-society', currentId);
  }, [currentId]);

  return (
    <SocietyContext.Provider value={{
      currentSociety,
      setSociety: setCurrentId,
      allSocieties: societies,
      copilotMode,
      setCopilotMode,
      isOffline,
    }}>
      {children}
    </SocietyContext.Provider>
  );
}

export function useSociety() {
  const ctx = useContext(SocietyContext);
  if (!ctx) throw new Error('useSociety must be used within SocietyProvider');
  return ctx;
}
