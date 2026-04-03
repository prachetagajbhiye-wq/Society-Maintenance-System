export interface Society {
  id: string;
  name: string;
  address: string;
  totalUnits: number;
  themeLabel: string;
}

export interface Member {
  id: string;
  societyId: string;
  name: string;
  unit: string;
  email: string;
  phone: string;
  avatarEmoji: string;
  joinedDate: string;
  status: 'active' | 'inactive';
}

export interface Transaction {
  id: string;
  societyId: string;
  memberId: string;
  memberName: string;
  unit: string;
  amount: number;
  type: 'maintenance' | 'water' | 'parking' | 'sinking_fund' | 'penalty';
  status: 'paid' | 'pending' | 'overdue';
  dueDate: string;
  paidDate?: string;
  description: string;
  invoiceStage?: 'created' | 'sent' | 'viewed' | 'paid';
}

export interface AuditLog {
  id: string;
  societyId: string;
  action: string;
  actor: string;
  target: string;
  timestamp: string;
  details: string;
  oldValue?: string;
  newValue?: string;
}

export const societies: Society[] = [
  { id: 's1', name: 'Sunrise Heights', address: '42 MG Road, Pune 411001', totalUnits: 48, themeLabel: 'Gold' },
  { id: 's2', name: 'Green Valley Residency', address: '15 Baner Road, Pune 411045', totalUnits: 72, themeLabel: 'Violet' },
  { id: 's3', name: 'Metro Park Towers', address: '8 FC Road, Pune 411004', totalUnits: 120, themeLabel: 'Teal' },
];

export const members: Member[] = [
  { id: 'm1', societyId: 's1', name: 'Arjun Mehta', unit: 'A-101', email: 'arjun@email.com', phone: '+91 98765 43210', avatarEmoji: '😊', joinedDate: '2022-03-15', status: 'active' },
  { id: 'm2', societyId: 's1', name: 'Priya Sharma', unit: 'A-202', email: 'priya@email.com', phone: '+91 98765 43211', avatarEmoji: '😄', joinedDate: '2021-06-01', status: 'active' },
  { id: 'm3', societyId: 's1', name: 'Rahul Patel', unit: 'B-301', email: 'rahul@email.com', phone: '+91 98765 43212', avatarEmoji: '😎', joinedDate: '2023-01-10', status: 'active' },
  { id: 'm4', societyId: 's1', name: 'Sneha Kapoor', unit: 'B-402', email: 'sneha@email.com', phone: '+91 98765 43213', avatarEmoji: '🤗', joinedDate: '2022-09-20', status: 'active' },
  { id: 'm5', societyId: 's1', name: 'Vikram Singh', unit: 'C-101', email: 'vikram@email.com', phone: '+91 98765 43214', avatarEmoji: '😐', joinedDate: '2023-05-01', status: 'active' },
  { id: 'm6', societyId: 's1', name: 'Anita Desai', unit: 'C-203', email: 'anita@email.com', phone: '+91 98765 43215', avatarEmoji: '😟', joinedDate: '2021-11-15', status: 'active' },
  { id: 'm7', societyId: 's2', name: 'Karan Joshi', unit: '101', email: 'karan@email.com', phone: '+91 98765 43216', avatarEmoji: '😊', joinedDate: '2022-01-01', status: 'active' },
  { id: 'm8', societyId: 's2', name: 'Deepa Nair', unit: '205', email: 'deepa@email.com', phone: '+91 98765 43217', avatarEmoji: '😄', joinedDate: '2022-04-15', status: 'active' },
  { id: 'm9', societyId: 's2', name: 'Sanjay Gupta', unit: '302', email: 'sanjay@email.com', phone: '+91 98765 43218', avatarEmoji: '😎', joinedDate: '2023-02-01', status: 'active' },
  { id: 'm10', societyId: 's3', name: 'Meera Iyer', unit: 'T1-501', email: 'meera@email.com', phone: '+91 98765 43219', avatarEmoji: '🌟', joinedDate: '2021-09-01', status: 'active' },
  { id: 'm11', societyId: 's3', name: 'Rohit Deshmukh', unit: 'T2-103', email: 'rohit@email.com', phone: '+91 98765 43220', avatarEmoji: '😊', joinedDate: '2022-07-10', status: 'active' },
];

const now = new Date();
const thisMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
const lastMonthStr = `${lastMonth.getFullYear()}-${String(lastMonth.getMonth() + 1).padStart(2, '0')}`;

export const transactions: Transaction[] = [
  { id: 't1', societyId: 's1', memberId: 'm1', memberName: 'Arjun Mehta', unit: 'A-101', amount: 5500, type: 'maintenance', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-03`, description: 'Monthly maintenance', invoiceStage: 'paid' },
  { id: 't2', societyId: 's1', memberId: 'm2', memberName: 'Priya Sharma', unit: 'A-202', amount: 5500, type: 'maintenance', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-04`, description: 'Monthly maintenance', invoiceStage: 'paid' },
  { id: 't3', societyId: 's1', memberId: 'm3', memberName: 'Rahul Patel', unit: 'B-301', amount: 5500, type: 'maintenance', status: 'pending', dueDate: `${thisMonth}-05`, description: 'Monthly maintenance', invoiceStage: 'viewed' },
  { id: 't4', societyId: 's1', memberId: 'm4', memberName: 'Sneha Kapoor', unit: 'B-402', amount: 5500, type: 'maintenance', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-02`, description: 'Monthly maintenance', invoiceStage: 'paid' },
  { id: 't5', societyId: 's1', memberId: 'm5', memberName: 'Vikram Singh', unit: 'C-101', amount: 5500, type: 'maintenance', status: 'overdue', dueDate: `${lastMonthStr}-05`, description: 'Monthly maintenance', invoiceStage: 'sent' },
  { id: 't6', societyId: 's1', memberId: 'm6', memberName: 'Anita Desai', unit: 'C-203', amount: 5500, type: 'maintenance', status: 'overdue', dueDate: `${lastMonthStr}-05`, description: 'Monthly maintenance', invoiceStage: 'sent' },
  { id: 't7', societyId: 's1', memberId: 'm1', memberName: 'Arjun Mehta', unit: 'A-101', amount: 1200, type: 'water', status: 'paid', dueDate: `${thisMonth}-10`, paidDate: `${thisMonth}-03`, description: 'Water charges', invoiceStage: 'paid' },
  { id: 't8', societyId: 's1', memberId: 'm1', memberName: 'Arjun Mehta', unit: 'A-101', amount: 2000, type: 'parking', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-03`, description: 'Parking', invoiceStage: 'paid' },
  { id: 't9', societyId: 's1', memberId: 'm5', memberName: 'Vikram Singh', unit: 'C-101', amount: 500, type: 'penalty', status: 'overdue', dueDate: `${lastMonthStr}-15`, description: 'Late payment penalty', invoiceStage: 'created' },
  { id: 't10', societyId: 's1', memberId: 'm6', memberName: 'Anita Desai', unit: 'C-203', amount: 500, type: 'penalty', status: 'overdue', dueDate: `${lastMonthStr}-15`, description: 'Late payment penalty', invoiceStage: 'created' },
  { id: 't11', societyId: 's2', memberId: 'm7', memberName: 'Karan Joshi', unit: '101', amount: 4800, type: 'maintenance', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-01`, description: 'Monthly maintenance', invoiceStage: 'paid' },
  { id: 't12', societyId: 's2', memberId: 'm8', memberName: 'Deepa Nair', unit: '205', amount: 4800, type: 'maintenance', status: 'pending', dueDate: `${thisMonth}-05`, description: 'Monthly maintenance', invoiceStage: 'sent' },
  { id: 't13', societyId: 's2', memberId: 'm9', memberName: 'Sanjay Gupta', unit: '302', amount: 4800, type: 'maintenance', status: 'overdue', dueDate: `${lastMonthStr}-05`, description: 'Monthly maintenance', invoiceStage: 'sent' },
  { id: 't14', societyId: 's3', memberId: 'm10', memberName: 'Meera Iyer', unit: 'T1-501', amount: 7200, type: 'maintenance', status: 'paid', dueDate: `${thisMonth}-05`, paidDate: `${thisMonth}-02`, description: 'Monthly maintenance', invoiceStage: 'paid' },
  { id: 't15', societyId: 's3', memberId: 'm11', memberName: 'Rohit Deshmukh', unit: 'T2-103', amount: 7200, type: 'maintenance', status: 'pending', dueDate: `${thisMonth}-05`, description: 'Monthly maintenance', invoiceStage: 'viewed' },
];

export const auditLogs: AuditLog[] = [
  { id: 'a1', societyId: 's1', action: 'PAYMENT_RECORDED', actor: 'System', target: 'Arjun Mehta (A-101)', timestamp: `${thisMonth}-03T10:30:00`, details: 'Payment of ₹5,500 recorded for maintenance', oldValue: 'pending', newValue: 'paid' },
  { id: 'a2', societyId: 's1', action: 'INVOICE_GENERATED', actor: 'Admin', target: 'All Members', timestamp: `${thisMonth}-01T09:00:00`, details: 'Monthly invoices generated for Apr 2026' },
  { id: 'a3', societyId: 's1', action: 'PENALTY_APPLIED', actor: 'System', target: 'Vikram Singh (C-101)', timestamp: `${lastMonthStr}-16T00:00:00`, details: 'Late payment penalty of ₹500 applied', oldValue: '₹0', newValue: '₹500' },
  { id: 'a4', societyId: 's1', action: 'MEMBER_ADDED', actor: 'Admin', target: 'New Resident D-101', timestamp: `${lastMonthStr}-10T14:20:00`, details: 'New member registered for unit D-101' },
  { id: 'a5', societyId: 's1', action: 'BUDGET_UPDATED', actor: 'Treasurer', target: 'Society Budget', timestamp: `${lastMonthStr}-05T11:00:00`, details: 'Q2 budget revised with utility inflation adjustment', oldValue: '₹2,10,000', newValue: '₹2,20,000' },
  { id: 'a6', societyId: 's1', action: 'PAYMENT_RECORDED', actor: 'System', target: 'Priya Sharma (A-202)', timestamp: `${thisMonth}-04T15:45:00`, details: 'Payment of ₹5,500 recorded for maintenance', oldValue: 'pending', newValue: 'paid' },
  { id: 'a7', societyId: 's2', action: 'PAYMENT_RECORDED', actor: 'System', target: 'Karan Joshi (101)', timestamp: `${thisMonth}-01T09:15:00`, details: 'Payment of ₹4,800 recorded' },
  { id: 'a8', societyId: 's2', action: 'PENALTY_APPLIED', actor: 'System', target: 'Sanjay Gupta (302)', timestamp: `${lastMonthStr}-16T00:00:00`, details: 'Late payment penalty applied' },
  { id: 'a9', societyId: 's3', action: 'PAYMENT_RECORDED', actor: 'System', target: 'Meera Iyer (T1-501)', timestamp: `${thisMonth}-02T11:30:00`, details: 'Payment of ₹7,200 recorded' },
];

export const historicalBudget = [
  { month: 'Oct 2025', collections: 245000, expenses: 198000, utilities: 45000 },
  { month: 'Nov 2025', collections: 252000, expenses: 205000, utilities: 47000 },
  { month: 'Dec 2025', collections: 248000, expenses: 215000, utilities: 52000 },
  { month: 'Jan 2026', collections: 260000, expenses: 210000, utilities: 48000 },
  { month: 'Feb 2026', collections: 255000, expenses: 208000, utilities: 50000 },
  { month: 'Mar 2026', collections: 262000, expenses: 220000, utilities: 53000 },
];

export function getEmotionAvatar(memberId: string): { emoji: string; mood: string; message: string } {
  const memberTxns = transactions.filter(t => t.memberId === memberId);
  const overdue = memberTxns.filter(t => t.status === 'overdue').length;
  const pending = memberTxns.filter(t => t.status === 'pending').length;
  const paid = memberTxns.filter(t => t.status === 'paid').length;

  if (overdue >= 2) return { emoji: '😰', mood: 'stressed', message: "Let's clear those dues — you've got this!" };
  if (overdue === 1) return { emoji: '😟', mood: 'worried', message: 'One overdue payment. Would a split option help?' };
  if (pending > 0) return { emoji: '🤔', mood: 'thinking', message: 'Payment due soon — pay early for peace of mind!' };
  if (paid > 2) return { emoji: '🌟', mood: 'stellar', message: "Outstanding track record! You're a star member." };
  return { emoji: '😊', mood: 'happy', message: 'All clear! Great job staying on top of payments.' };
}

export function getHealthScore(societyId: string): number {
  const txns = transactions.filter(t => t.societyId === societyId);
  if (txns.length === 0) return 100;
  const paid = txns.filter(t => t.status === 'paid').length;
  const overdue = txns.filter(t => t.status === 'overdue').length;
  const base = (paid / txns.length) * 100;
  const penalty = overdue * 5;
  return Math.max(0, Math.min(100, Math.round(base - penalty)));
}

export const achievements = [
  { id: 'ach1', label: 'On-Time Payer', emoji: '⚡', description: 'Paid before due date 3+ times' },
  { id: 'ach2', label: 'Top Contributor', emoji: '👑', description: 'Highest total contributions' },
  { id: 'ach3', label: 'Early Bird', emoji: '🐦', description: 'First to pay this month' },
  { id: 'ach4', label: 'Clean Slate', emoji: '✨', description: 'Zero pending dues' },
];
