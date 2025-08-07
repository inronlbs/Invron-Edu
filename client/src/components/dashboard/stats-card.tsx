import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  iconBgColor: string;
  iconColor: string;
  testId: string;
}

export default function StatsCard({
  title,
  value,
  change,
  icon: Icon,
  iconBgColor,
  iconColor,
  testId,
}: StatsCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6" data-testid={testId}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-neutral-600 text-sm font-medium" data-testid={`${testId}-title`}>
            {title}
          </p>
          <p className="text-2xl font-bold text-neutral-800 mt-1" data-testid={`${testId}-value`}>
            {value}
          </p>
        </div>
        <div className={`w-12 h-12 ${iconBgColor} rounded-lg flex items-center justify-center`}>
          <Icon className={`${iconColor} text-xl w-6 h-6`} />
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm">
        <span className="text-secondary font-medium" data-testid={`${testId}-change`}>
          {change}
        </span>
        <span className="text-neutral-600 ml-2">from last month</span>
      </div>
    </div>
  );
}
