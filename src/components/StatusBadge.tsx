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
    classes: 'bg-amber-50 text-[#B45309] border-amber-200',
    Icon: Clock,
  },
  accepted: {
    label: 'Accepted',
    classes: 'bg-[#F0FDF4] text-[#166534] border-green-200',
    Icon: CheckCircle2,
  },
  in_progress: {
    label: 'In Progress',
    classes: 'bg-blue-50 text-blue-700 border-blue-200',
    Icon: Wrench,
  },
  completed: {
    label: 'Completed',
    classes: 'bg-[#F0FDF4] text-[#15803D] border-green-300',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    classes: 'bg-red-50 text-[#DC2626] border-red-200',
    Icon: XCircle,
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-[#F3F4F6] text-gray-700 border-gray-300',
    Icon: Ban,
  },
  paid: {
    label: 'Paid',
    classes: 'bg-[#F0FDF4] text-[#15803D] border-green-300',
    Icon: CreditCard,
  },
  failed: {
    label: 'Failed',
    classes: 'bg-red-50 text-[#DC2626] border-red-200',
    Icon: XCircle,
  },
  refunded: {
    label: 'Refunded',
    classes: 'bg-[#F3F4F6] text-gray-700 border-gray-300',
    Icon: RotateCcw,
  },
  verified: {
    label: 'Verified',
    classes: 'bg-[#F0FDF4] text-[#15803D] border-green-300',
    Icon: CheckCircle2,
  },
  suspended: {
    label: 'Suspended',
    classes: 'bg-red-50 text-[#DC2626] border-red-200',
    Icon: Ban,
  },
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const key = (status ?? 'pending') as StatusValue;
  const config = statusConfig[key] ?? {
    label: status ?? 'Unknown',
    classes: 'bg-[#F3F4F6] text-[#1F2937] border-gray-300',
    Icon: Clock,
  };
  const { Icon } = config;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap ${config.classes}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      {config.label}
    </span>
  );
}
