import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { IndianRupee, Users, AlertTriangle, CheckCircle2, ArrowRight, Trophy, Calendar } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';
import { transactions, members, auditLogs, historicalBudget, getHealthScore, achievements } from '@/data/mockData';
import StatCard from '@/components/StatCard';
import HealthScoreRing from '@/components/HealthScoreRing';
import CopilotBanner from '@/components/CopilotBanner';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';

function AnimatedNumber({ value, prefix = '' }: { value: number; prefix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const duration = 800;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      setDisplay(Math.round(t * value));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return <span>{prefix}{display.toLocaleString('en-IN')}</span>;
}

export default function Dashboard() {
  const { currentSociety } = useSociety();
  const navigate = useNavigate();
  const societyTxns = transactions.filter(t => t.societyId === currentSociety.id);
  const societyMembers = members.filter(m => m.societyId === currentSociety.id);
  const societyLogs = auditLogs.filter(l => l.societyId === currentSociety.id);

  const totalCollected = societyTxns.filter(t => t.status === 'paid').reduce((s, t) => s + t.amount, 0);
  const totalPending = societyTxns.filter(t => t.status === 'pending' || t.status === 'overdue').reduce((s, t) => s + t.amount, 0);
  const overdueCount = societyTxns.filter(t => t.status === 'overdue').length;
  const paidCount = societyTxns.filter(t => t.status === 'paid').length;
  const healthScore = getHealthScore(currentSociety.id);
  const collectionRate = societyTxns.length > 0 ? Math.round((paidCount / societyTxns.length) * 100) : 100;

  // Confetti when 100%
  useEffect(() => {
    if (collectionRate === 100 && societyTxns.length > 0) {
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.3 } });
    }
  }, [collectionRate, currentSociety.id]);

  // Payment heatmap data (last 30 days)
  const heatmapDays = Array.from({ length: 28 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 27 + i);
    const dateStr = d.toISOString().slice(0, 10);
    const count = societyTxns.filter(t => t.paidDate === dateStr).length;
    return { date: d, count };
  });

  const statusColors: Record<string, string> = {
    paid: 'text-success bg-success/10',
    pending: 'text-primary bg-primary/10',
    overdue: 'text-destructive bg-destructive/10',
  };
  const actionColors: Record<string, string> = {
    PAYMENT_RECORDED: 'bg-success',
    INVOICE_GENERATED: 'bg-primary',
    PENALTY_APPLIED: 'bg-destructive',
    MEMBER_ADDED: 'bg-chart-5',
    BUDGET_UPDATED: 'bg-accent',
  };

  // Insights
  const lastMonthCollections = historicalBudget[historicalBudget.length - 1]?.collections || 0;
  const changePercent = lastMonthCollections > 0 ? Math.round(((totalCollected - lastMonthCollections) / lastMonthCollections) * 100) : 0;

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground font-serif">{currentSociety.name}</h2>
          <p className="text-sm text-muted-foreground mt-1">{currentSociety.address}</p>
        </div>
      </div>

      {/* Copilot Banner */}
      <CopilotBanner />

      {/* Health Score + Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {/* Health Score */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="col-span-2 lg:col-span-1 glass-card rounded-xl p-4 flex flex-col items-center justify-center"
        >
          <HealthScoreRing score={healthScore} size={100} />
          <p className="text-[10px] text-muted-foreground mt-2 uppercase tracking-wider">Financial Health</p>
        </motion.div>

        <StatCard title="Collected" value="" icon={<IndianRupee className="w-4 h-4" />} variant="gold" trend={{ value: '12%', positive: true }}>
          <span className="text-2xl md:text-3xl font-bold text-foreground tracking-tight font-mono">
            <AnimatedNumber value={totalCollected} prefix="₹" />
          </span>
        </StatCard>
        <StatCard title="Pending" value="" subtitle={`${overdueCount} overdue`} icon={<AlertTriangle className="w-4 h-4" />} variant="accent">
          <span className="text-2xl md:text-3xl font-bold text-foreground tracking-tight font-mono">
            <AnimatedNumber value={totalPending} prefix="₹" />
          </span>
        </StatCard>
        <StatCard title="Members" value={societyMembers.length.toString()} subtitle={`of ${currentSociety.totalUnits} units`} icon={<Users className="w-4 h-4" />} />
        <StatCard title="Paid" value={`${paidCount}/${societyTxns.length}`} subtitle="Transactions" icon={<CheckCircle2 className="w-4 h-4" />} variant="success" />
      </div>

      {/* Insight Banner */}
      <motion.div
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-card rounded-xl px-4 py-3 flex items-center gap-3"
      >
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
          <Trophy className="w-4 h-4 text-primary" />
        </div>
        <p className="text-xs text-muted-foreground flex-1">
          <span className="text-foreground font-medium">What changed:</span> Collections are {changePercent >= 0 ? 'up' : 'down'} {Math.abs(changePercent)}% vs last month. {overdueCount > 0 ? `${overdueCount} overdue invoice(s) need attention.` : 'All invoices cleared! 🎉'}
        </p>
      </motion.div>

      {/* Chart + Heatmap Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Collections Chart */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-2 glass-card rounded-xl p-4 md:p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-serif">Collection Trends</h3>
          <div className="h-48 md:h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historicalBudget}>
                <defs>
                  <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'hsl(30, 10%, 55%)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'hsl(30, 10%, 55%)' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v / 1000)}k`} />
                <Tooltip contentStyle={{ background: 'hsl(30, 6%, 12%)', border: '1px solid hsl(30, 6%, 20%)', borderRadius: '8px', fontSize: '12px', color: 'hsl(40, 20%, 90%)' }} formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, '']} />
                <Area type="monotone" dataKey="collections" stroke="hsl(var(--primary))" fill="url(#goldGrad)" strokeWidth={2} />
                <Area type="monotone" dataKey="expenses" stroke="hsl(var(--accent))" fill="none" strokeWidth={1.5} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-primary inline-block rounded" /> Collections</span>
            <span className="flex items-center gap-1.5"><span className="w-3 h-0.5 bg-accent inline-block rounded" /> Expenses</span>
          </div>
        </motion.div>

        {/* Payment Heatmap */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card rounded-xl p-4 md:p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground font-serif">Payment Heatmap</h3>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {['M','T','W','T','F','S','S'].map((d, i) => (
              <span key={i} className="text-[9px] text-muted-foreground text-center">{d}</span>
            ))}
            {heatmapDays.map((day, i) => (
              <div
                key={i}
                title={`${day.date.toLocaleDateString('en-IN')}: ${day.count} payments`}
                className={`aspect-square rounded-sm transition-colors ${
                  day.count >= 3 ? 'bg-primary' :
                  day.count === 2 ? 'bg-primary/60' :
                  day.count === 1 ? 'bg-primary/30' :
                  'bg-secondary'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3 text-[9px] text-muted-foreground">
            <span>Less</span>
            <div className="flex gap-0.5">
              <div className="w-3 h-3 rounded-sm bg-secondary" />
              <div className="w-3 h-3 rounded-sm bg-primary/30" />
              <div className="w-3 h-3 rounded-sm bg-primary/60" />
              <div className="w-3 h-3 rounded-sm bg-primary" />
            </div>
            <span>More</span>
          </div>
        </motion.div>
      </div>

      {/* Recent Activity + Achievements */}
      <div className="grid lg:grid-cols-5 gap-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-3 glass-card rounded-xl p-4 md:p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-foreground font-serif">Recent Activity</h3>
            <button onClick={() => navigate('/audit')} className="text-xs text-primary hover:underline flex items-center gap-1">View all <ArrowRight className="w-3 h-3" /></button>
          </div>
          <div className="space-y-3">
            {societyTxns.slice(0, 5).map((txn, i) => (
              <motion.div key={txn.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-mono text-muted-foreground shrink-0">{txn.unit}</div>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground truncate">{txn.memberName}</p>
                    <p className="text-xs text-muted-foreground">{txn.description}</p>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  <p className="text-sm font-mono font-medium text-foreground">₹{txn.amount.toLocaleString('en-IN')}</p>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusColors[txn.status]}`}>{txn.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Achievement Badges */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="lg:col-span-2 glass-card rounded-xl p-4 md:p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4 font-serif">Achievements</h3>
          <div className="grid grid-cols-2 gap-2">
            {achievements.map((ach, i) => (
              <motion.div
                key={ach.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="flex flex-col items-center p-3 rounded-xl bg-secondary/50 border border-border"
              >
                <span className="text-2xl mb-1">{ach.emoji}</span>
                <span className="text-[10px] font-semibold text-foreground text-center">{ach.label}</span>
                <span className="text-[9px] text-muted-foreground text-center mt-0.5">{ach.description}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Audit Timeline */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card rounded-xl p-4 md:p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4 font-serif">Audit Timeline</h3>
        <div className="space-y-0">
          {societyLogs.slice(0, 4).map((log, i) => (
            <div key={log.id} className="flex gap-3 py-2.5">
              <div className="flex flex-col items-center">
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${actionColors[log.action] || 'bg-muted-foreground'}`} />
                {i < 3 && <div className="w-px flex-1 bg-border mt-1" />}
              </div>
              <div className="min-w-0 pb-1">
                <p className="text-sm text-foreground">{log.details}</p>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">
                  {new Date(log.timestamp).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · {log.actor}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
