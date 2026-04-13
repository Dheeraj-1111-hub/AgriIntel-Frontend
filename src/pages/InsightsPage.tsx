import { useEffect, useState } from "react";
import { AlertCircle, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import SkeletonLoader from "@/components/SkeletonLoader";
import api from "@/lib/api";

interface ScanData {
  _id: string;
  cropType: string;
  disease: string;
  risk: string;
  yield: string | number;
  createdAt: string;
}

interface ChartData {
  diseaseFrequency: Array<{ name: string; count: number }>;
  riskTrends: Array<{ date: string; Low: number; Medium: number; High: number }>;
  yieldDistribution: Array<{ range: string; count: number }>;
  cropDistribution: Array<{ name: string; count: number }>;
}

const InsightsPage = () => {
  const [chartData, setChartData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCrop, setSelectedCrop] = useState("all");
  const [crops, setCrops] = useState<string[]>([]);

  useEffect(() => {
    fetchInsightsData();
  }, [selectedCrop]);

  const fetchInsightsData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/history");

      if (!response.data.success || !Array.isArray(response.data.data)) {
        setChartData({
          diseaseFrequency: [],
          riskTrends: [],
          yieldDistribution: [],
          cropDistribution: [],
        });
        return;
      }

      let scans = response.data.data as ScanData[];

      // Filter by crop if selected
      if (selectedCrop !== "all") {
        scans = scans.filter((s) => s.cropType === selectedCrop);
      }

      // Get unique crops for filter
      if (selectedCrop === "all") {
        const uniqueCrops = [...new Set(scans.map((s) => s.cropType))].sort();
        setCrops(uniqueCrops);
      }

      // 1. Disease Frequency Chart
      const diseaseCount: Record<string, number> = {};
      scans.forEach((s) => {
        const disease = s.disease || "Healthy";
        diseaseCount[disease] = (diseaseCount[disease] || 0) + 1;
      });
      const diseaseFrequency = Object.entries(diseaseCount)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // 2. Risk Trends Over Time
      const riskByDate: Record<
        string,
        { Low: number; Medium: number; High: number }
      > = {};
      scans.forEach((s) => {
        const date = new Date(s.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });
        if (!riskByDate[date]) {
          riskByDate[date] = { Low: 0, Medium: 0, High: 0 };
        }
        const riskLevel =
          (s.risk || "Medium").charAt(0).toUpperCase() +
          (s.risk || "Medium").slice(1).toLowerCase();
        if (riskLevel in riskByDate[date]) {
          riskByDate[date][riskLevel as keyof typeof riskByDate[string]]++;
        }
      });
      const riskTrends = Object.entries(riskByDate)
        .map(([date, risks]) => ({ date, ...risks }))
        .sort(
          (a, b) =>
            new Date(a.date).getTime() - new Date(b.date).getTime()
        )
        .slice(-10);

      // 3. Yield Distribution
      const yieldRanges = { High: 0, Medium: 0, Low: 0 };
      scans.forEach((s) => {
        const y = typeof s.yield === "number" ? s.yield : parseInt(s.yield) || 0;
        if (y >= 80) yieldRanges.High++;
        else if (y >= 50) yieldRanges.Medium++;
        else yieldRanges.Low++;
      });
      const yieldDistribution = [
        {
          range: "High (≥80%)",
          count: yieldRanges.High,
        },
        {
          range: "Medium (50-80%)",
          count: yieldRanges.Medium,
        },
        {
          range: "Low (<50%)",
          count: yieldRanges.Low,
        },
      ];

      // 4. Crop Distribution (if showing all crops)
      let cropDistribution: Array<{ name: string; count: number }> = [];
      if (selectedCrop === "all") {
        const cropCount: Record<string, number> = {};
        response.data.data.forEach((s: ScanData) => {
          cropCount[s.cropType] = (cropCount[s.cropType] || 0) + 1;
        });
        cropDistribution = Object.entries(cropCount)
          .map(([name, count]) => ({ name, count }))
          .sort((a, b) => b.count - a.count);
      }

      setChartData({
        diseaseFrequency,
        riskTrends,
        yieldDistribution,
        cropDistribution,
      });
    } catch (err: any) {
      console.error("Failed to fetch insights data:", err);
      setError("Failed to load insights data");
    } finally {
      setLoading(false);
    }
  };

  const COLORS = [
    "hsl(142, 71%, 45%)",
    "hsl(38, 92%, 50%)",
    "hsl(0, 72%, 51%)",
    "hsl(217, 91%, 60%)",
    "hsl(280, 85%, 65%)",
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Insights</h1>
          <p className="text-sm text-muted-foreground">
            Analyze patterns and trends in your crop data
          </p>
        </div>
        <SkeletonLoader type="chart" count={2} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Insights</h1>
          <p className="text-sm text-muted-foreground">
            Analyze patterns and trends in your crop data
          </p>
        </div>
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">Error Loading Insights</h3>
              <p className="text-sm text-destructive/80 mt-1">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchInsightsData}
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
          <h1 className="text-2xl font-bold text-foreground">Insights</h1>
          <p className="text-sm text-muted-foreground">
            Analyze patterns and trends in your crop data
          </p>
        </div>
        {crops.length > 0 && (
          <Select value={selectedCrop} onValueChange={setSelectedCrop}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All crops" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Crops</SelectItem>
              {crops.map((crop) => (
                <SelectItem key={crop} value={crop}>
                  {crop}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {!chartData || Object.values(chartData).every((arr) => Array.isArray(arr) && arr.length === 0) ? (
        <div className="flex items-center justify-center rounded-lg border border-dashed bg-muted/30 p-12">
          <div className="text-center">
            <TrendingUp className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="font-semibold text-muted-foreground mb-2">
              No Data Available
            </h3>
            <p className="text-sm text-muted-foreground">
              Start analyzing crops to see insights and patterns
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Disease Frequency */}
          {chartData?.diseaseFrequency && chartData.diseaseFrequency.length > 0 && (
            <div className="rounded-lg border bg-card p-6 shadow-sm animate-fade-in">
              <h2 className="mb-4 text-lg font-semibold text-card-foreground">
                Disease Frequency
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData.diseaseFrequency}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="hsl(217, 91%, 60%)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Risk Trends */}
          {chartData?.riskTrends && chartData.riskTrends.length > 0 && (
            <div className="rounded-lg border bg-card p-6 shadow-sm animate-fade-in">
              <h2 className="mb-4 text-lg font-semibold text-card-foreground">
                Risk Trends Over Time
              </h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData.riskTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="Low"
                    stroke="hsl(142, 71%, 45%)"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="Medium"
                    stroke="hsl(38, 92%, 50%)"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="High"
                    stroke="hsl(0, 72%, 51%)"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Yield Distribution */}
            {chartData?.yieldDistribution && chartData.yieldDistribution.some(y => y.count > 0) && (
              <div className="rounded-lg border bg-card p-6 shadow-sm animate-fade-in">
                <h2 className="mb-4 text-lg font-semibold text-card-foreground">
                  Yield Distribution
                </h2>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={chartData.yieldDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ range, count }) => `${range}: ${count}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {chartData.yieldDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Crop Distribution */}
            {chartData?.cropDistribution && chartData.cropDistribution.length > 0 && (
              <div className="rounded-lg border bg-card p-6 shadow-sm animate-fade-in">
                <h2 className="mb-4 text-lg font-semibold text-card-foreground">
                  Crop Distribution
                </h2>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={chartData.cropDistribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--muted))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="hsl(280, 85%, 65%)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default InsightsPage;
