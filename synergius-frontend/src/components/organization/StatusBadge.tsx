import type { ActiveStatus, EmploymentStatus } from '../../types/organization';

type AnyStatus = ActiveStatus | EmploymentStatus;

const config: Record<string, { dot: string; badge: string }> = {
  Active: {
    dot: 'bg-emerald-500',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  },
  Inactive: {
    dot: 'bg-gray-400',
    badge: 'bg-gray-100 text-gray-600 ring-gray-200',
  },
  'On Leave': {
    dot: 'bg-amber-400',
    badge: 'bg-amber-50 text-amber-700 ring-amber-200',
  },
  Terminated: {
    dot: 'bg-red-400',
    badge: 'bg-red-50 text-red-700 ring-red-200',
  },
};

interface StatusBadgeProps {
  status: AnyStatus;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const style = config[status] ?? config['Inactive'];
  const textSize = size === 'sm' ? 'text-xs' : 'text-xs';
  const padding = size === 'sm' ? 'px-2 py-0.5' : 'px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full ring-1 ${textSize} ${padding} ${style.badge}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${style.dot}`} />
      {status}
    </span>
  );
}
