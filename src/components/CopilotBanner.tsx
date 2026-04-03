import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Send, AlertTriangle, IndianRupee } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';
import { transactions, members, getHealthScore } from '@/data/mockData';

export default function CopilotBanner() {
  const { currentSociety, copilotMode } = useSociety();

  if (!copilotMode) return null;

  const txns = transactions.filter(t => t.societyId === currentSociety.id);
  const overdue = txns.filter(t => t.status === 'overdue');
  const pending = txns.filter(t => t.status === 'pending');
  const overdueTotal = overdue.reduce((s, t) => s + t.amount, 0);
  const pendingTotal = pending.reduce((s, t) => s + t.amount, 0);
  const collectNeeded = overdueTotal + pendingTotal;
  const score = getHealthScore(currentSociety.id);
  const atRiskCount = new Set(overdue.map(t => t.memberId)).size;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className="glass-card rounded-xl p-4 border-primary/30 border space-y-3"
      >
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-primary uppercase tracking-wider">Copilot Mode Active</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button className="flex items-center gap-2 p-3 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors text-left">
            <IndianRupee className="w-4 h-4 text-primary shrink-0" />
            <div>
              <p className="text-xs font-medium text-foreground">Collect ₹{collectNeeded.toLocaleString('en-IN')}</p>
              <p className="text-[10px] text-muted-foreground">to stay healthy</p>
            </div>
          </button>
          <button className="flex items-center gap-2 p-3 rounded-lg bg-accent/10 hover:bg-accent/20 transition-colors text-left">
            <Send className="w-4 h-4 text-accent shrink-0" />
            <div>
              <p className="text-xs font-medium text-foreground">Send reminders now</p>
              <p className="text-[10px] text-muted-foreground">{pending.length + overdue.length} pending</p>
            </div>
          </button>
          <button className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 hover:bg-destructive/20 transition-colors text-left">
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0" />
            <div>
              <p className="text-xs font-medium text-foreground">{atRiskCount} likely to default</p>
              <p className="text-[10px] text-muted-foreground">Offer split payments</p>
            </div>
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
