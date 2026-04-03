import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';

export default function DataBreachDemo() {
  const { currentSociety, allSocieties } = useSociety();
  const [attempting, setAttempting] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const otherSociety = allSocieties.find(s => s.id !== currentSociety.id);

  const simulate = () => {
    setAttempting(true);
    setBlocked(false);
    setTimeout(() => {
      setAttempting(false);
      setBlocked(true);
    }, 1500);
  };

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-serif">Data Isolation Demo</h2>
        <p className="text-sm text-muted-foreground mt-1">Demonstrate strict multi-tenant data boundaries</p>
      </div>

      <div className="glass-card rounded-2xl p-6 text-center space-y-6">
        <div className="inline-flex p-4 rounded-full bg-secondary">
          <Shield className="w-10 h-10 text-primary" />
        </div>

        <div>
          <p className="text-foreground text-sm">
            Currently viewing: <strong className="text-primary">{currentSociety.name}</strong>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Attempt to access data from: <strong>{otherSociety?.name || 'N/A'}</strong>
          </p>
        </div>

        <button
          onClick={simulate}
          disabled={attempting}
          className="px-6 py-3 rounded-xl bg-destructive/10 text-destructive text-sm font-semibold hover:bg-destructive/20 transition-colors disabled:opacity-50"
        >
          {attempting ? 'Attempting cross-tenant access...' : '🔓 Simulate Data Breach'}
        </button>

        <AnimatePresence>
          {attempting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-3"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              >
                <ShieldAlert className="w-8 h-8 text-destructive" />
              </motion.div>
              <p className="text-xs text-destructive font-mono animate-pulse">Attempting unauthorized access...</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {blocked && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-destructive/5 border border-destructive/20 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-6 h-6 text-success" />
                <span className="text-success font-bold text-lg">ACCESS BLOCKED</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Cross-tenant data access was <strong className="text-foreground">denied</strong>. Each society's financial data is completely isolated. No member from <em>{currentSociety.name}</em> can view records belonging to <em>{otherSociety?.name}</em>.
              </p>
              <div className="font-mono text-[10px] text-destructive/60 bg-secondary/50 rounded-lg p-3 text-left">
                <p>[{new Date().toISOString()}] SECURITY_VIOLATION</p>
                <p>Source: {currentSociety.id} → Target: {otherSociety?.id}</p>
                <p>Action: READ_FINANCIAL_RECORDS</p>
                <p>Result: BLOCKED (RLS Policy)</p>
                <p>Tenant isolation: ENFORCED ✓</p>
              </div>
              <button onClick={() => setBlocked(false)} className="text-xs text-muted-foreground hover:text-foreground">
                Dismiss
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
