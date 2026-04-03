import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Zap, Brain, TrendingDown } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';
import { transactions, members, getHealthScore } from '@/data/mockData';

const insights = [
  { icon: TrendingDown, label: 'Anomaly Detected', detail: '₹500 penalty charges are unusually high for 2 members this month. Consider a grace period.' },
  { icon: Brain, label: 'Summary', detail: 'Collections are 4% above last month. 2 members have overdue payments totaling ₹12,000.' },
  { icon: Zap, label: 'Action Plan', detail: '1. Send reminders to overdue members. 2. Offer split-payment plans. 3. Review penalty policy.' },
];

export default function AIAssistant() {
  const [expanded, setExpanded] = useState(false);
  const { currentSociety } = useSociety();
  const score = getHealthScore(currentSociety.id);

  return (
    <>
      {/* Floating Orb */}
      <motion.button
        onClick={() => setExpanded(true)}
        className="fixed bottom-24 md:bottom-8 right-4 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg animate-orb-glow"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        animate={{ y: [0, -6, 0] }}
        transition={{ y: { repeat: Infinity, duration: 3, ease: 'easeInOut' } }}
      >
        <Sparkles className="w-6 h-6 text-primary-foreground" />
      </motion.button>

      {/* Insight Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] bg-background/70 backdrop-blur-sm"
            onClick={() => setExpanded(false)}
          >
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={e => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-full max-w-sm glass-card border-l border-border overflow-y-auto"
            >
              <div className="p-5 border-b border-border flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground font-serif">AI Copilot</h3>
                </div>
                <button onClick={() => setExpanded(false)} className="p-1 text-muted-foreground hover:text-foreground">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-5 space-y-5">
                {/* Health */}
                <div className="text-center py-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary text-xs text-muted-foreground mb-3">
                    <span className={`w-2 h-2 rounded-full ${score >= 75 ? 'bg-success' : score >= 50 ? 'bg-primary' : 'bg-destructive'}`} />
                    Financial Health: {score}/100
                  </div>
                  <p className="text-sm text-foreground">{currentSociety.name}</p>
                </div>

                {/* Insights */}
                {insights.map((ins, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * i }}
                    className="p-4 rounded-xl bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <ins.icon className="w-4 h-4 text-primary" />
                      <span className="text-xs font-semibold text-foreground uppercase tracking-wider">{ins.label}</span>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{ins.detail}</p>
                  </motion.div>
                ))}

                <div className="pt-2 space-y-2">
                  <button className="w-full py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors">
                    💡 Explain like I'm 10
                  </button>
                  <button className="w-full py-2.5 rounded-xl bg-accent/10 text-accent text-sm font-medium hover:bg-accent/20 transition-colors">
                    📋 Give me an action plan
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
