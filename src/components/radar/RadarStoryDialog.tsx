import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useOrganizations } from "@/hooks/useOrganizations";
import { RADAR_ADOPTION_KEY, useRadarPrivateStories } from "@/hooks/useRadarAdoption";
import { DEPLOYMENT_MODELS, PRODUCTION_STATUSES, emptyStory, radarRpc, storyInput, storySchema, type StoryInput } from "@/lib/radarAdoption";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function RadarChoice({ id, label, value, options, onChange }: { id: string; label: string; value: string; options: Record<string, string>; onChange: (value: string) => void }) {
  return <div className="space-y-2"><Label htmlFor={id}>{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger id={id}><SelectValue /></SelectTrigger><SelectContent>{Object.entries(options).map(([key, text]) => <SelectItem key={key} value={key}>{text}</SelectItem>)}</SelectContent></Select></div>;
}
export function RadarStoryDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Share your Elsa story</DialogTitle><DialogDescription>Private by default. Share only what you are comfortable disclosing. No secrets, contact details or infrastructure identifiers.</DialogDescription></DialogHeader>{open && <StoryForm />}</DialogContent></Dialog>;
}
function StoryForm() {
  const { user } = useAuth();
  const { organizations, loading, error: orgError } = useOrganizations();
  const managers = organizations.filter(o => o.role === "owner" || o.role === "admin");
  const rows = useRadarPrivateStories();
  const qc = useQueryClient();
  const [form, setForm] = useState<StoryInput>(emptyStory());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const existing = rows.data?.find(s => s.organization_id === form.organization_id);
  useEffect(() => {
    if (!form.organization_id && managers.length === 1) setForm(emptyStory(managers[0].id));
  }, [form.organization_id, organizations]);
  const chooseOrg = (id: string) => { const row = rows.data?.find(s => s.organization_id === id); setForm(row ? storyInput(row) : emptyStory(id)); setError(""); setSaved(""); };
  // Load the persisted record once the query resolves, and after save/withdraw.
  useEffect(() => {
    const row = rows.data?.find(s => s.organization_id === form.organization_id);
    if (row) setForm(storyInput(row));
  }, [rows.data, form.organization_id]);
  const change = <K extends keyof StoryInput>(key: K, value: StoryInput[K]) => { setForm(f => ({ ...f, [key]: value })); setSaved(""); };
  const save = async (withdraw = false) => {
    setError(""); setSaved("");
    const parsed = storySchema.safeParse(form);
    if (!withdraw && !parsed.success) { setError(parsed.error.issues[0]?.message ?? "Review your entries."); return; }
    setBusy(true);
    try {
      if (withdraw && existing) await radarRpc("radar_withdraw_story", { p_id: existing.id });
      else if (parsed.success) await radarRpc("radar_save_story", { p: parsed.data });
      await qc.invalidateQueries({ queryKey: RADAR_ADOPTION_KEY });
      const message = withdraw ? "All consent withdrawn. Your profile is unpublished." : "Saved privately. Public opt-ins appear only after moderation; edits require a new review.";
      setSaved(message); toast.success(withdraw ? "Consent withdrawn" : "Story saved");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  };
  if (!user) return <div className="space-y-4"><p>Sign in to share a story for an organization you own or manage.</p><Button asChild><Link to="/login?redirect=/community/radar">Sign in</Link></Button></div>;
  if (loading || rows.isLoading) return <p role="status">Loading your organizations…</p>;
  if (orgError || rows.error) return <p role="alert" className="text-destructive">{orgError?.message ?? rows.error?.message}</p>;
  if (!managers.length) return <div className="space-y-4"><p>An organization owner or admin can share and manage its story.</p><Button asChild variant="outline"><Link to="/dashboard">Manage organizations</Link></Button></div>;
  return <form className="space-y-5" onSubmit={e => { e.preventDefault(); void save(); }}>
    <RadarChoice id="story-org" label="Organization" value={form.organization_id} options={Object.fromEntries(managers.map(o => [o.id, o.name]))} onChange={chooseOrg} />
    {existing && <p className="text-sm text-muted-foreground">Current status: {existing.status}. Review checks suitability for publication, not deployment verification.</p>}
    <div className="grid gap-4 sm:grid-cols-2">{([ ["industry", "Industry (optional)", 80], ["elsa_version", "Elsa version (optional)", 32], ["scale", "Scale (optional)", 120], ["duration", "Duration using Elsa (optional)", 120] ] as const).map(([key,label,max]) => <div key={key} className="space-y-2"><Label htmlFor={`story-${key}`}>{label}</Label><Input id={`story-${key}`} maxLength={max} value={form[key]} onChange={e => change(key,e.target.value)} /></div>)}
      <RadarChoice id="story-deployment" label="Deployment model" value={form.deployment_model} options={DEPLOYMENT_MODELS} onChange={v => change("deployment_model",v as StoryInput["deployment_model"])} />
      <RadarChoice id="story-production" label="Production status" value={form.production_status} options={PRODUCTION_STATUSES} onChange={v => change("production_status",v as StoryInput["production_status"])} />
    </div>
    <div className="space-y-2"><Label htmlFor="story-use-case">Use case (optional)</Label><Textarea id="story-use-case" maxLength={300} value={form.use_case} onChange={e => change("use_case",e.target.value)} rows={2} /></div>
    <div className="space-y-2"><Label htmlFor="story-text">Your story (optional)</Label><Textarea id="story-text" maxLength={2000} value={form.story} onChange={e => change("story",e.target.value)} rows={3} /></div>
    <fieldset className="space-y-3 border-t border-border pt-4"><legend className="font-medium">Your independent choices</legend>
      {([ ["consent_public", "Publish my organization name and the profile details above after review."], ["consent_aggregate", "Include my organization in anonymous aggregate statistics, without identifying details."], ["consent_reference", "Allow maintainers to contact me privately about independent reference calls."], ["consent_case_study", "Allow maintainers to contact me privately to discuss a possible case study."] ] as const).map(([key,label]) => <div key={key} className="flex items-start gap-3"><Checkbox id={`story-${key}`} checked={form[key]} onCheckedChange={v => change(key,v === true)} /><Label htmlFor={`story-${key}`} className="text-sm font-normal leading-relaxed">{label}</Label></div>)}
      <p className="text-xs text-muted-foreground">Contact choices use your sign-in email privately. They never publish it or authorize automatic introductions. Case studies need a separate agreement. You can change these choices or withdraw them here. Separately submitted map markers retain their own consent.</p>
    </fieldset>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}{saved && <p role="status" className="text-sm">{saved}</p>}
    <div className="flex flex-wrap gap-2"><Button type="submit" disabled={busy || !form.organization_id}>{busy ? "Saving…" : "Save story & choices"}</Button>{existing && <Button type="button" variant="outline" disabled={busy} onClick={() => void save(true)}>Withdraw all consent & unpublish</Button>}</div>
  </form>;
}