import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function AdminDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  onSubmit,
  submitLabel = "حفظ",
  busy = false,
  wide = false,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`max-h-[92vh] overflow-y-auto ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"}`}>
        <DialogHeader>
          <DialogTitle className="text-start text-lg font-extrabold">{title}</DialogTitle>
          {description ? <DialogDescription className="text-start text-xs">{description}</DialogDescription> : null}
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="space-y-4"
        >
          {children}
          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-full">
              إلغاء
            </Button>
            <Button type="submit" disabled={busy} className="rounded-full px-6 font-bold">
              {busy ? "بيحفظ…" : submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}