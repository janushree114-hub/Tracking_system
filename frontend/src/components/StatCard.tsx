import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  tone?: "default" | "danger" | "warning" | "success";
}

const toneStyles: Record<string, string> = {
  default: "bg-brand-50 text-brand-600",
  danger: "bg-red-50 text-red-600",
  warning: "bg-amber-50 text-amber-600",
  success: "bg-green-50 text-green-600",
};

export default function StatCard({ label, value, icon: Icon, tone = "default" }: StatCardProps) {
  return (
    <div className="card flex items-center gap-4">
      <div className={`rounded-lg p-3 ${toneStyles[tone]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  );
}
