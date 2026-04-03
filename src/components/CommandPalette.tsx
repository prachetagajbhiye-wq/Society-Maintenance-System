import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Users, TrendingUp, Clock, LayoutDashboard, X, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const commands = [
  { id: 'dash', label: 'Go to Dashboard', icon: LayoutDashboard, action: '/' },
  { id: 'inv', label: 'View Invoices', icon: FileText, action: '/invoices' },
  { id: 'mem', label: 'Member Portal', icon: Users, action: '/members' },
  { id: 'pred', label: 'Predictions', icon: TrendingUp, action: '/predictions' },
  { id: 'audit', label: 'Audit Timeline', icon: Clock, action: '/audit' },
  { id: 'breach', label: 'Data Breach Simulation', icon: Shield, action: '/breach' },
];

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(v => !v);
        setQuery('');
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const filtered = commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

  const exec = (cmd: typeof commands[0]) => {
    setOpen(false);
    navigate(cmd.action);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-md flex items-start justify-center pt-[15vh]"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            onClick={e => e.stopPropagation()}
            className="w-full max-w-md mx-4 glass-card rounded-2xl border border-border overflow-hidden shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
              <Search className="w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Type a command..."
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                autoFocus
              />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono">ESC</kbd>
            </div>
            <div className="max-h-64 overflow-y-auto py-2">
              {filtered.map(cmd => (
                <button
                  key={cmd.id}
                  onClick={() => exec(cmd)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <cmd.icon className="w-4 h-4 text-muted-foreground" />
                  {cmd.label}
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="px-4 py-6 text-sm text-muted-foreground text-center">No commands found</p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
