import {
  CheckCircle2,
  Clock,
  Wrench,
  XCircle,
  Ban,
  CreditCard,
  RotateCcw,
} from 'lucide-react';

type StatusValue =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'rejected'
  | 'cancelled'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'verified'
  | 'suspended';

const statusConfig: Record<
  StatusValue,
  { label: string; classes: string; Icon: typeof Clock }
> = {
  pending: {
    label: 'Pending',
    classes: 'bg-amber-50 text-[#B45309] dark:bg-amber-950/50 dark:text-amber-300',
    Icon: Clock,
  },
  accepted: {
    label: 'Accepted',
    classes: 'bg-emerald-50 text-[#166534] dark:bg-emerald-950/50 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In Progress',
    classes: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
    Icon: Wrench,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-900/50 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-300',
    Icon: XCircle,
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    Icon: Ban,
  },
  paid: {
    label: 'Paid',
    classes: 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-900/50 dark:text-emerald-300',
    Icon: CreditCard,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-300',
    Icon: XCircle,
  },
  refunded: {
    label: 'Refunded',
    classes: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    Icon: RotateCcw,
  },
  verified: {
    label: 'Verified',
    classes: 'bg-[#DCFCE7] text-[#15803D] dark:bg-emerald-900/50 dark:text-emerald-300',
    Icon: CheckCircle2,
  },
  suspended: {
    label: 'Suspended',
    classes: 'bg-red-50 text-[#DC2626] dark:bg-red-950/50 dark:text-red-300',
    Icon: Ban,
  },
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const key = (status ?? 'pending') as StatusValue;
  const config = statusConfig[key] ?? {
    label: status ?? 'Unknown',
    classes: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    Icon: Clock,
  };
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {config.label}
    </span>
  );
}
