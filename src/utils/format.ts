import {
  Droplets,
  Zap,
  Hammer,
  Wind,
  Paintbrush,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

export function formatCurrency(amount: number | string | null | undefined): string {
  const num = Number(amount ?? 0);
  if (Number.isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(dateString: string | null | undefined): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

const iconMap: Record<string, LucideIcon> = {
  Droplets,
  Zap,
  Hammer,
  Wind,
  Paintbrush,
  Sparkles,
  Wrench,
};

export function getCategoryIcon(iconName: string | null | undefined): LucideIcon {
  if (!iconName) return Wrench;
  return iconMap[iconName] ?? Wrench;
}

export function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[,()\\]/g, ' ').replace(/\s+/g, ' ').trim();
}
