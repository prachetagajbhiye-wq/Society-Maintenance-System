import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, FileText, Users, TrendingUp, Clock,
  Menu, X, ChevronDown, Building2, Wifi, WifiOff, Zap, Shield, Command
} from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/invoices', icon: FileText, label: 'Invoices' },
  { to: '/members', icon: Users, label: 'Members' },
  { to: '/predictions', icon: TrendingUp, label: 'Predictions' },
  { to: '/audit', icon: Clock, label: 'Audit Log' },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [societyOpen, setSocietyOpen] = useState(false);
  const { currentSociety, setSociety, allSocieties, copilotMode, setCopilotMode, isOffline } = useSociety();

  return (
    <div className="flex min-h-screen bg-background grain-texture">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-border bg-sidebar fixed h-full z-30">
        <div className="p-5 border-b border-border">
          <h1 className="text-xl font-bold text-gradient-primary tracking-tight font-serif">GroupPay</h1>
          <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-widest">Ledger of the Commons</p>
        </div>

        {/* Society Switcher */}
        <div className="px-3 py-3">
          <button onClick={() => setSocietyOpen(!societyOpen)} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors text-sm">
            <Building2 className="w-4 h-4 text-primary" />
            <span className="flex-1 text-left truncate text-foreground">{currentSociety.name}</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${societyOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {societyOpen && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <div className="mt-1 space-y-0.5">
                  {allSocieties.map(s => (
                    <button key={s.id} onClick={() => { setSociety(s.id); setSocietyOpen(false); }}
                      className={`w-full text-left px-3 py-2 text-sm rounded-md transition-colors ${s.id === currentSociety.id ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                      <span>{s.name}</span>
                      <span className="text-[10px] text-muted-foreground ml-2">{s.themeLabel}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
              <item.icon className="w-4 h-4" />
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/breach"
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-destructive/10 text-destructive' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
            <Shield className="w-4 h-4" />
            Data Isolation
          </NavLink>
        </nav>

        {/* Copilot Toggle + Offline + Cmd K */}
        <div className="px-3 py-2 space-y-2 border-t border-border">
          <button onClick={() => setCopilotMode(!copilotMode)}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${copilotMode ? 'bg-primary/10 text-primary' : 'bg-secondary/50 text-muted-foreground hover:text-foreground'}`}>
            <Zap className="w-3.5 h-3.5" />
            Copilot {copilotMode ? 'ON' : 'OFF'}
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 text-[10px]">
            {isOffline ? <WifiOff className="w-3 h-3 text-destructive" /> : <Wifi className="w-3 h-3 text-success" />}
            <span className={isOffline ? 'text-destructive' : 'text-muted-foreground'}>{isOffline ? 'Offline' : 'Online'}</span>
            <span className="ml-auto text-muted-foreground">⌘K</span>
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm">👤</div>
            <div>
              <p className="text-sm font-medium text-foreground">Admin</p>
              <p className="text-xs text-muted-foreground">Treasurer</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-background/95 backdrop-blur border-b border-border">
        <div className="flex items-center justify-between px-4 h-14">
          <h1 className="text-lg font-bold text-gradient-primary font-serif">GroupPay</h1>
          <div className="flex items-center gap-2">
            {isOffline && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px]">
                <WifiOff className="w-3 h-3" /> Offline
              </span>
            )}
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-foreground">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="md:hidden fixed inset-0 z-30 bg-background/95 backdrop-blur-md pt-14">
            <div className="px-4 py-3 border-b border-border">
              <select value={currentSociety.id} onChange={e => setSociety(e.target.value)}
                className="w-full bg-secondary text-foreground px-3 py-2 rounded-lg text-sm border border-border">
                {allSocieties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            <nav className="px-4 py-3 space-y-1">
              {navItems.map(item => (
                <NavLink key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                  className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  <item.icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              ))}
              <NavLink to="/breach" onClick={() => setMobileOpen(false)}
                className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${isActive ? 'bg-destructive/10 text-destructive' : 'text-muted-foreground hover:text-foreground'}`}>
                <Shield className="w-5 h-5" />
                Data Isolation
              </NavLink>
            </nav>
            <div className="px-4 py-3 border-t border-border">
              <button onClick={() => { setCopilotMode(!copilotMode); }}
                className={`w-full flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium ${copilotMode ? 'bg-primary/10 text-primary' : 'text-muted-foreground'}`}>
                <Zap className="w-5 h-5" /> Copilot Mode {copilotMode ? 'ON' : 'OFF'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 pt-14 md:pt-0 relative z-[2]">
        <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur border-t border-border">
        <div className="flex justify-around py-2">
          {navItems.slice(0, 5).map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] font-medium transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
              <item.icon className="w-5 h-5" />
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
