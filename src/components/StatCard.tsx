import React from 'react';
import { motion } from 'framer-motion';

interface StatCardProps {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  trend?: { value: string; positive: boolean };
  variant?: 'default' | 'gold' | 'accent' | 'success';
  children?: React.ReactNode;
}

const variantStyles = {
  default: 'glow-border bg-card',
  gold: 'border border-primary/20 bg-gradient-to-br from-primary/10 to-card',
  accent: 'border border-accent/20 bg-gradient-to-br from-accent/10 to-card',
  success: 'border border-success/20 bg-gradient-to-br from-success/10 to-card',
};

export default function StatCard({ title, value, subtitle, icon, trend, variant = 'default', children }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={`rounded-xl p-4 md:p-5 ${variantStyles[variant]}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{title}</span>
        <div className="text-muted-foreground">{icon}</div>
      </div>
      {children || <p className="text-2xl md:text-3xl font-bold text-foreground tracking-tight">{value}</p>}
      <div className="flex items-center gap-2 mt-1">
        {subtitle && <span className="text-xs text-muted-foreground">{subtitle}</span>}
        {trend && (
          <span className={`text-xs font-medium ${trend.positive ? 'text-success' : 'text-destructive'}`}>
            {trend.positive ? '↑' : '↓'} {trend.value}
          </span>
        )}
      </div>
    </motion.div>
  );
}

