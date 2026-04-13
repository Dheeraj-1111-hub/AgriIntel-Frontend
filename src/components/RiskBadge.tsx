import { cn } from "@/lib/utils";

interface RiskBadgeProps {
  level: "low" | "medium" | "high";
  className?: string;
}

const config = {
  low: { label: "Low Risk", classes: "bg-success/15 text-success border-success/30" },
  medium: { label: "Medium Risk", classes: "bg-warning/15 text-warning border-warning/30" },
  high: { label: "High Risk", classes: "bg-destructive/15 text-destructive border-destructive/30" },
};

const RiskBadge = ({ level, className }: RiskBadgeProps) => {
  const { label, classes } = config[level];
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium", classes, className)}>
      {label}
    </span>
  );
};

export default RiskBadge;
