// agriintel-dashboard-main/src/pages/AnalyzeCrop.tsx
import { useState, useEffect } from "react";
import { Bug, CloudSun, AlertTriangle, TrendingUp, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import UploadBox from "@/components/UploadBox";
import ResultCard from "@/components/ResultCard";
import RiskBadge from "@/components/RiskBadge";
import Loader from "@/components/Loader";
import api from "@/lib/api";

interface AnalysisResult {
  disease: string;
  confidence: number;
  weather: { temp: string; humidity: string; condition: string };
  risk: "low" | "medium" | "high";
  yield: string;
  recommendations: string[];
}

const AnalyzeCrop = () => {
  const { toast } = useToast();
  
  // Form State
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cropType, setCropType] = useState<string>("");
  const [soilType, setSoilType] = useState<string>("");
  const [location, setLocation] = useState<string>("");
  
  // UI State
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Load user settings on mount
  useEffect(() => {
    const loadUserSettings = async () => {
      try {
        // Check for re-analyze data first
        const reanalyzeData = sessionStorage.getItem("reanalyzeData");
        if (reanalyzeData) {
          const data = JSON.parse(reanalyzeData);
          setCropType(data.cropType || "");
          setSoilType(data.soilType || "");
          setLocation(data.location || "");
          sessionStorage.removeItem("reanalyzeData");
        } else {
          // Otherwise load user settings
          const response = await api.get("/user");
          if (response.data.success && response.data.data.location) {
            setLocation(response.data.data.location);
          }
        }
      } catch (err) {
        console.error("Failed to load user settings:", err);
      }
    };

    loadUserSettings();
  }, []);

  const handleFileSelect = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError(null);
    setValidationErrors((prev) => ({ ...prev, image: "" }));
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!file) {
      errors.image = "Please upload an image";
    }

    if (!cropType) {
      errors.cropType = "Please select a crop type";
    }

    if (!soilType) {
      errors.soilType = "Please select a soil type";
    }

    if (!location.trim()) {
      errors.location = "Please enter a location";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const transformApiResponse = (data: any): AnalysisResult => {
    const risk = (data.risk || "Medium").toLowerCase() as "low" | "medium" | "high";
    return {
      disease: data.disease || "Unknown",
      confidence: data.confidence || 0,
      weather: {
        temp: `${data.temperature || 25}°C`,
        humidity: `${data.humidity || 60}%`,
        condition: data.weatherCondition || "Clear",
      },
      risk,
      yield: `Estimated ${data.yield || 68}% of optimal yield`,
      recommendations: Array.isArray(data.suggestions) ? data.suggestions : [],
    };
  };

  const autoSaveToHistory = async (analysisData: any) => {
    try {
      // History is auto-saved by the backend when /api/analyze is called
      // The Scan model is created with all the analysis data
      console.log("Analysis auto-saved to history:", analysisData._id);
    } catch (err) {
      console.error("Error saving to history:", err);
      // Don't show error to user since analysis was successful
    }
  };

  const handleAnalyze = async () => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Prepare FormData for file upload
      const formData = new FormData();
      formData.append("image", file!);
      formData.append("cropType", cropType);
      formData.append("soilType", soilType);
      formData.append("location", location);

      // Call API
      const response = await api.post("/analyze", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        // Transform response format
        const transformedResult = transformApiResponse(response.data.data);
        setResult(transformedResult);

        // Auto-save to history
        await autoSaveToHistory(response.data.data);

        toast({
          title: "Analysis Complete",
          description: "Your crop analysis has been saved to history",
        });
      } else {
        throw new Error(response.data.error || "Analysis failed");
      }
    } catch (err: any) {
      console.error("Analysis error:", err);

      let errorMessage = "Analysis failed. Please try again";

      if (err.response?.status === 401) {
        errorMessage = "Session expired. Please login again";
      } else if (err.response?.status === 400) {
        errorMessage = err.response.data.message || "Invalid input. Please check your data";
      } else if (err.response?.status === 500) {
        errorMessage = "Server error. Please try again later";
      } else if (err.message === "Network Error" || !err.response) {
        errorMessage = "Network error. Please check your connection";
      }

      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Analyze Crop</h1>
        <p className="text-sm text-muted-foreground">Upload a crop image and get AI-powered analysis</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Input Panel */}
        <div className="space-y-4 rounded-lg border bg-card p-5 shadow-sm">
          <div>
            <label className="text-sm font-medium text-card-foreground">Image Upload</label>
            <p className="text-xs text-muted-foreground mb-2">Required</p>
            <UploadBox onFileSelect={handleFileSelect} preview={preview} />
            {validationErrors.image && (
              <p className="text-xs text-destructive mt-1">{validationErrors.image}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-card-foreground">
                Crop Type <span className="text-destructive">*</span>
              </label>
              <Select value={cropType} onValueChange={setCropType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select crop" />
                </SelectTrigger>
                <SelectContent>
                  {["Wheat", "Rice", "Tomato", "Corn", "Soybean", "Cotton"].map((c) => (
                    <SelectItem key={c} value={c.toLowerCase()}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.cropType && (
                <p className="text-xs text-destructive">{validationErrors.cropType}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-card-foreground">
                Soil Type <span className="text-destructive">*</span>
              </label>
              <Select value={soilType} onValueChange={setSoilType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select soil" />
                </SelectTrigger>
                <SelectContent>
                  {["Alluvial", "Black", "Red", "Laterite", "Sandy"].map((s) => (
                    <SelectItem key={s} value={s.toLowerCase()}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {validationErrors.soilType && (
                <p className="text-xs text-destructive">{validationErrors.soilType}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-card-foreground">
              Location <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="Enter location"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setValidationErrors((prev) => ({ ...prev, location: "" }));
              }}
            />
            {validationErrors.location && (
              <p className="text-xs text-destructive">{validationErrors.location}</p>
            )}
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={!file || loading}
            className="w-full"
            size="lg"
          >
            {loading ? "Analyzing..." : "Analyze Crop"}
          </Button>

          {validationErrors.image && (
            <div className="rounded-md bg-yellow-50 dark:bg-yellow-950 p-3 text-xs text-yellow-800 dark:text-yellow-200">
              ⚠️ Please upload an image to get started
            </div>
          )}
        </div>

        {/* Result Panel */}
        <div className="space-y-4">
          {loading && (
            <Loader
              size="lg"
              showSteps={true}
              steps={[
                "🔄 Analyzing image...",
                "🌦️ Fetching weather...",
                "📊 Calculating risk...",
              ]}
            />
          )}

          {error && (
            <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive space-y-2">
              <p className="font-medium">❌ {error}</p>
              <p className="text-xs opacity-75">Please check your input and try again</p>
            </div>
          )}

          {!loading && !result && !error && (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed bg-muted/30 p-12">
              <p className="text-center text-sm text-muted-foreground">
                Upload an image and click Analyze to see results
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-4 animate-fade-in">
              <ResultCard title="Disease Detection" icon={<Bug className="h-4 w-4 text-destructive" />}>
                <p className="text-sm font-medium text-card-foreground">{result.disease}</p>
                <div className="mt-2 flex items-center gap-3">
                  <Progress value={result.confidence} className="flex-1" />
                  <span className="text-xs font-medium text-muted-foreground">
                    {result.confidence}%
                  </span>
                </div>
              </ResultCard>

              <ResultCard title="Weather Info" icon={<CloudSun className="h-4 w-4 text-primary" />}>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Temp", val: result.weather.temp },
                    { label: "Humidity", val: result.weather.humidity },
                    { label: "Condition", val: result.weather.condition },
                  ].map((w) => (
                    <div key={w.label} className="rounded-md bg-muted/50 p-2">
                      <p className="text-xs text-muted-foreground">{w.label}</p>
                      <p className="text-sm font-medium text-card-foreground">{w.val}</p>
                    </div>
                  ))}
                </div>
              </ResultCard>

              <div className="grid grid-cols-2 gap-4">
                <ResultCard
                  title="Risk Level"
                  icon={<AlertTriangle className="h-4 w-4 text-warning" />}
                >
                  <RiskBadge level={result.risk} />
                </ResultCard>
                <ResultCard
                  title="Yield Prediction"
                  icon={<TrendingUp className="h-4 w-4 text-primary" />}
                >
                  <p className="text-sm text-card-foreground">{result.yield}</p>
                </ResultCard>
              </div>

              {result.recommendations.length > 0 && (
                <ResultCard
                  title="Recommendations"
                  icon={<Lightbulb className="h-4 w-4 text-accent" />}
                >
                  <ul className="space-y-1.5">
                    {result.recommendations.map((r, i) => (
                      <li key={i} className="flex gap-2 text-sm text-card-foreground">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </ResultCard>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnalyzeCrop;
