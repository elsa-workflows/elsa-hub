import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRadarPublicStories, RADAR_ADOPTION_KEY } from "@/hooks/useRadarAdoption";
import { DEPLOYMENT_MODELS, PRODUCTION_STATUSES, matchesStory, radarRpc } from "@/lib/radarAdoption";
import { RadarChoice } from "./RadarStoryDialog";
import { RadarReferenceDialog } from "./RadarReferenceDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function RadarAdoption() {
  const stories = useRadarPublicStories();
  const aggregate = useQuery({ queryKey: [...RADAR_ADOPTION_KEY,"aggregate"], queryFn: () => radarRpc<number | null>("radar_aggregate_count"), retry: false, staleTime: 0 });
  const [industry,setIndustry] = useState("all"); const [deployment,setDeployment] = useState("all"); const [production,setProduction] = useState("all"); const [reference,setReference] = useState(false);
  const industries = [...new Set((stories.data ?? []).map(s => s.industry).filter(Boolean))].sort();
  const filtered = (stories.data ?? []).filter(s => matchesStory(s,industry === "all" ? null : industry,deployment === "all" ? null : deployment,production === "all" ? null : production));
  return <section aria-labelledby="radar-stories-heading" className="mt-12 space-y-6 border-t border-border bg-background py-8 text-foreground">
    <div className="flex flex-wrap items-start justify-between gap-4"><div className="max-w-2xl"><h2 id="radar-stories-heading" className="text-2xl font-semibold">How organizations use Elsa</h2><p className="mt-2 text-sm text-muted-foreground">Voluntary, self-reported stories. Reviewed for publication, not independently verified or endorsed. Evaluation is not production.</p></div><Button variant="outline" onClick={() => setReference(true)}>Request an independent reference</Button></div>
    <dl className="grid gap-4 border-y border-border py-5 text-sm sm:grid-cols-3">
      <div className="space-y-1">
        <dt className="font-medium text-foreground">Voluntary participation</dt>
        <dd className="text-muted-foreground">Open to teams evaluating or running Elsa. Share only what fits your organization, and edit or withdraw anytime.</dd>
      </div>
      <div className="space-y-1">
        <dt className="font-medium text-foreground">Private by default</dt>
        <dd className="text-muted-foreground">Stories stay private unless you opt into a reviewed public profile, anonymous aggregate counts, or maintainer contact. No telemetry or tracking.</dd>
      </div>
      <div className="space-y-1">
        <dt className="font-medium text-foreground">Moderated reference requests</dt>
        <dd className="text-muted-foreground">Prospective adopters can request an independent reference. Maintainers review each request privately and ask both parties before introducing anyone.</dd>
      </div>
    </dl>
    <div className="grid gap-4 sm:grid-cols-3"><RadarChoice id="adoption-industry" label="Industry" value={industry} options={{ all: "All industries", ...Object.fromEntries(industries.map(i => [i,i])) }} onChange={setIndustry} /><RadarChoice id="adoption-deployment" label="Deployment model" value={deployment} options={{ all:"All deployment models",...DEPLOYMENT_MODELS }} onChange={setDeployment} /><RadarChoice id="adoption-production" label="Production status" value={production} options={{ all:"All production statuses",...PRODUCTION_STATUSES }} onChange={setProduction} /></div>
    {stories.isLoading ? <p role="status">Loading stories…</p> : stories.error ? <p className="text-sm text-muted-foreground">Stories could not be loaded right now. The existing map is unchanged.</p> : !filtered.length ? <p className="text-sm text-muted-foreground">No approved, publicly opted-in stories match these filters.</p> : <div className="grid gap-4 md:grid-cols-2">{filtered.map(s => <article key={s.id} className="space-y-3 rounded-lg border border-border bg-card p-5"><h3 className="text-lg font-semibold break-words">{s.organization_name}</h3><div className="flex flex-wrap gap-2"><Badge variant="outline">Self-reported · reviewed</Badge><Badge variant="secondary">{PRODUCTION_STATUSES[s.production_status]}</Badge><Badge variant="outline">{DEPLOYMENT_MODELS[s.deployment_model]}</Badge></div>{s.industry && <p className="text-sm text-muted-foreground">{s.industry}</p>}{s.use_case && <p className="break-words text-sm">{s.use_case}</p>}{s.story && <p className="whitespace-pre-wrap break-words text-sm">{s.story}</p>}<dl className="space-y-1 text-xs text-muted-foreground">{([["Elsa version",s.elsa_version],["Scale",s.scale],["Using Elsa",s.duration]]).filter(([,v]) => v).map(([label,v]) => <div key={label} className="flex flex-wrap gap-x-2"><dt>{label}:</dt><dd className="break-words">{v}</dd></div>)}</dl></article>)}</div>}
    {aggregate.data != null && <p className="text-sm text-muted-foreground">{aggregate.data} reviewed organizations opted into anonymous aggregate inclusion. This total is separate from map markers and public profiles.</p>}
    <RadarReferenceDialog open={reference} onOpenChange={setReference} />
  </section>;
}