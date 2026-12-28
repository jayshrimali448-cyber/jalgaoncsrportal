import { useEffect, useState } from "react";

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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/context/store";
import { cn } from "@/lib/utils";

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  const { t } = useStore();
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-full">{t("Cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn("rounded-full", destructive && "bg-destructive text-destructive-foreground hover:bg-destructive/90")}
          >
            {t(confirmLabel)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** Dialog that collects the reason for a verification or decision action. */
export function ReasonDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  requireReason = true,
  withExpiry = false,
  destructive = false,
  reasonLabel = "Reason",
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  requireReason?: boolean;
  withExpiry?: boolean;
  destructive?: boolean;
  reasonLabel?: string;
  onConfirm: (reason: string, expiry: string) => void;
}) {
  const { t } = useStore();
  const [reason, setReason] = useState("");
  const [expiry, setExpiry] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (open) {
      setReason("");
      setExpiry("");
      setError("");
    }
  }, [open]);
  const submit = () => {
    if (requireReason && reason.trim().length < 5) {
      setError("Please write a reason (at least 5 characters).");
      return;
    }
    onConfirm(reason.trim(), expiry);
    onOpenChange(false);
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-2xl sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reason-text">
              {t(reasonLabel)} {requireReason ? <span className="text-destructive">*</span> : <span className="text-muted-foreground">(optional)</span>}
            </Label>
            <Textarea
              id="reason-text"
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setError("");
              }}
              rows={3}
              className="rounded-xl"
              aria-invalid={!!error}
            />
            {error && <p role="alert" className="text-xs font-medium text-destructive">{error}</p>}
          </div>
          {withExpiry && (
            <div className="space-y-1.5">
              <Label htmlFor="reason-expiry">{t("Expiry date")} <span className="text-muted-foreground">(optional)</span></Label>
              <Input id="reason-expiry" type="date" value={expiry} onChange={(e) => setExpiry(e.target.value)} className="rounded-xl" />
            </div>
          )}
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("Cancel")}</Button>
          <Button variant={destructive ? "destructive" : "default"} onClick={submit}>{t(confirmLabel)}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
