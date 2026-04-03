import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSociety } from '@/context/SocietyContext';
import { members, transactions, achievements } from '@/data/mockData';
import EmotionAvatar from '@/components/EmotionAvatar';
import { Search, ChevronRight, X, Send, Download } from 'lucide-react';

export default function Members() {
  const { currentSociety } = useSociety();
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const societyMembers = members
    .filter(m => m.societyId === currentSociety.id)
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()) || m.unit.toLowerCase().includes(search.toLowerCase()));

  const selectedMember = members.find(m => m.id === selectedId);
  const memberTxns = selectedId ? transactions.filter(t => t.memberId === selectedId && t.societyId === currentSociety.id) : [];

  const statusColors: Record<string, string> = {
    paid: 'text-success bg-success/10',
    pending: 'text-primary bg-primary/10',
    overdue: 'text-destructive bg-destructive/10',
  };

  const totalPaid = memberTxns.filter(t => t.status === 'paid').reduce((s, t) => s + t.amount, 0);
  const totalDue = memberTxns.filter(t => t.status !== 'paid').reduce((s, t) => s + t.amount, 0);

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-serif">Member Portal</h2>
        <p className="text-sm text-muted-foreground mt-1">Strict data isolation per member · Swipe to send reminder</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members..."
          className="w-full pl-9 pr-4 py-2.5 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {societyMembers.map((member, i) => {
          const mTxns = transactions.filter(t => t.memberId === member.id && t.societyId === currentSociety.id);
          const due = mTxns.filter(t => t.status !== 'paid').reduce((s, t) => s + t.amount, 0);
          const paid = mTxns.filter(t => t.status === 'paid').reduce((s, t) => s + t.amount, 0);
          const total = paid + due;
          const pct = total > 0 ? (paid / total) * 100 : 100;

          return (
            <motion.button
              key={member.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => setSelectedId(member.id)}
              className="glass-card rounded-xl p-4 text-left hover:border-primary/30 transition-colors group"
            >
              <div className="flex items-center justify-between mb-3">
                <EmotionAvatar memberId={member.id} size="sm" />
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-sm font-semibold text-foreground">{member.name}</p>
              <p className="text-xs text-muted-foreground font-mono">Unit {member.unit}</p>
              {/* Liquid Progress bar */}
              <div className="mt-3">
                <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                  <span>Paid: ₹{paid.toLocaleString('en-IN')}</span>
                  <span>Due: ₹{due.toLocaleString('en-IN')}</span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.6, delay: i * 0.05 }}
                    className="h-full liquid-progress"
                  />
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Member Detail Panel */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4"
            onClick={() => setSelectedId(null)}>
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onClick={e => e.stopPropagation()}
              className="w-full md:max-w-lg bg-card border border-border rounded-t-2xl md:rounded-2xl max-h-[85vh] overflow-y-auto">
              <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <EmotionAvatar memberId={selectedMember.id} size="md" />
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-lg bg-primary/10 text-primary" title="Send Reminder">
                    <Send className="w-4 h-4" />
                  </button>
                  <button onClick={() => setSelectedId(null)} className="p-2 text-muted-foreground hover:text-foreground">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-foreground font-serif">{selectedMember.name}</h3>
                <p className="text-sm text-muted-foreground font-mono">Unit {selectedMember.unit} · {selectedMember.email}</p>

                {/* Achievement Badges */}
                <div className="flex gap-2 mt-3 flex-wrap">
                  {achievements.slice(0, 2).map(ach => (
                    <span key={ach.id} className="text-[10px] px-2 py-1 rounded-full bg-primary/10 text-primary font-medium">
                      {ach.emoji} {ach.label}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                  <div className="bg-success/10 rounded-lg p-3">
                    <p className="text-[10px] text-muted-foreground uppercase">Total Paid</p>
                    <p className="text-lg font-bold text-success font-mono">₹{totalPaid.toLocaleString('en-IN')}</p>
                  </div>
                  <div className="bg-destructive/10 rounded-lg p-3">
                    <p className="text-[10px] text-muted-foreground uppercase">Outstanding</p>
                    <p className="text-lg font-bold text-destructive font-mono">₹{totalDue.toLocaleString('en-IN')}</p>
                  </div>
                </div>

                {/* Progress */}
                <div className="mt-4">
                  <div className="flex justify-between text-[10px] text-muted-foreground mb-1">
                    <span>Payment Progress</span>
                    <span>{totalPaid + totalDue > 0 ? Math.round((totalPaid / (totalPaid + totalDue)) * 100) : 100}%</span>
                  </div>
                  <div className="h-2.5 bg-secondary rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${totalPaid + totalDue > 0 ? (totalPaid / (totalPaid + totalDue)) * 100 : 100}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full liquid-progress"
                    />
                  </div>
                </div>

                <h4 className="text-sm font-semibold text-foreground mt-5 mb-3 font-serif">Transaction History</h4>
                <div className="space-y-2">
                  {memberTxns.map(txn => (
                    <div key={txn.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm text-foreground">{txn.description}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">
                          Due: {new Date(txn.dueDate).toLocaleDateString('en-IN')}
                          {txn.paidDate && ` · Paid: ${new Date(txn.paidDate).toLocaleDateString('en-IN')}`}
                        </p>
                      </div>
                      <div className="text-right flex items-center gap-2">
                        <div>
                          <p className="text-sm font-mono font-medium text-foreground">₹{txn.amount.toLocaleString('en-IN')}</p>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusColors[txn.status]}`}>{txn.status}</span>
                        </div>
                        <button className="p-1 rounded text-muted-foreground hover:text-primary" title="Download Invoice">
                          <Download className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
