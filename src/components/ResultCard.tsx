import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ResultCardProps {
  title: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}

const ResultCard = ({ title, icon, children, className }: ResultCardProps) => (
  <div className={cn("rounded-lg border bg-card p-5 shadow-sm animate-fade-in", className)}>
    <div className="mb-3 flex items-center gap-2">
      {icon}
      <h3 className="text-sm font-semibold text-card-foreground">{title}</h3>
    </div>
    {children}
  </div>
);

export default ResultCard;
