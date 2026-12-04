import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RADAR_ADOPTION_KEY, useRadarReferences } from "@/hooks/useRadarAdoption";
import { DEPLOYMENT_MODELS, PRODUCTION_STATUSES, radarRpc, referenceSchema } from "@/lib/radarAdoption";
import { RadarChoice } from "./RadarStoryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function RadarReferenceDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (value: boolean) => void }) {
  const { user } = useAuth(); const qc = useQueryClient(); const requests = useRadarReferences(open);
  const [industry,setIndustry] = useState(""); const [deployment,setDeployment] = useState("other_unknown"); const [production,setProduction] = useState("unknown");
  const [message,setMessage] = useState(""); const [consent,setConsent] = useState(false); const [busy,setBusy] = useState(false); const [error,setError] = useState(""); const [saved,setSaved] = useState(false);
  const submit = async () => {
    const parsed = referenceSchema.safeParse({ industry, deployment_model: deployment, production_status: production, message, consent_contact: consent }); setError(""); setSaved(false);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Review your request."); return; }
    setBusy(true); try { await radarRpc("radar_request_reference",{ p: parsed.data }); await qc.invalidateQueries({ queryKey: RADAR_ADOPTION_KEY }); setSaved(true); setMessage(""); setConsent(false); } catch(e) { setError(e instanceof Error ? e.message : "Unable to request a reference."); } finally { setBusy(false); }
  };
  const withdraw = async (id: string) => {
    setError(""); setBusy(true);
    try { await radarRpc("radar_withdraw_reference",{p_id:id}); await qc.invalidateQueries({queryKey:RADAR_ADOPTION_KEY}); }
    catch(e) { setError(e instanceof Error ? e.message : "Unable to withdraw request."); }
    finally { setBusy(false); }
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Request an independent reference</DialogTitle><DialogDescription>Maintainers review requests and ask willing participants before arranging an introduction. No contact details are automatically disclosed. A match or reply is not guaranteed.</DialogDescription></DialogHeader>
    {!user ? <Button asChild><Link to="/login?redirect=/community/radar">Sign in to request a reference</Link></Button> : <form className="space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
      <div className="space-y-2"><Label htmlFor="ref-industry">Industry (optional)</Label><Input id="ref-industry" maxLength={80} value={industry} onChange={e => setIndustry(e.target.value)} /></div>
      <RadarChoice id="ref-deployment" label="Deployment of interest" value={deployment} options={DEPLOYMENT_MODELS} onChange={setDeployment} />
      <RadarChoice id="ref-production" label="Production status of interest" value={production} options={PRODUCTION_STATUSES} onChange={setProduction} />
      <div className="space-y-2"><Label htmlFor="ref-message">What would you like to learn?</Label><Textarea id="ref-message" maxLength={1000} value={message} onChange={e => setMessage(e.target.value)} /><p className="text-xs text-muted-foreground">No contact details, secrets, URLs or infrastructure identifiers.</p></div>
      <div className="flex items-start gap-3"><Checkbox id="ref-consent" checked={consent} onCheckedChange={v => setConsent(v === true)} /><Label htmlFor="ref-consent" className="text-sm font-normal leading-relaxed">Maintainers may reply privately to my sign-in email about this request. Do not share it without asking me first.</Label></div>
      {(error || requests.error) && <p role="alert" className="text-sm text-destructive">{error || requests.error?.message}</p>}{saved && <p role="status">Request saved for moderation. No introduction has been sent.</p>}
      <Button disabled={busy || !!requests.error}>{busy ? "Sending…" : "Submit reference request"}</Button>
      {!!requests.data?.length && <div className="border-t border-border pt-3"><h3 className="text-sm font-medium">Your requests</h3><ul className="space-y-2 text-sm text-muted-foreground">{requests.data.map(r => <li key={r.id}><p>{r.message} — {r.status}</p>{r.status !== "withdrawn" && <Button type="button" variant="link" className="h-auto p-0" disabled={busy} onClick={() => void withdraw(r.id)}>Withdraw request & reply consent</Button>}</li>)}</ul></div>}
    </form>}
  </DialogContent></Dialog>;
}