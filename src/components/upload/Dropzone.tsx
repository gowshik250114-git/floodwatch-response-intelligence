import { UploadCloud } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

export const ACCEPT = ".jpg,.jpeg,.png,.mp4,image/jpeg,image/png,video/mp4";

export function Dropzone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Upload images or video"
      onClick={() => input.current?.click()}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        onFiles([...e.dataTransfer.files]);
      }}
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 text-center transition-colors",
        over ? "border-gold bg-gold-soft" : "border-input bg-card hover:border-ring/60 hover:bg-accent/40",
      )}
    >
      <span className="grid size-12 place-items-center rounded-full bg-primary text-primary-foreground">
        <UploadCloud className="size-5" />
      </span>
      <p className="mt-3 text-sm font-semibold">Drag and drop imagery here, or click to browse</p>
      <p className="mt-1 text-xs text-muted-foreground">Images: JPG, JPEG, PNG · Video: MP4</p>
      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        multiple
        className="hidden"
        data-testid="file-input"
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
