import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type WorkCategory = Database["public"]["Enums"]["work_category"];
const categories: WorkCategory[] = ["development", "consulting", "training", "support", "other"];

export interface EditableWorkLog {
  id: string;
  performed_at: string;
  category: string;
  description: string;
  minutes_spent: number;
  organization_name?: string;
}

interface Props {
  log: EditableWorkLog | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function EditWorkLogDialog({ log, onOpenChange, onSuccess }: Props) {
  const queryClient = useQueryClient();
  const [date, setDate] = useState<Date>(new Date());
  const [hours, setHours] = useState("0");
  const [minutes, setMinutes] = useState("0");
  const [category, setCategory] = useState<WorkCategory>("development");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!log) return;
    setDate(new Date(log.performed_at));
    setHours(String(Math.floor(log.minutes_spent / 60)));
    setMinutes(String(log.minutes_spent % 60));
    setCategory(log.category as WorkCategory);
    setDescription(log.description);
    setError(null);
  }, [log]);

  async function save() {
    if (!log) return;
    const h = Number(hours), m = Number(minutes);
    const total = h * 60 + m;
    if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 24 || m < 0 || m > 59) return setError("Enter whole hours (0–24) and minutes (0–59).");
    if (total < 1 || total > 1440) return setError("Enter between 1 minute and 24 hours.");
    const desc = description.trim();
    if (desc.length < 5) return setError("Description must be at least 5 characters.");
    setError(null);
    setSaving(true);
    const { error: rpcError } = await supabase.rpc("update_work_log" as any, {
      p_work_log_id: log.id,
      p_performed_at: date.toISOString(),
      p_category: category,
      p_description: desc,
      p_minutes: total,
    });
    setSaving(false);
    if (rpcError) {
      toast({ title: "Could not update entry", description: rpcError.message, variant: "destructive" });
      return;
    }
    const diff = total - log.minutes_spent;
    toast({
      title: "Entry updated",
      description: diff === 0 ? "Details saved." : diff > 0 ? `${diff} additional minutes consumed from the customer's credits.` : `${-diff} minutes returned to the customer's credits.`,
    });
    queryClient.invalidateQueries();
    onOpenChange(false);
    onSuccess();
  }

  return (
    <Dialog open={!!log} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit work entry</DialogTitle>
          <DialogDescription>
            {log?.organization_name ? `${log.organization_name}. ` : ""}Changing the time adjusts the customer's credits by the difference. The change is recorded in the audit trail.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Date performed</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start font-normal">
                  {format(date, "PPP")}
                  <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={date} onSelect={(d) => d && setDate(d)} disabled={(d) => d > new Date() || d < new Date("2020-01-01")} initialFocus className="p-3 pointer-events-auto" />
              </PopoverContent>
            </Popover>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="edit-hours">Hours</Label>
              <Input id="edit-hours" type="number" min={0} max={24} value={hours} onChange={(e) => setHours(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-minutes">Minutes</Label>
              <Input id="edit-minutes" type="number" min={0} max={59} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as WorkCategory)}>
              <SelectTrigger aria-label="Category"><SelectValue /></SelectTrigger>
              <SelectContent>
                {categories.map((c) => <SelectItem key={c} value={c} className="capitalize">{c[0].toUpperCase() + c.slice(1)}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea id="edit-description" rows={5} maxLength={10000} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>Cancel</Button>
          <Button onClick={save} disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
