import { useState, useEffect } from "react";
import { Search, Eye, RotateCcw, Trash2, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SkeletonLoader from "@/components/SkeletonLoader";
import RiskBadge from "@/components/RiskBadge";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

interface HistoryItem {
  _id: string;
  cropType: string;
  disease: string;
  risk: "low" | "medium" | "high";
  createdAt: string;
  confidence: number;
  yield: string | number;
  location: string;
  soilType: string;
  imageUrl?: string;
  temperature?: number;
  humidity?: number;
  weatherCondition?: string;
  suggestions?: string[];
}

const HistoryPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [historyData, setHistoryData] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [riskFilter, setRiskFilter] = useState("all");
  const [selected, setSelected] = useState<HistoryItem | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/history");

      if (response.data.success && Array.isArray(response.data.data)) {
        const transformed = response.data.data.map((item: any) => ({
          _id: item._id,
          cropType: item.cropType || "Unknown",
          disease: item.disease || "Healthy",
          risk: (item.risk || "Medium").toLowerCase() as "low" | "medium" | "high",
          createdAt: item.createdAt,
          confidence: item.confidence || 0,
          yield: item.yield || 0,
          location: item.location || "Unknown",
          soilType: item.soilType || "Unknown",
          imageUrl: item.imageUrl,
          temperature: item.temperature,
          humidity: item.humidity,
          weatherCondition: item.weatherCondition,
          suggestions: item.suggestions || [],
        }));

        setHistoryData(transformed);
      } else {
        setHistoryData([]);
      }
    } catch (err: any) {
      console.error("Failed to fetch history:", err);
      setError("Failed to load history. Please try again.");
      setHistoryData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;

    try {
      setDeleting(true);
      await api.delete(`/history/${deleteId}`);

      setHistoryData(historyData.filter((h) => h._id !== deleteId));
      setDeleteId(null);
      toast({
        title: "Success",
        description: "Analysis deleted successfully",
      });
    } catch (err: any) {
      console.error("Delete failed:", err);
      toast({
        title: "Error",
        description: "Failed to delete analysis",
        variant: "destructive",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleReanalyze = () => {
    if (!selected) return;

    // Store in sessionStorage for prefilling
    sessionStorage.setItem(
      "reanalyzeData",
      JSON.stringify({
        cropType: selected.cropType,
        location: selected.location,
        soilType: selected.soilType,
      })
    );

    setSelected(null);
    navigate("/analyze");
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filtered = historyData.filter((h) => {
    const matchSearch =
      h.cropType.toLowerCase().includes(search.toLowerCase()) ||
      h.disease.toLowerCase().includes(search.toLowerCase());
    const matchRisk = riskFilter === "all" || h.risk === riskFilter;
    return matchSearch && matchRisk;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">History</h1>
          <p className="text-sm text-muted-foreground">
            View all your past crop analyses
          </p>
        </div>
        <SkeletonLoader type="list" count={5} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">History</h1>
        <p className="text-sm text-muted-foreground">
          View all your past crop analyses
        </p>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by crop or disease..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={riskFilter} onValueChange={setRiskFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter risk" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Risks</SelectItem>
            <SelectItem value="low">Low</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="high">High</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive flex items-start gap-3">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p>{error}</p>
            <Button
              variant="link"
              size="sm"
              onClick={fetchHistory}
              className="mt-2 text-destructive"
            >
              Try Again
            </Button>
          </div>
        </div>
      )}

      {/* History List */}
      <div className="space-y-3">
        {filtered.map((h) => (
          <div
            key={h._id}
            className="flex items-center justify-between rounded-lg border bg-card p-4 shadow-sm animate-fade-in hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10 text-sm font-bold text-primary">
                {h.cropType.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-card-foreground">
                  {h.cropType}
                </p>
                <p className="text-xs text-muted-foreground">
                  {h.disease} · {formatDate(h.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <RiskBadge level={h.risk} />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelected(h)}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeleteId(h._id)}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {!error && filtered.length === 0 && (
          <div className="flex h-32 items-center justify-center rounded-lg border border-dashed bg-muted/30">
            <div className="text-center">
              <p className="text-sm font-medium text-muted-foreground">
                {historyData.length === 0
                  ? "No analyses yet"
                  : "No results found"}
              </p>
              {historyData.length === 0 && (
                <Button
                  variant="link"
                  onClick={() => navigate("/analyze")}
                  className="mt-2"
                >
                  Start analyzing →
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selected?.cropType} — {selected?.disease}
            </DialogTitle>
            <DialogDescription>
              Analyzed on {selected && formatDate(selected.createdAt)}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="weather">Weather & Details</TabsTrigger>
              </TabsList>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Disease Confidence
                    </p>
                    <p className="mt-1 text-2xl font-bold text-card-foreground">
                      {selected.confidence}%
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Yield Prediction
                    </p>
                    <p className="mt-1 text-2xl font-bold text-card-foreground">
                      {selected.yield}
                      {typeof selected.yield === "number" ? "%" : ""}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Location
                    </p>
                    <p className="mt-1 text-sm font-medium text-card-foreground">
                      {selected.location}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Risk Level
                    </p>
                    <p className="mt-1">
                      <RiskBadge level={selected.risk} />
                    </p>
                  </div>
                </div>

                {/* Suggestions */}
                {selected.suggestions && selected.suggestions.length > 0 && (
                  <div className="mt-4">
                    <h3 className="mb-3 text-sm font-semibold text-card-foreground">
                      Recommendations
                    </h3>
                    <ul className="space-y-2">
                      {selected.suggestions.map((suggestion, i) => (
                        <li
                          key={i}
                          className="flex gap-2 rounded-md bg-primary/5 p-3 text-sm text-card-foreground"
                        >
                          <span className="flex-shrink-0 font-bold text-primary">
                            •
                          </span>
                          <span>{suggestion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </TabsContent>

              {/* Weather Tab */}
              <TabsContent value="weather" className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  {selected.temperature !== undefined && (
                    <div className="rounded-md bg-muted/50 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Temperature
                      </p>
                      <p className="mt-1 text-2xl font-bold text-card-foreground">
                        {selected.temperature}°C
                      </p>
                    </div>
                  )}
                  {selected.humidity !== undefined && (
                    <div className="rounded-md bg-muted/50 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Humidity
                      </p>
                      <p className="mt-1 text-2xl font-bold text-card-foreground">
                        {selected.humidity}%
                      </p>
                    </div>
                  )}
                  <div className="rounded-md bg-muted/50 p-4">
                    <p className="text-xs font-medium text-muted-foreground">
                      Soil Type
                    </p>
                    <p className="mt-1 text-sm font-medium text-card-foreground">
                      {selected.soilType}
                    </p>
                  </div>
                  {selected.weatherCondition && (
                    <div className="rounded-md bg-muted/50 p-4">
                      <p className="text-xs font-medium text-muted-foreground">
                        Condition
                      </p>
                      <p className="mt-1 text-sm font-medium text-card-foreground">
                        {selected.weatherCondition}
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          )}

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setSelected(null)}>
              Close
            </Button>
            <Button
              onClick={handleReanalyze}
              className="gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Re-analyze
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Analysis</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this analysis? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default HistoryPage;
