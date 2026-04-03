import React, { useState } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, PanInfo } from 'framer-motion';
import { FileText, Download, Search, Check, Share2, Eye } from 'lucide-react';
import { useSociety } from '@/context/SocietyContext';
import { transactions, societies } from '@/data/mockData';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function generateInvoicePDF(txn: typeof transactions[0]) {
  const doc = new jsPDF();
  const society = societies.find(s => s.id === txn.societyId);

  doc.setFillColor(30, 27, 24);
  doc.rect(0, 0, 210, 40, 'F');
  doc.setFillColor(218, 165, 32);
  doc.rect(0, 38, 210, 2, 'F');

  doc.setTextColor(218, 165, 32);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('INVOICE', 20, 25);

  doc.setTextColor(180, 170, 155);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`#${txn.id.toUpperCase()}`, 20, 32);

  doc.setTextColor(220, 215, 205);
  doc.setFontSize(10);
  doc.text(society?.name || '', 190, 20, { align: 'right' });
  doc.setFontSize(8);
  doc.text(society?.address || '', 190, 26, { align: 'right' });

  // Watermark
  doc.setTextColor(240, 237, 230);
  doc.setFontSize(50);
  doc.setFont('helvetica', 'bold');
  doc.text('GROUPPAY', 105, 150, { align: 'center', angle: 45 });

  const y = 55;
  doc.setTextColor(140, 130, 115);
  doc.setFontSize(8);
  doc.text('BILLED TO', 20, y);
  doc.setTextColor(50, 45, 40);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text(txn.memberName, 20, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(100, 95, 85);
  doc.text(`Unit: ${txn.unit}`, 20, y + 14);

  doc.setTextColor(140, 130, 115);
  doc.setFontSize(8);
  doc.text('INVOICE DATE', 130, y);
  doc.setTextColor(50, 45, 40);
  doc.setFontSize(9);
  doc.text(new Date(txn.dueDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' }), 130, y + 7);
  doc.text('STATUS', 130, y + 18);
  doc.setFont('helvetica', 'bold');
  if (txn.status === 'paid') { doc.setTextColor(34, 139, 34); doc.text('PAID', 130, y + 25); }
  else if (txn.status === 'overdue') { doc.setTextColor(220, 53, 69); doc.text('OVERDUE', 130, y + 25); }
  else { doc.setTextColor(218, 165, 32); doc.text('PENDING', 130, y + 25); }

  // GST Mock
  doc.setTextColor(140, 130, 115);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('GSTIN: 27AABCS1429B1ZB (Mock)', 20, y + 28);

  autoTable(doc, {
    startY: y + 38,
    head: [['Description', 'HSN/SAC', 'Qty', 'Rate', 'GST (18%)', 'Amount']],
    body: [
      [txn.description, '9972', '1', `₹${Math.round(txn.amount / 1.18).toLocaleString('en-IN')}`, `₹${Math.round(txn.amount - txn.amount / 1.18).toLocaleString('en-IN')}`, `₹${txn.amount.toLocaleString('en-IN')}`],
    ],
    headStyles: { fillColor: [30, 27, 24], textColor: [218, 165, 32], fontSize: 8, fontStyle: 'bold' },
    bodyStyles: { textColor: [50, 45, 40], fontSize: 9 },
    alternateRowStyles: { fillColor: [248, 245, 240] },
    theme: 'grid',
    styles: { cellPadding: 5, lineColor: [220, 215, 205], lineWidth: 0.3 },
    columnStyles: { 4: { halign: 'right' }, 5: { halign: 'right', fontStyle: 'bold' } },
  });

  const finalY = (doc as any).lastAutoTable.finalY + 10;
  doc.setFillColor(30, 27, 24);
  doc.roundedRect(120, finalY, 70, 20, 3, 3, 'F');
  doc.setTextColor(140, 130, 115);
  doc.setFontSize(8);
  doc.text('TOTAL DUE', 128, finalY + 8);
  doc.setTextColor(218, 165, 32);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text(`₹${txn.amount.toLocaleString('en-IN')}`, 182, finalY + 15, { align: 'right' });

  // QR Code Mock
  doc.setFillColor(30, 27, 24);
  doc.roundedRect(20, finalY, 30, 30, 2, 2, 'F');
  doc.setTextColor(218, 165, 32);
  doc.setFontSize(6);
  doc.text('SCAN TO PAY', 35, finalY + 10, { align: 'center' });
  doc.setFontSize(16);
  doc.text('📱', 31, finalY + 22);

  doc.setDrawColor(220, 215, 205);
  doc.line(20, 265, 190, 265);
  doc.setTextColor(160, 155, 145);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'normal');
  doc.text('This is a computer-generated invoice. No signature required.', 105, 272, { align: 'center' });
  doc.text(`Generated via GroupPay · ${new Date().toLocaleDateString('en-IN')}`, 105, 277, { align: 'center' });

  if (txn.paidDate) {
    doc.setTextColor(34, 139, 34);
    doc.setFontSize(8);
    doc.text(`Payment received on ${new Date(txn.paidDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, 20, finalY + 38);
  }

  doc.save(`GroupPay_Invoice_${txn.id}.pdf`);
}

const stages = ['created', 'sent', 'viewed', 'paid'] as const;

function InvoiceTimeline({ stage }: { stage: string }) {
  const idx = stages.indexOf(stage as any);
  return (
    <div className="flex items-center gap-0.5 mt-2">
      {stages.map((s, i) => (
        <React.Fragment key={s}>
          <div className={`w-1.5 h-1.5 rounded-full ${i <= idx ? 'bg-primary' : 'bg-secondary'}`} />
          {i < stages.length - 1 && <div className={`w-4 h-px ${i < idx ? 'bg-primary' : 'bg-secondary'}`} />}
        </React.Fragment>
      ))}
      <span className="text-[9px] text-muted-foreground ml-1 capitalize">{stage}</span>
    </div>
  );
}

function SwipeableInvoice({ txn, i, onPay }: { txn: typeof transactions[0]; i: number; onPay: (id: string) => void }) {
  const x = useMotionValue(0);
  const bg = useTransform(x, [-120, 0], ['hsl(142, 70%, 45%)', 'transparent']);
  const [stamped, setStamped] = useState(false);

  const handleDragEnd = (_: any, info: PanInfo) => {
    if (info.offset.x < -80 && txn.status !== 'paid') {
      onPay(txn.id);
      setStamped(true);
      setTimeout(() => setStamped(false), 2000);
    }
  };

  const statusColors: Record<string, string> = {
    paid: 'text-success bg-success/10',
    pending: 'text-primary bg-primary/10',
    overdue: 'text-destructive bg-destructive/10',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.03 }}
      className="relative overflow-hidden rounded-xl"
    >
      {/* Swipe background */}
      <motion.div style={{ backgroundColor: bg }} className="absolute inset-0 flex items-center justify-end pr-6 rounded-xl">
        <Check className="w-6 h-6 text-primary-foreground" />
      </motion.div>

      <motion.div
        drag="x"
        dragConstraints={{ left: -120, right: 0 }}
        dragElastic={0.1}
        onDragEnd={handleDragEnd}
        style={{ x }}
        className="glass-card rounded-xl p-4 flex items-center justify-between gap-3 relative cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4 text-primary" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{txn.memberName}</p>
            <p className="text-xs text-muted-foreground">{txn.description}</p>
            <p className="text-[10px] text-muted-foreground font-mono mt-0.5">Unit {txn.unit} · Due: {new Date(txn.dueDate).toLocaleDateString('en-IN')}</p>
            <InvoiceTimeline stage={txn.invoiceStage || 'created'} />
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <p className="text-sm font-mono font-semibold text-foreground">₹{txn.amount.toLocaleString('en-IN')}</p>
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${statusColors[txn.status]}`}>{txn.status}</span>
          </div>
          <div className="flex flex-col gap-1">
            <button onClick={() => generateInvoicePDF(txn)} className="p-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary transition-colors" title="Download PDF">
              <Download className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 rounded-lg bg-success/10 hover:bg-success/20 text-success transition-colors" title="Share">
              <Share2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* PAID Stamp */}
        <AnimatePresence>
          {stamped && (
            <motion.div
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.div
                className="text-4xl font-bold text-success/60 border-4 border-success/40 rounded-lg px-4 py-1 font-serif"
                initial={{ scale: 3, rotate: -20, opacity: 0 }}
                animate={{ scale: 1, rotate: -12, opacity: 1 }}
                transition={{ type: 'spring', damping: 10 }}
              >
                PAID
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}

export default function Invoices() {
  const { currentSociety } = useSociety();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('all');
  const [paidIds, setPaidIds] = useState<Set<string>>(new Set());

  const societyTxns = transactions
    .filter(t => t.societyId === currentSociety.id)
    .filter(t => filter === 'all' || t.status === filter)
    .filter(t => t.memberName.toLowerCase().includes(search.toLowerCase()) || t.unit.toLowerCase().includes(search.toLowerCase()));

  const handlePay = (id: string) => {
    setPaidIds(prev => new Set(prev).add(id));
  };

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground font-serif">Invoice Engine</h2>
        <p className="text-sm text-muted-foreground mt-1">Swipe left to mark as paid · Download professional PDFs</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or unit..."
            className="w-full pl-9 pr-4 py-2.5 bg-secondary border border-border rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="flex gap-2">
          {['all', 'paid', 'pending', 'overdue'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-2 rounded-lg text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {societyTxns.map((txn, i) => (
          <SwipeableInvoice key={txn.id} txn={txn} i={i} onPay={handlePay} />
        ))}
      </div>

      {societyTxns.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No invoices found</p>
        </div>
      )}
    </div>
  );
}
