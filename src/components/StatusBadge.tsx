import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import type { ValidationStatus } from '../types/identifier';

interface StatusBadgeProps {
  status: ValidationStatus;
  label?: string;
}

const STATUS_CONFIG: Record<
  ValidationStatus,
  {
    defaultLabel: string;
    className: string;
    Icon: typeof CheckCircle2;
  }
> = {
  valid: {
    defaultLabel: 'Valid',
    className: 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]',
    Icon: CheckCircle2,
  },
  warning: {
    defaultLabel: 'Warning',
    className: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    Icon: AlertTriangle,
  },
  invalid: {
    defaultLabel: 'Invalid',
    className: 'bg-[#FEF2F2] text-[#DC2626] border-[#FECACA]',
    Icon: XCircle,
  },
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const { defaultLabel, className, Icon } = STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[5px] border px-2 py-0.5 text-[12px] font-medium leading-5 whitespace-nowrap shrink-0 ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label ?? defaultLabel}</span>
    </span>
  );
}
