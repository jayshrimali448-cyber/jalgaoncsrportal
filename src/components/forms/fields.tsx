import { Upload } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";
import { toast } from "sonner";

import { Button, type ButtonProps } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";

export function Field({
  label,
  error,
  hint,
  required,
  htmlFor,
  children,
  className,
}: {
  label: string;
  error?: string | undefined;
  hint?: string;
  required?: boolean;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  const { t } = useStore();
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={htmlFor} className="text-[13px] font-medium">
        {t(label)}
        {required && <span className="ml-0.5 text-destructive">*</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{t(hint)}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {t(error)}
        </p>
      )}
    </div>
  );
}

const ALL = "__all";

/** Themed select. `allLabel` adds an "all" choice that maps to an empty value. */
export function SelectField({
  value,
  onChange,
  options,
  placeholder,
  allLabel,
  id,
  ariaLabel,
  className,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  options: readonly string[];
  placeholder?: string;
  allLabel?: string;
  id?: string;
  ariaLabel?: string;
  className?: string;
  invalid?: boolean;
}) {
  const { t } = useStore();
  return (
    <Select
      value={value || (allLabel ? ALL : "")}
      onValueChange={(v) => onChange(v === ALL ? "" : v)}
    >
      <SelectTrigger
        id={id}
        aria-label={ariaLabel ?? placeholder ?? allLabel}
        aria-invalid={invalid}
        className={cn("h-10 w-full rounded-xl bg-background", className)}
      >
        <SelectValue placeholder={placeholder ? t(placeholder) : undefined} />
      </SelectTrigger>
      <SelectContent className="rounded-xl">
        {allLabel && <SelectItem value={ALL}>{t(allLabel)}</SelectItem>}
        {options.map((o) => (
          <SelectItem key={o} value={o}>
            {t(o)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * Simulated upload: opens the file selector and keeps only the file NAME as demo data.
 * The file itself is never stored (Phase 2 adds secure document storage).
 */
export function FileUploadButton({
  label,
  onPick,
  variant = "outline",
  size = "sm",
}: {
  label: string;
  onPick: (fileName: string) => void;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
}) {
  const { t } = useStore();
  const ref = useRef<HTMLInputElement>(null);
  const id = useId();
  return (
    <>
      <input
        ref={ref}
        id={id}
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          if (file.size > 5 * 1024 * 1024) {
            toast.error("File is larger than 5 MB. Please choose a smaller file.");
            return;
          }
          if (!/\.(pdf|jpe?g|png)$/i.test(file.name)) {
            toast.error("Only PDF, JPG or PNG files are accepted.");
            return;
          }
          onPick(file.name);
        }}
      />
      <Button type="button" variant={variant} size={size} onClick={() => ref.current?.click()}>
        <Upload />
        {t(label)}
      </Button>
    </>
  );
}

export const inputClass = "h-10 rounded-xl bg-background";
