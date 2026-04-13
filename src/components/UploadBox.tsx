import { Upload, ImageIcon } from "lucide-react";
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

interface UploadBoxProps {
  onFileSelect: (file: File) => void;
  preview?: string | null;
}

const UploadBox = ({ onFileSelect, preview }: UploadBoxProps) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith("image/")) onFileSelect(file);
    },
    [onFileSelect]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  return (
    <label
      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={cn(
        "relative flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 transition-colors",
        isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/50",
        preview && "p-2"
      )}
    >
      <input type="file" accept="image/*" className="hidden" onChange={handleChange} />
      {preview ? (
        <img src={preview} alt="Crop preview" className="h-48 w-full rounded-md object-cover" />
      ) : (
        <>
          <div className="mb-3 rounded-full bg-primary/10 p-3">
            <Upload className="h-6 w-6 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">Drop image or click to upload</p>
          <p className="mt-1 text-xs text-muted-foreground">PNG, JPG up to 10MB</p>
        </>
      )}
    </label>
  );
};

export default UploadBox;
