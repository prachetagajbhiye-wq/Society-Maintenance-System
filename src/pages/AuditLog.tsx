import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSociety } from '@/context/SocietyContext';
import { auditLogs } from '@/data/mockData';
import { Filter } from 'lucide-react';

const actionColors: Record<string, string> = {
  PAYMENT_RECORDED: 'bg-success',
  INVOICE_GENERATED: 'bg-primary',
  PENALTY_APPLIED: 'bg-destructive',
  MEMBER_ADDED: 'bg-chart-5',
  BUDGET_UPDATED: 'bg-accent',
};

const actionLabels: Record<string, string> = {
  PAYMENT_RECORDED: 'Payment',
  INVOICE_GENERATED: 'Invoice',
  PENALTY_APPLIED: 'Penalty',
  MEMBER_ADDED: 'Member',
  BUDGET_UPDATED: 'Budget',
};

export default function AuditLog() {
  const { currentSociety } = useSociety();
  const [filter, setFilter] = useState<string>('all');
  const allLogs = auditLogs.filter(l => l.societyId === currentSociety.id);
  const logs = filter === 'all' ? allLogs : allLogs.filter(l => l.action === filter);
  const actions = [...new Set(allLogs.map(l => l.action))];

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-serif">Audit Timeline</h2>
        <p className="text-sm text-muted-foreground mt-1">Immutable log of all modifications</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-muted-foreground" />
        <button onClick={() => setFilter('all')} className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors ${filter === 'all' ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>All</button>
        {actions.map(a => (
          <button key={a} onClick={() => setFilter(a)} className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-colors capitalize ${filter === a ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground'}`}>
            {actionLabels[a] || a}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-secondary/30">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
            <span className="text-xs font-mono text-muted-foreground">LIVE · {currentSociety.name}</span>
          </div>
        </div>

        <div className="divide-y divide-border font-mono text-sm">
          {logs.map((log, i) => {
            const time = new Date(log.timestamp);
            return (
              <motion.div key={log.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 px-4 py-3 hover:bg-secondary/20 transition-colors">
                <span className="text-[10px] text-muted-foreground w-16 shrink-0 pt-0.5">
                  {time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
                <div className={`w-2 h-2 rounded-full shrink-0 mt-1.5 ${actionColors[log.action] || 'bg-muted-foreground'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      log.action === 'PAYMENT_RECORDED' ? 'bg-success/10 text-success' :
                      log.action === 'PENALTY_APPLIED' ? 'bg-destructive/10 text-destructive' :
                      'bg-primary/10 text-primary'
                    }`}>{actionLabels[log.action] || log.action}</span>
                    <span className="text-foreground text-xs">{log.details}</span>
                  </div>
                  {(log.oldValue || log.newValue) && (
                    <div className="flex items-center gap-2 mt-1 text-[10px]">
                      {log.oldValue && <span className="px-1.5 py-0.5 rounded bg-destructive/10 text-destructive line-through">{log.oldValue}</span>}
                      {log.oldValue && log.newValue && <span className="text-muted-foreground">→</span>}
                      {log.newValue && <span className="px-1.5 py-0.5 rounded bg-success/10 text-success">{log.newValue}</span>}
                    </div>
                  )}
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    {time.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })} · by {log.actor} · {log.target}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {logs.length === 0 && (
          <div className="p-8 text-center text-muted-foreground text-sm">No matching audit entries</div>
        )}
      </div>
    </div>
  );
}
