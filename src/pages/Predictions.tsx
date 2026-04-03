import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, AlertCircle, Split, Clock, Send, Bell, X } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';
import { transactions, members, historicalBudget } from '@/data/mockData';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function Predictions() {
  const { currentSociety } = useSociety();
  const [splitOpen, setSplitOpen] = useState<string | null>(null);
  const societyTxns = transactions.filter(t => t.societyId === currentSociety.id);
  const societyMembers = members.filter(m => m.societyId === currentSociety.id);

  const delinquentMembers = societyMembers.filter(m => {
    const overdue = societyTxns.filter(t => t.memberId === m.id && t.status === 'overdue');
    return overdue.length > 0;
  });

  const delinquencyRate = societyMembers.length > 0 ? (delinquentMembers.length / societyMembers.length * 100) : 0;
  const lastBudget = historicalBudget[historicalBudget.length - 1];
  const avgGrowth = 1.04;
  const projectedCollections = Math.round(lastBudget.collections * avgGrowth);
  const projectedExpenses = Math.round(lastBudget.expenses * avgGrowth);
  const projectedUtilities = Math.round(lastBudget.utilities * 1.06);

  const projectionData = [
    ...historicalBudget.map(b => ({ ...b, projected: false })),
    { month: 'Apr (proj)', collections: projectedCollections, expenses: projectedExpenses, utilities: projectedUtilities, projected: true },
    { month: 'May (proj)', collections: Math.round(projectedCollections * 1.02), expenses: Math.round(projectedExpenses * 1.01), utilities: Math.round(projectedUtilities * 1.03), projected: true },
  ];

  // Risk alerts
  const riskAlerts = delinquentMembers.map(m => {
    const overdueTxns = societyTxns.filter(t => t.memberId === m.id && t.status === 'overdue');
    const total = overdueTxns.reduce((s, t) => s + t.amount, 0);
    return { member: m, totalOverdue: total, txns: overdueTxns, risk: total > 6000 ? 'high' : 'medium' };
  });

  return (
    <div className="space-y-6 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-serif">Predictive Reconciliation</h2>
        <p className="text-sm text-muted-foreground mt-1">AI-powered budget forecasting & risk assessment</p>
      </div>

      {/* Risk Alerts */}
      {riskAlerts.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-4 border-destructive/20 border">
          <div className="flex items-center gap-2 mb-3">
            <Bell className="w-4 h-4 text-destructive" />
            <span className="text-xs font-bold text-destructive uppercase tracking-wider">Risk Alerts</span>
          </div>
          <div className="space-y-2">
            {riskAlerts.map(alert => (
              <div key={alert.member.id} className="flex items-center justify-between p-2 rounded-lg bg-destructive/5">
                <div>
                  <p className="text-sm text-foreground">{alert.member.name} <span className="text-muted-foreground text-xs">({alert.member.unit})</span></p>
                  <p className="text-[10px] text-destructive">₹{alert.totalOverdue.toLocaleString('en-IN')} overdue · {alert.risk} risk</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setSplitOpen(alert.member.id)} className="px-2 py-1 rounded-md bg-primary/10 text-primary text-[10px] font-medium">
                    <Split className="w-3 h-3 inline mr-1" />Split
                  </button>
                  <button className="px-2 py-1 rounded-md bg-accent/10 text-accent text-[10px] font-medium">
                    <Send className="w-3 h-3 inline mr-1" />Remind
                  </button>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Split Payment Modal */}
      <AnimatePresence>
        {splitOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSplitOpen(null)}>
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()} className="w-full max-w-sm glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-foreground font-serif">Split Payment Plan</h3>
                <button onClick={() => setSplitOpen(null)}><X className="w-4 h-4 text-muted-foreground" /></button>
              </div>
              {(() => {
                const alert = riskAlerts.find(a => a.member.id === splitOpen);
                if (!alert) return null;
                const installment = Math.round(alert.totalOverdue / 3);
                return (
                  <div className="space-y-3">
                    <p className="text-sm text-muted-foreground">For <strong className="text-foreground">{alert.member.name}</strong></p>
                    <div className="space-y-2">
                      {[1, 2, 3].map(n => (
                        <div key={n} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                          <span className="text-xs text-muted-foreground">Installment {n}</span>
                          <span className="text-sm font-mono font-medium text-foreground">₹{(n < 3 ? installment : alert.totalOverdue - installment * 2).toLocaleString('en-IN')}</span>
                        </div>
                      ))}
                    </div>
                    <button className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                      Send Split Payment Offer
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Projection Chart */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-xl p-4 md:p-5">
        <h3 className="text-sm font-semibold text-foreground mb-1 font-serif">Budget Projection</h3>
        <p className="text-xs text-muted-foreground mb-4">Based on 4% inflation & 6% utility growth</p>
        <div className="h-56 md:h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={projectionData} barGap={2}>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(30, 10%, 55%)' }} axisLine={false} tickLine={false} angle={-20} textAnchor="end" height={50} />
              <YAxis tick={{ fontSize: 10, fill: 'hsl(30, 10%, 55%)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000)}k`} />
              <Tooltip contentStyle={{ background: 'hsl(30, 6%, 12%)', border: '1px solid hsl(30, 6%, 20%)', borderRadius: '8px', fontSize: '11px', color: 'hsl(40, 20%, 90%)' }} formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
              <Bar dataKey="collections" radius={[4, 4, 0, 0]}>
                {projectionData.map((entry, i) => (
                  <Cell key={i} fill={entry.projected ? 'hsl(var(--primary) / 0.4)' : 'hsl(var(--primary))'} stroke={entry.projected ? 'hsl(var(--primary))' : 'none'} strokeWidth={entry.projected ? 1 : 0} strokeDasharray={entry.projected ? '4 2' : 'none'} />
                ))}
              </Bar>
              <Bar dataKey="expenses" radius={[4, 4, 0, 0]}>
                {projectionData.map((entry, i) => (
                  <Cell key={i} fill={entry.projected ? 'hsl(var(--accent) / 0.4)' : 'hsl(var(--accent))'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid sm:grid-cols-3 gap-3">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase">Projected Revenue</span>
          </div>
          <p className="text-xl font-bold text-foreground font-mono">₹{projectedCollections.toLocaleString('en-IN')}</p>
          <p className="text-xs text-success mt-1">↑ 4% from last month</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-accent" />
            <span className="text-xs font-medium text-muted-foreground uppercase">Delinquency Rate</span>
          </div>
          <p className="text-xl font-bold text-foreground font-mono">{delinquencyRate.toFixed(0)}%</p>
          <p className="text-xs text-accent mt-1">{delinquentMembers.length} members with overdue</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-destructive" />
            <span className="text-xs font-medium text-muted-foreground uppercase">Utility Forecast</span>
          </div>
          <p className="text-xl font-bold text-foreground font-mono">₹{projectedUtilities.toLocaleString('en-IN')}</p>
          <p className="text-xs text-destructive mt-1">↑ 6% inflation projected</p>
        </motion.div>
      </div>

      {/* Proactive Plans */}
      {delinquentMembers.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card rounded-xl p-4 md:p-5">
          <h3 className="text-sm font-semibold text-foreground mb-1 font-serif">AI Suggestions</h3>
          <p className="text-xs text-muted-foreground mb-4">Click to take action</p>
          <div className="space-y-3">
            {delinquentMembers.map(member => {
              const overdueTxns = societyTxns.filter(t => t.memberId === member.id && t.status === 'overdue');
              const totalOverdue = overdueTxns.reduce((s, t) => s + t.amount, 0);
              return (
                <div key={member.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-3 rounded-lg bg-secondary/50 border border-border gap-3">
                  <div>
                    <p className="text-sm font-medium text-foreground">{member.name} <span className="text-muted-foreground font-mono text-xs">({member.unit})</span></p>
                    <p className="text-xs text-destructive">₹{totalOverdue.toLocaleString('en-IN')} overdue across {overdueTxns.length} invoice(s)</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setSplitOpen(member.id)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                      <Split className="w-3.5 h-3.5" /> Split Payment
                    </button>
                    <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-success/10 text-success text-xs font-medium hover:bg-success/20 transition-colors">
                      <Clock className="w-3.5 h-3.5" /> Early-Bird
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
