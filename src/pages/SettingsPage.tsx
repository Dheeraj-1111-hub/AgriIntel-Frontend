import { useState, useEffect } from "react";
import { AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import SkeletonLoader from "@/components/SkeletonLoader";
import api from "@/lib/api";

interface UserSettings {
  name: string;
  email: string;
  location: string;
  preferredCrops: string[];
  units: "Celsius" | "Fahrenheit";
}

const SettingsPage = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>({
    name: "",
    email: "",
    location: "",
    preferredCrops: [],
    units: "Celsius",
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await api.get("/user");

      if (response.data.success && response.data.data) {
        setSettings({
          name: response.data.data.name || "",
          email: response.data.data.email || "",
          location: response.data.data.location || "",
          preferredCrops: response.data.data.preferredCrops || [],
          units: response.data.data.units || "Celsius",
        });
      }
    } catch (err: any) {
      console.error("Failed to fetch settings:", err);
      setError("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      // Validate required fields
      if (!settings.name.trim()) {
        throw new Error("Name is required");
      }
      if (!settings.email.trim()) {
        throw new Error("Email is required");
      }
      if (!settings.location.trim()) {
        throw new Error("Location is required");
      }

      const response = await api.put("/user", {
        name: settings.name,
        email: settings.email,
        location: settings.location,
        preferredCrops: settings.preferredCrops,
        units: settings.units,
      });

      if (response.data.success) {
        toast({
          title: "Success",
          description: "Settings saved successfully",
        });
      }
    } catch (err: any) {
      console.error("Failed to save settings:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCropsChange = (value: string) => {
    const crops = value
      .split(",")
      .map((crop) => crop.trim())
      .filter((crop) => crop);
    setSettings({ ...settings, preferredCrops: crops });
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Manage your preferences and profile
          </p>
        </div>
        <div className="max-w-xl">
          <SkeletonLoader type="form" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your preferences and profile
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-destructive">Error</h3>
              <p className="text-sm text-destructive/80 mt-1">{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={fetchSettings}
                className="mt-3"
              >
                Try Again
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-xl space-y-6">
        {/* Profile */}
        <div className="rounded-lg border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-card-foreground">
            Profile Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Full Name *</label>
              <Input
                value={settings.name}
                onChange={(e) =>
                  setSettings({ ...settings, name: e.target.value })
                }
                placeholder="Enter your full name"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Email *</label>
              <Input
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                placeholder="Enter your email"
              />
            </div>
          </div>
        </div>

        {/* Preferences */}
        <div className="rounded-lg border bg-card p-5 shadow-sm space-y-4">
          <h2 className="text-sm font-semibold text-card-foreground">
            Preferences
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Default Location *</label>
              <Input
                value={settings.location}
                onChange={(e) =>
                  setSettings({ ...settings, location: e.target.value })
                }
                placeholder="e.g., Maharashtra, India"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Temperature Unit</label>
              <Select
                value={settings.units}
                onValueChange={(value) =>
                  setSettings({
                    ...settings,
                    units: value as "Celsius" | "Fahrenheit",
                  })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Celsius">Celsius (°C)</SelectItem>
                  <SelectItem value="Fahrenheit">Fahrenheit (°F)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium">Preferred Crops</label>
              <Input
                value={settings.preferredCrops.join(", ")}
                onChange={(e) => handleCropsChange(e.target.value)}
                placeholder="e.g., Wheat, Rice, Tomato (comma-separated)"
              />
              <p className="text-xs text-muted-foreground">
                Enter crop names separated by commas
              </p>
            </div>
          </div>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving}
          className="w-full sm:w-auto"
        >
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
};

export default SettingsPage;
