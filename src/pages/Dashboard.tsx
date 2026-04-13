import { useEffect, useState } from "react";
import { ScanLine, AlertTriangle, TrendingUp, Bug, ArrowRight, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import StatCard from "@/components/StatCard";
import RiskBadge from "@/components/RiskBadge";
import SkeletonLoader, { CardSkeleton } from "@/components/SkeletonLoader";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import api from "@/lib/api";

interface ScanData {
  _id: string;
  cropType: string;
  disease: string;
  risk: string;
  yield: string | number;
  createdAt: string;
}

interface StatData {
  totalScans: number;
  highRiskCases: number;
  avgYield: string;
  mostDetected: string;
  riskDistribution: { name: string; value: number; color: string }[];
  recentScans: Array<ScanData & { risk: "low" | "medium" | "high" }>;
}

const Dashboard = () => {
  const [stats, setStats] = useState<StatData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/history");

      if (!response.data.success || !Array.isArray(response.data.data)) {
        setStats({
          totalScans: 0,
          highRiskCases: 0,
          avgYield: "0%",
          mostDetected: "N/A",
          riskDistribution: [
            { name: "Low", value: 0, color: "hsl(142, 71%, 45%)" },
            { name: "Medium", value: 0, color: "hsl(38, 92%, 50%)" },
            { name: "High", value: 0, color: "hsl(0, 72%, 51%)" },
          ],
          recentScans: [],
        });
        return;
      }

      const scans = response.data.data as ScanData[];

      // Calculate statistics
      const totalScans = scans.length;
      const highRiskCases = scans.filter(
        (s) => (s.risk || "").toLowerCase() === "high"
      ).length;

      // Calculate average yield
      const yieldValues = scans
        .map((s) => {
          const y = s.yield;
          return typeof y === "number" ? y : parseInt(y) || 0;
        })
        .filter((y) => !isNaN(y));
      const avgYield =
        yieldValues.length > 0
          ? Math.round(yieldValues.reduce((a, b) => a + b, 0) / yieldValues.length)
          : 0;

      // Find most detected disease
      const diseaseCount: Record<string, number> = {};
      scans.forEach((s) => {
        const disease = s.disease || "Healthy";
        diseaseCount[disease] = (diseaseCount[disease] || 0) + 1;
      });
      const mostDetected = Object.entries(diseaseCount).sort(
        (a, b) => b[1] - a[1]
      )[0]?.[0] || "N/A";

      // Calculate risk distribution
      const riskCounts = {
        low: scans.filter((s) => (s.risk || "").toLowerCase() === "low").length,
        medium: scans.filter((s) => (s.risk || "").toLowerCase() === "medium")
          .length,
        high: scans.filter((s) => (s.risk || "").toLowerCase() === "high").length,
      };
      const totalRisk = Object.values(riskCounts).reduce((a, b) => a + b, 0);
      const riskDistribution =
        totalRisk > 0
          ? [
              {
                name: "Low",
                value: Math.round((riskCounts.low / totalRisk) * 100),
                color: "hsl(142, 71%, 45%)",
              },
              {
                name: "Medium",
                value: Math.round((riskCounts.medium / totalRisk) * 100),
                color: "hsl(38, 92%, 50%)",
              },
              {
                name: "High",
                value: Math.round((riskCounts.high / totalRisk) * 100),
                color: "hsl(0, 72%, 51%)",
              },
            ]
          : [
              { name: "Low", value: 0, color: "hsl(142, 71%, 45%)" },
              { name: "Medium", value: 0, color: "hsl(38, 92%, 50%)" },
              { name: "High", value: 0, color: "hsl(0, 72%, 51%)" },
            ];

      // Get recent scans (latest 3)
      const recentScans = scans.slice(0, 3).map((s) => ({
        ...s,
        risk: (s.risk || "medium").toLowerCase() as "low" | "medium" | "high",
      }));

      setStats({
        totalScans,
        highRiskCases,
        avgYield: `${avgYield}%`,
        mostDetected,
        riskDistribution,
        recentScans,
      });
    } catch (err: any) {
      console.error("Failed to fetch dashboard data:", err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your crop analysis activity
          </p>
        </div>
        <SkeletonLoader type="card" count={4} />
        <SkeletonLoader type="chart" count={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your crop analysis activity
          </p>
        </div>
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">Error Loading Dashboard</h3>
              <p className="text-sm text-destructive/80 mt-1">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchDashboardData}
                className="mt-3"
              >
                Try Again
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Overview of your crop analysis activity
          </p>
        </div>
        <Button asChild>
          <Link to="/analyze" className="gap-2">
            Analyze New Crop <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Scans"
          value={stats?.totalScans || 0}
          icon={ScanLine}
          trend={stats?.totalScans ? `${stats.totalScans} analyses` : "Start analyzing"}
        />
        <StatCard
          title="High Risk Cases"
          value={stats?.highRiskCases || 0}
          icon={AlertTriangle}
          trend={stats?.highRiskCases ? `${stats.highRiskCases} detected` : "No high risk"}
        />
        <StatCard
          title="Avg Yield Prediction"
          value={stats?.avgYield || "0%"}
          icon={TrendingUp}
          trend={stats?.totalScans ? "Based on analyses" : "No data yet"}
        />
        <StatCard
          title="Most Detected"
          value={stats?.mostDetected || "N/A"}
          icon={Bug}
          trend="Top disease"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Analysis */}
        <div className="rounded-lg border bg-card p-5 shadow-sm animate-fade-in">
          <h2 className="mb-4 text-sm font-semibold text-card-foreground">
            Recent Analysis
          </h2>
          {stats?.recentScans && stats.recentScans.length > 0 ? (
            <div className="space-y-3">
              {stats.recentScans.map((scan) => (
                <div
                  key={scan._id}
                  className="flex items-center justify-between rounded-md bg-muted/50 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-medium text-card-foreground">
                      {scan.cropType}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {scan.disease} · {formatDate(scan.createdAt)}
                    </p>
                  </div>
                  <RiskBadge level={scan.risk} />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed bg-muted/30">
              <p className="text-xs text-muted-foreground">No analyses yet</p>
            </div>
          )}
        </div>

        {/* Risk Distribution */}
        <div className="rounded-lg border bg-card p-5 shadow-sm animate-fade-in">
          <h2 className="mb-4 text-sm font-semibold text-card-foreground">
            Risk Distribution
          </h2>
          {stats?.riskDistribution &&
          stats.riskDistribution.some((r) => r.value > 0) ? (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie
                    data={stats.riskDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={70}
                    dataKey="value"
                    strokeWidth={2}
                    stroke="hsl(var(--card))"
                  >
                    {stats.riskDistribution.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {stats.riskDistribution.map((d) => (
                  <div key={d.name} className="flex items-center gap-2 text-sm">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span className="text-muted-foreground">{d.name}</span>
                    <span className="font-medium text-card-foreground">
                      {d.value}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-32 items-center justify-center rounded-md border border-dashed bg-muted/30">
              <p className="text-xs text-muted-foreground">No data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
