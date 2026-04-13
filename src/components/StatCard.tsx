import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  className?: string;
}

const StatCard = ({ title, value, icon: Icon, trend, className }: StatCardProps) => (
  <div className={cn("rounded-lg border bg-card p-5 shadow-sm animate-fade-in", className)}>
    <div className="flex items-center justify-between">
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <div className="rounded-md bg-primary/10 p-2">
        <Icon className="h-4 w-4 text-primary" />
      </div>
    </div>
    <p className="mt-2 text-2xl font-semibold text-card-foreground">{value}</p>
    {trend && <p className="mt-1 text-xs text-muted-foreground">{trend}</p>}
  </div>
);

export default StatCard;
