import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  IndianRupee,
  Users,
  AlertTriangle,
  CheckCircle2
} from "lucide-react";

import { useSociety } from "@/context/SocietyContext";
import {
  transactions,
  members,
  auditLogs,
  historicalBudget,
  getHealthScore
} from "@/data/mockData";

import StatCard from "@/components/StatCard";
import HealthScoreRing from "@/components/HealthScoreRing";
import CopilotBanner from "@/components/CopilotBanner";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import confetti from "canvas-confetti";

/* ---------- AI FORECAST ENGINE (10 MONTH FORECAST) ---------- */

function generatePrediction(history: any[]) {
  if (!history.length) return history;

  const months = [
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
    "Jan"
  ];

  const last = history[history.length - 1];

  let collections = last.collections;
  let expenses = last.expenses;

  const avgGrowthCollections =
    history.reduce((a, b, i) => {
      if (i === 0) return a;
      return a + (b.collections - history[i - 1].collections);
    }, 0) / (history.length - 1);

  const avgGrowthExpenses =
    history.reduce((a, b, i) => {
      if (i === 0) return a;
      return a + (b.expenses - history[i - 1].expenses);
    }, 0) / (history.length - 1);

  const forecast = months.map((m) => {
    collections = Math.round(collections + avgGrowthCollections * 0.9);
    expenses = Math.round(expenses + avgGrowthExpenses * 0.9);

    return {
      month: m,
      collections,
      expenses,
      predicted: true
    };
  });

  return [...history, ...forecast];
}

/* ---------- NUMBER ANIMATION ---------- */

function AnimatedNumber({
  value,
  prefix = ""
}: {
  value: number;
  prefix?: string;
}) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 900;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      setDisplay(Math.floor(progress * value));

      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [value]);

  return (
    <span>
      {prefix}
      {display.toLocaleString("en-IN")}
    </span>
  );
}

/* ---------- TOOLTIP ---------- */

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload) return null;

  return (
    <div className="bg-white shadow-xl rounded-lg border p-3 text-xs">
      <p className="font-semibold mb-1">{label}</p>

      <p className="text-blue-600">
        Collections: ₹{payload[0].value.toLocaleString("en-IN")}
      </p>

      <p className="text-red-500">
        Expenses: ₹{payload[1].value.toLocaleString("en-IN")}
      </p>
    </div>
  );
};

/* ---------- DASHBOARD ---------- */

export default function Dashboard() {
  const { currentSociety } = useSociety();

  const societyTxns = transactions.filter(
    (t) => t.societyId === currentSociety.id
  );

  const societyMembers = members.filter(
    (m) => m.societyId === currentSociety.id
  );

  const totalCollected = societyTxns
    .filter((t) => t.status === "paid")
    .reduce((s, t) => s + t.amount, 0);

  const totalPending = societyTxns
    .filter((t) => t.status === "pending" || t.status === "overdue")
    .reduce((s, t) => s + t.amount, 0);

  const overdueCount = societyTxns.filter(
    (t) => t.status === "overdue"
  ).length;

  const paidCount = societyTxns.filter(
    (t) => t.status === "paid"
  ).length;

  const healthScore = getHealthScore(currentSociety.id);

  const collectionRate =
    societyTxns.length > 0
      ? Math.round((paidCount / societyTxns.length) * 100)
      : 100;

  useEffect(() => {
    if (collectionRate === 100 && societyTxns.length > 0) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.3 }
      });
    }
  }, [collectionRate]);

  const chartData = useMemo(
    () => generatePrediction(historicalBudget),
    []
  );

  return (
    <div className="space-y-6 pb-20 md:pb-6">

      {/* HEADER */}

      <div>
        <h2 className="text-3xl font-bold font-serif">
          {currentSociety.name}
        </h2>

        <p className="text-sm text-muted-foreground">
          {currentSociety.address}
        </p>
      </div>

      <CopilotBanner />

      {/* STATS */}

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="col-span-2 lg:col-span-1 glass-card rounded-xl p-4 flex flex-col items-center"
        >
          <HealthScoreRing score={healthScore} size={100} />

          <p className="text-xs text-muted-foreground mt-2 uppercase tracking-wider">
            Financial Health
          </p>
        </motion.div>

        <StatCard
          title="Collected"
          value=""
          icon={<IndianRupee className="w-4 h-4" />}
          variant="gold"
        >
          <span className="text-2xl font-bold font-mono">
            <AnimatedNumber value={totalCollected} prefix="₹" />
          </span>
        </StatCard>

        <StatCard
          title="Pending"
          value=""
          subtitle={`${overdueCount} overdue`}
          icon={<AlertTriangle className="w-4 h-4" />}
          variant="accent"
        >
          <span className="text-2xl font-bold font-mono">
            <AnimatedNumber value={totalPending} prefix="₹" />
          </span>
        </StatCard>

        <StatCard
          title="Members"
          value={societyMembers.length.toString()}
          subtitle={`of ${currentSociety.totalUnits}`}
          icon={<Users className="w-4 h-4" />}
        />

        <StatCard
          title="Paid"
          value={`${paidCount}/${societyTxns.length}`}
          subtitle="Transactions"
          icon={<CheckCircle2 className="w-4 h-4" />}
          variant="success"
        />
      </div>

      {/* AI FORECAST CHART */}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-xl p-6"
      >
        <h3 className="text-sm font-semibold mb-5 font-serif">
          AI Financial Forecast (Next 10 Months)
        </h3>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">

            <AreaChart data={chartData}>

              <defs>

                <linearGradient
                  id="collectionGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.7} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>

                <linearGradient
                  id="expenseGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.6} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>

              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#e5e7eb"
                vertical={false}
              />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tickFormatter={(v) => `₹${v / 1000}k`}
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12 }}
              />

              <Tooltip content={<CustomTooltip />} />

              <Area
                type="monotone"
                dataKey="collections"
                stroke="#2563eb"
                strokeWidth={4}
                fill="url(#collectionGradient)"
                animationDuration={1500}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />

              <Area
                type="monotone"
                dataKey="expenses"
                stroke="#ef4444"
                strokeWidth={3}
                strokeDasharray="6 4"
                fill="url(#expenseGradient)"
                animationDuration={1500}
                dot={{ r: 3 }}
                activeDot={{ r: 6 }}
              />

            </AreaChart>

          </ResponsiveContainer>
        </div>
      </motion.div>

    </div>
  );
}