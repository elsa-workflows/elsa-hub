import { Seo } from "@/components/Seo";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Server,
  Layout as LayoutIcon,
  Layers,
  BookOpen,
  Github,
  Package,
  Play,
  ArrowRight,
  Container,
  Code2,
} from "lucide-react";
import { GuideCard, PathCard, CodeBlock } from "@/components/get-started";
import { ScrollReveal } from "@/components/ScrollReveal";
import { Badge } from "@/components/ui/badge";
import {
  ELSA_VERSION,
  ELSA_RELEASE_DATE,
  ELSA_RELEASE_LINKS,
  ELSA_TEMPLATES_VERSION,
  ELSA_TEMPLATES_ELSA_VERSION,
  ELSA_TEMPLATES_RELEASE_URL,
  ELSA_TEMPLATES_NUGET_URL,
  ELSA_TEMPLATES_TARGET_FRAMEWORK,
  ELSA_TEMPLATES_CSHELLS_VERSION,
  ELSA_LATEST_STABLE_VERSION,
  ELSA_LATEST_STABLE_UPGRADE_GUIDE_URL,
  ELSA_3_10_UPGRADE_NOTES_URL,
} from "@/data/elsaVersion";



const paths = [
  {
    icon: Container,
    title: "Try with Docker",
    subtitle: "Explore Elsa in minutes",
    description:
      "Run pre-built containers to experience the workflow engine and visual designer. No development environment required.",
    bestFor: ["Evaluating features", "Quick demonstrations", "First-time exploration"],
    href: "/get-started/docker",
    cta: "Launch Containers",
  },
  {
    icon: Package,
    title: "Use a Template",
    subtitle: "Scaffold with dotnet new",
    description:
      "Generate a ready-to-run Elsa solution from the official .NET templates. Pick Server, Studio, or a combined solution and choose persistence, hosting, and auth.",
    bestFor: ["Fastest .NET start", "Production-shaped layout", "Consistent project structure"],
    href: "#templates",
    cta: "See Templates",
    badge: "New",
  },
  {
    icon: Code2,
    title: "Build Your Own",
    subtitle: "Create a custom solution",
    description: "Set up Elsa in your own ASP.NET Core project with full control over configuration and deployment.",
    bestFor: ["Production applications", "Custom integrations", "Full flexibility"],
    href: "#build-your-own",
    cta: "Choose Setup",
  },
];


const guides = [
  {
    icon: Server,
    title: "Elsa Server",
    description:
      "Build a workflow engine backend with REST APIs. Ideal when you need a headless workflow service or want to use your own frontend.",
    bestFor: ["API-first architectures", "Microservices", "Custom frontends"],
    href: "/get-started/elsa-server",
  },
  {
    icon: LayoutIcon,
    title: "Elsa Studio",
    description:
      "Set up the visual workflow designer. Connects to an existing Elsa Server to provide a complete management UI.",
    bestFor: ["Separate backend and frontend", "Existing Elsa Server users", "Custom branding needs"],
    href: "/get-started/elsa-studio",
  },
  {
    icon: Layers,
    title: "Elsa Server + Studio",
    description:
      "Create a single application that runs both the workflow engine and designer together. The quickest path to a complete solution.",
    bestFor: ["Getting started quickly", "Demos and prototypes", "Small to medium deployments"],
    href: "/get-started/elsa-server-and-studio",
    badge: "Recommended",
  },
];

const resources = [
  {
    icon: BookOpen,
    title: "Documentation",
    description: "Comprehensive guides and API reference",
    href: "https://docs.elsaworkflows.io/",
    cta: "Read Docs",
  },
  {
    icon: Github,
    title: "GitHub Repository",
    description: "Source code, issues, and contributions",
    href: "https://github.com/elsa-workflows/elsa-core",
    cta: "View Source",
  },
  {
    icon: Package,
    title: "NuGet Packages",
    description: "All available Elsa packages",
    href: "https://www.nuget.org/packages?q=elsa&includeComputedFrameworks=true&prerel=true",
    cta: "Browse Packages",
  },
  {
    icon: Play,
    title: "Sample Projects",
    description: "Example implementations and demos",
    href: "https://github.com/elsa-workflows/elsa-samples",
    cta: "View Samples",
  },
];

export default function GetStarted() {
  return (
    <Layout>
      <Seo path="/get-started" title="Get started with the workflow and BPMN engine for .NET" description={`Setup guides for Elsa Server, Elsa Studio, a combined host, or Docker. Elsa ${ELSA_VERSION} ships Elsa.Bpmn, Elsa.Bpmn.Interchange, and User Tasks.`} />
      {/* Hero */}
      <section className="py-16 md:py-24 bg-gradient-to-b from-primary/5 to-transparent">
        <div className="container">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">Get Started with Elsa</h1>
            <p className="text-xl text-muted-foreground">
              Whether you want to explore Elsa quickly or build a production solution, we have you covered.
              Elsa {ELSA_VERSION} ships <code className="font-mono text-base">Elsa.Bpmn</code>,{" "}
              <code className="font-mono text-base">Elsa.Bpmn.Interchange</code>, and User Tasks in Core —
              register them on the server when you need BPMN execution,{" "}
              <code className="font-mono text-base">.bpmn</code> import and export, or human tasks.
            </p>
          </div>
        </div>
      </section>

      {/* Latest release */}
      <section id="latest-release" className="py-10 md:py-12 border-y border-border/60 scroll-mt-20">
        <div className="container">
          <div className="max-w-4xl rounded-lg border bg-card p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h2 className="text-2xl font-bold">Latest stable release: Elsa {ELSA_VERSION}</h2>
              <Badge variant="secondary" className="font-mono">{ELSA_RELEASE_DATE}</Badge>
            </div>
            <p className="text-muted-foreground mb-5">
              Elsa {ELSA_VERSION} is a patch release on top of 3.12.0. It changes how external
              identity provider connections are managed on multi-tenant hosts and fixes Liquid
              expressions that read <code className="font-mono">DataSet</code> and{" "}
              <code className="font-mono">DataTable</code> values.{" "}
              <a href="https://github.com/elsa-workflows/elsa-core/releases/tag/3.12.0" target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">Elsa 3.12.0</a>{" "}
              added Rebus as an option for distributed workflow dispatch, dropped .NET 8, added
              collection and dictionary activity inputs, and fixed a broad set of runtime, tenancy,
              HTTP and Studio issues. Since 3.12.0, the combined Server + Studio Docker image is built
              from the Server + Studio host again, as in 3.11.1. Core, Studio and Extensions packages are published
              together as {ELSA_VERSION} from the elsa-core repository, so upgrade the Elsa.*
              packages you use together, and read the upgrade notes before you move.{" "}
              <code className="font-mono">Elsa.Templates</code> stays at {ELSA_TEMPLATES_VERSION}.
              The legacy <code className="font-mono">Elsa.Secrets.Api</code>,{" "}
              <code className="font-mono">Elsa.Secrets.Core</code>,{" "}
              <code className="font-mono">Elsa.Secrets.Management</code>,{" "}
              <code className="font-mono">Elsa.Secrets.Models</code> and{" "}
              <code className="font-mono">Elsa.Secrets.Scripting</code> packages stay at 3.9.0.
            </p>

            <h3 className="font-semibold mb-2 text-sm">Before you upgrade to {ELSA_VERSION}</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">Identity secrets are required.</strong> The reference
                server ships no usable admin credentials or API keys. Configure the initial
                user/application yourself, and set a JWT signing key of at least 32 printable ASCII
                characters with no surrounding whitespace (
                <code className="font-mono">Identity__Tokens__SigningKey</code>). Known public defaults are
                accepted only in <code className="font-mono">Development</code> or{" "}
                <code className="font-mono">Demo</code>. Outside those environments the Community
                images start without the key, but every request, including login, then fails with
                an empty HTTP 500, so always set the key when running them outside Development.
              </li>
              <li>
                <strong className="text-foreground">CLR access in JavaScript is opt-in.</strong>{" "}
                Workflows whose JavaScript uses CLR types need{" "}
                <code className="font-mono">JavaScript__AllowClrAccess=true</code>.
              </li>
              <li>
                <strong className="text-foreground">Rotate default container credentials</strong> if
                you ran older Community image tags, and remove duplicate default-tenant labels on
                SQLite or MySQL (the same label name under both a NULL and an empty tenant id)
                before upgrading.
              </li>
              <li>
                <strong className="text-foreground">.NET 8 is no longer supported.</strong> 3.12
                packages target .NET 9 and .NET 10. If you are on .NET 8, stay on 3.11.x: that line
                gets bug and security fixes until 3.13 ships, then security-only fixes for 3 more
                months.
              </li>
              <li>
                <strong className="text-foreground">MySQL needs .NET 9.</strong> The MySQL Entity
                Framework Core providers ship for .NET 9 only until their MySQL provider supports
                .NET 10. A .NET 10 project that references them fails to restore.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">If you are already on 3.12.0</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">External identity provider connections on multi-tenant hosts.</strong>{" "}
                Since 3.12.1, managing external identity provider connections on multi-tenant hosts
                requires host authority. To keep a specific tenant's administrators able to manage
                them, add that tenant's id to{" "}
                <code className="font-mono">ExternalAuthenticationOptions.HostAdministratorTenantIds</code>{" "}
                (use <code className="font-mono">""</code> for the default tenant). Single-tenant hosts
                are unchanged.
              </li>
              <li>
                <strong className="text-foreground">Stricter host authority check.</strong>{" "}
                Since 3.12.1, <code className="font-mono">TenantAdministration.HasHostAuthority</code>{" "}
                no longer treats a principal as host if any of its authenticated identities is bound
                to a tenant. This affects tenant-administration endpoints for principals that carry
                more than one identity.
              </li>
              <li>
                <strong className="text-foreground">New <code className="font-mono">Elsa.Common.Multitenancy.ITenancyStatus</code> interface.</strong>{" "}
                Added in 3.12.1, it reports whether tenancy is enabled.{" "}
                <code className="font-mono">TryAddTenancyStatus()</code> on{" "}
                <code className="font-mono">IServiceCollection</code> registers the default
                implementation; hosts that already use the Tenants feature get it automatically, and a
                custom implementation can be registered before it.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">If you are upgrading from 3.11.x or earlier</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                Also read the 3.12.1 changes listed above under "If you are already on 3.12.0".
              </li>
              <li>
                <strong className="text-foreground">Scripts see read-only HTTP requests and DataSets.</strong>{" "}
                By default, JavaScript and Liquid expressions get a read-only view of{" "}
                <code className="font-mono">HttpRequest</code>, and JavaScript expressions get a
                read-only view of <code className="font-mono">DataSet</code>. Credential headers,
                cookies, claims, <code className="font-mono">Body</code>,{" "}
                <code className="font-mono">Form</code> and <code className="font-mono">Response</code>{" "}
                are left out of the request view. Use <code className="font-mono">ParsedContent</code>{" "}
                and <code className="font-mono">Files</code> for the request body and uploads, and{" "}
                <code className="font-mono">WriteHttpResponse</code> to write a response. C# activity
                code and C# or Python scripts are unchanged. To get the live objects back, set{" "}
                <code className="font-mono">AllowLiveHttpRequestAccess = true</code> (JavaScript or
                Liquid) and <code className="font-mono">AllowLiveDataSetAccess = true</code> (JavaScript).
                The bundled server hosts also read{" "}
                <code className="font-mono">JavaScript:AllowLiveHttpRequestAccess</code>,{" "}
                <code className="font-mono">JavaScript:AllowLiveDataSetAccess</code> and, where Liquid
                is enabled, <code className="font-mono">Liquid:AllowLiveHttpRequestAccess</code>.
              </li>
              <li>
                <strong className="text-foreground">Messaging on multi-tenant hosts.</strong> With
                multitenancy enabled, MQTT, Azure Service Bus, Kafka and Rebus deliver each message as
                the tenant that owns it. Hosts without tenancy need no changes. For MQTT, map each
                topic filter to its tenant in <code className="font-mono">MqttOptions.TopicTenantMappings</code>{" "}
                before upgrading, including an entry with <code className="font-mono">""</code> for the
                default tenant; messages on unmapped topics are dropped by default. For Azure Service
                Bus, give each tenant its own queue or subscription. For Kafka, a named tenant's
                bookmarks resume only when the message carries the matching tenant header.
              </li>
              <li>
                <strong className="text-foreground">Rebus for distributed dispatch.</strong> Rebus is
                the distributed dispatch option for 3.12, with RabbitMQ and Azure Service Bus
                transports. The MassTransit 8 extension stays available under its current package IDs,
                but MassTransit v9 is not supported with 3.12. If you switch from MassTransit to Rebus,
                drain the MassTransit queues first, and don't run MassTransit and Rebus nodes against
                the same dispatch queues at the same time.
              </li>
              <li>
                <strong className="text-foreground">Tenant on saved workflow state.</strong>{" "}
                <code className="font-mono">WorkflowState</code> now stores the owning tenant. Instances
                on a named (non-default) tenant that are in the middle of an admission checkpoint
                during the upgrade fail the next admission check and must be re-run.{" "}
                <code className="font-mono">RunWorkflowOptions.TenantId</code> is removed.
              </li>
              <li>
                <strong className="text-foreground">Custom shells in the modular server.</strong> Custom
                shells in <code className="font-mono">Elsa.ModularServer.Web</code> no longer get
                external authentication by default; enable it explicitly if a custom shell needs it. A
                custom shell that enables external authentication now needs a valid{" "}
                <code className="font-mono">Identity:SigningKey</code>.
              </li>
              <li>
                <strong className="text-foreground">Custom expired-secret cleanup.</strong> A custom{" "}
                <code className="font-mono">IExpiredSecretsUpdater</code> is now called once per cycle
                instead of once per tenant, and must scan all tenants itself.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">If you are already on 3.11.0</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">Combined Docker image:</strong> if you pinned{" "}
                <code className="font-mono">elsa-server-and-studio-v3:3.10.3</code> or switched to the
                separate <code className="font-mono">elsa-server-v3</code> and{" "}
                <code className="font-mono">elsa-studio-v3</code> images because of the 3.11.0 known
                issue, you can move to <code className="font-mono">elsa-server-and-studio-v3:{ELSA_VERSION}</code>.
                Studio is served at <code className="font-mono">/</code>, and{" "}
                <code className="font-mono">/health/live</code> and{" "}
                <code className="font-mono">/health/ready</code> respond as in 3.10.3. Use the same
                environment settings as for 3.10.3.
              </li>
              <li>
                <strong className="text-foreground">No new migrations.</strong>{" "}
                <code className="font-mono">Elsa.Http</code> gains an optional{" "}
                <code className="font-mono">IHttpWorkflowUnmatchedHandler</code> hook for hosts that
                handle unmatched HTTP workflow requests; default hosts behave as in 3.11.0.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">If you are already on 3.10.3</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">No new database migrations</strong> from the 3.10.x
                patch line. If you are coming from 3.9 or an earlier 3.10 release, also read the
                3.10.1, 3.10.2 and 3.10.3 notes.
              </li>
              <li>
                <strong className="text-foreground">Workflows registered in code are built once per container.</strong>{" "}
                <code className="font-mono">AddWorkflow&lt;T&gt;()</code> workflows are no longer built once
                per tenant: <code className="font-mono">IWorkflow.Build</code> runs once, in the scope of the
                first activated tenant. Make sure <code className="font-mono">Build</code> does not read
                tenant-scoped services.
              </li>
              <li>
                <strong className="text-foreground">Recovery and recurring tasks run once per host.</strong>{" "}
                Interrupted-workflow recovery runs once after all tenants are activated, and recurring
                tasks use one timer per task type. Intervals are measured between run starts, and a run
                longer than its interval skips ticks instead of overlapping.
              </li>
              <li>
                <strong className="text-foreground">Output converter <code className="font-mono">SettingsSchema</code> is no longer evaluated by the server.</strong>{" "}
                Custom converters that relied on the schema must move their checks into{" "}
                <code className="font-mono">ValidateSettings</code>. The JsonSchema.Net dependency is
                removed from <code className="font-mono">Elsa.Workflows.Core</code>.
              </li>
              <li>
                <strong className="text-foreground">BPMN:</strong> <code className="font-mono">Bpmn.*</code>{" "}
                moves to 0.4.0, which is breaking for custom BPMN code.
              </li>
              <li>
                <strong className="text-foreground">Quartz timer and cron triggers</strong> now run in the
                trigger's tenant scope, so triggers of non-default tenants fire. Review custom job code
                that assumed the default tenant.
              </li>
              <li>
                <strong className="text-foreground">Opt-in only:</strong> parallel tenant activation and
                fail-closed tenant resolution are off by default. The default behaviour is unchanged.
              </li>
              <li>
                <strong className="text-foreground">Combined Docker image:</strong> skip{" "}
                <code className="font-mono">elsaworkflows/elsa-server-and-studio-v3:3.11.0</code>, which
                doesn't include Elsa Studio. Use {ELSA_VERSION}.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">If you are already on 3.10.1 or 3.10.2</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">HTTP bookmark resumes can return 409.</strong>{" "}
                A request that cannot get the instance lock within the configured limit, or within
                a shorter positive HTTP Endpoint request timeout, gets HTTP 409. A request for a
                bookmark that has already been consumed, or for an instance that has finished, gets
                HTTP 404. Clients that retry should treat 409 as try again later and 404 as already
                handled.
              </li>
              <li>
                <strong className="text-foreground">Secrets and Connections follow your configured schema.</strong>{" "}
                If you kept Secrets or Connections on the <code className="font-mono">Elsa</code> schema
                because earlier 3.10 releases hard-coded it, they now follow your configured EF Core
                schema. Check where those tables live before you change the schema setting.
              </li>
              <li>
                <strong className="text-foreground">Proto.Actor clusters:</strong> roll every node to{" "}
                {ELSA_VERSION} so all nodes forward the tenant header.
              </li>
            </ul>
            <h3 className="font-semibold mb-2 text-sm">Coming from 3.8 or earlier, also note:</h3>
            <ul className="text-sm text-muted-foreground list-disc pl-5 space-y-1.5 mb-5">
              <li>
                <strong className="text-foreground">The localhost SecurityRoot grant is gone.</strong>{" "}
                <code className="font-mono break-all">EnableLocalHostPermissionGrantForSecurityRoot()</code> was
                removed in 3.9.0. Localhost requests get no special access. Bootstrap the first admin with{" "}
                <code className="font-mono">UseDefaultAdmin(...)</code> or an admin API key.
              </li>
              <li>
                <strong className="text-foreground">Permissions are <code className="font-mono">resource:verb</code>.</strong>{" "}
                Since 3.9.0, legacy strings such as <code className="font-mono">read:workflow-definitions</code> no
                longer grant anything. <code className="font-mono">*</code> still means everything, so
                a seeded admin role keeps working.{" "}
                <code className="font-mono">exec:csharp-expressions</code> /{" "}
                <code className="font-mono">exec:python-expressions</code> are removed;{" "}
                <code className="font-mono">AllowHostCodeExecution</code> is the only control for C#
                and Python, and they are not sandboxes.
              </li>
              <li>
                <strong className="text-foreground">Access tokens default to 15 minutes</strong>{" "}
                (was 1 hour, changed in 3.9.0). A lifetime you set explicitly still applies.
              </li>
              <li>
                <strong className="text-foreground">Studio and Core must be the same version,</strong>{" "}
                and you must select exactly one authentication provider. Legacy Elsa.Studio.Login, Elsa Identity,
                direct OIDC and brokered External Authentication must not be mixed. These rules shipped in 3.9.0
                and still apply.
              </li>
            </ul>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <a href={ELSA_RELEASE_LINKS.core} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-primary hover:gap-3 transition-all">
                <Github className="h-4 w-4" /> Elsa Core {ELSA_VERSION} release notes <ArrowRight className="h-4 w-4" />
              </a>
              <span className="text-muted-foreground">·</span>
              <a href={ELSA_RELEASE_LINKS.studio} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-primary hover:gap-3 transition-all">
                <Github className="h-4 w-4" /> Elsa Studio {ELSA_VERSION} <ArrowRight className="h-4 w-4" />
              </a>
              <span className="text-muted-foreground">·</span>
              <a href={ELSA_RELEASE_LINKS.extensions} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-medium text-primary hover:gap-3 transition-all">
                <Github className="h-4 w-4" /> Elsa Extensions {ELSA_VERSION} <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </section>


      {/* Choose Your Path */}
      <section className="py-16 md:py-20">
        <div className="container">
          <ScrollReveal>
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Choose Your Path</h2>
              <p className="text-muted-foreground max-w-2xl">
                Just want to explore? Try our Docker containers. Want the fastest .NET start? Use a template. Need full control? Build your own.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {paths.map((path, index) => (
              <ScrollReveal key={path.title} delay={index * 100}>
                <PathCard {...path} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Templates */}
      <section id="templates" className="py-16 md:py-20 bg-surface-subtle scroll-mt-20">
        <div className="container">
          <ScrollReveal>
            <div className="mb-10 max-w-3xl">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-bold">Scaffold with .NET Templates</h2>
                <Badge variant="secondary">New</Badge>
              </div>
              <p className="text-muted-foreground">
                The <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-muted border">Elsa.Templates</code> package
                ships official <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-muted border">dotnet new</code> templates
                for Elsa Server, Elsa Studio, and a combined solution. The{" "}
                <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-muted border">{ELSA_TEMPLATES_VERSION}</code>{" "}
                templates reference Elsa Core and Elsa Studio at {ELSA_TEMPLATES_ELSA_VERSION}, CShells{" "}
                <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-muted border">{ELSA_TEMPLATES_CSHELLS_VERSION}</code>,
                and generate <strong>.NET 10</strong> (
                <code className="font-mono text-sm px-1.5 py-0.5 rounded bg-muted border">{ELSA_TEMPLATES_TARGET_FRAMEWORK}</code>)
                projects.
              </p>
              <p className="text-sm text-muted-foreground mt-4 rounded-md border border-border/70 bg-background p-4">
                <strong className="text-foreground">Release status:</strong> the {ELSA_TEMPLATES_VERSION} template
                package is published on{" "}
                <a href={ELSA_TEMPLATES_NUGET_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  NuGet
                </a>{" "}
                and tagged in{" "}
                <a href={ELSA_TEMPLATES_RELEASE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                  the {ELSA_TEMPLATES_VERSION} release
                </a>.
              </p>

            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
            <ScrollReveal>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-1">1. Install the templates</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Elsa.Templates is released separately and this version generates projects using Elsa {ELSA_TEMPLATES_ELSA_VERSION}.
                  </p>
                  <CodeBlock language="bash" code={`dotnet new install Elsa.Templates@${ELSA_TEMPLATES_VERSION}`} />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Sign in to the generated app</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Generated <code className="font-mono px-1 py-0.5 rounded bg-muted border">Development</code>{" "}
                    settings include a sample administrator:{" "}
                    <code className="font-mono px-1 py-0.5 rounded bg-muted border">admin</code> /{" "}
                    <code className="font-mono px-1 py-0.5 rounded bg-muted border">password</code>. Outside
                    Development there are no built-in credentials — the identity source, administrator bootstrap
                    and JWT signing key are deployment-owned settings you must provide yourself.
                    On first start a freshly generated server may log that no users exist; sign-in still
                    works with the Development administrator.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Migrating an existing solution instead of scaffolding a new one? Follow the{" "}
                    <a href={ELSA_LATEST_STABLE_UPGRADE_GUIDE_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                      upgrade guide for {ELSA_LATEST_STABLE_VERSION}
                    </a>
                    {" "}and the{" "}
                    <a href={ELSA_3_10_UPGRADE_NOTES_URL} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">
                      3.10 upgrade notes
                    </a>. Older template packages (3.7.0 / 3.7.1) generated Elsa 3.7.0 references and required a
                    manual package bump; that workaround is no longer the recommended path.
                  </p>
                </div>
              </div>
            </ScrollReveal>



            <ScrollReveal delay={100}>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-1">2. Create a project</h3>
                  <p className="text-sm text-muted-foreground mb-3">Pick the template that fits your setup.</p>
                  <CodeBlock
                    language="bash"
                    title="Elsa Server + Studio (recommended)"
                    code={`dotnet new elsa-combined -n MyElsaApp \\
  --feature-model static \\
  --studio-hosting server`}
                  />
                </div>
                <CodeBlock
                  language="bash"
                  title="Elsa Server only"
                  code={`dotnet new elsa-server -n MyElsaServer \\
  --feature-model static \\
  --persistence sqlite`}
                />
                <CodeBlock
                  language="bash"
                  title="Elsa Studio only"
                  code={`dotnet new elsa-studio -n MyElsaStudio \\
  --hosting server \\
  --auth-provider elsa-identity`}
                />
              </div>
            </ScrollReveal>
          </div>


          <ScrollReveal delay={200}>
            <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl">
              <div className="rounded-lg border bg-background p-5">
                <h4 className="font-semibold mb-2 text-sm">Feature model</h4>
                <p className="text-xs text-muted-foreground">
                  <code className="font-mono">--feature-model static</code> for compile-time registration, or{" "}
                  <code className="font-mono">shell</code> for runtime CShells.
                </p>
              </div>
              <div className="rounded-lg border bg-background p-5">
                <h4 className="font-semibold mb-2 text-sm">Persistence</h4>
                <p className="text-xs text-muted-foreground">
                  EF Core providers: <code className="font-mono">sqlite</code>,{" "}
                  <code className="font-mono">sqlserver</code>, <code className="font-mono">postgresql</code>,{" "}
                  <code className="font-mono">oracle</code>.
                </p>
              </div>
              <div className="rounded-lg border bg-background p-5">
                <h4 className="font-semibold mb-2 text-sm">Studio hosting, auth &amp; modules</h4>
                <p className="text-xs text-muted-foreground">
                  Hosting: <code className="font-mono">server</code>, <code className="font-mono">wasm</code>,{" "}
                  <code className="font-mono">hybrid</code>. Auth: <code className="font-mono">elsa-identity</code>,{" "}
                  <code className="font-mono">open-id-connect</code>, <code className="font-mono">elsa-login</code>. Add{" "}
                  <code className="font-mono">--with-labels</code> for the Labels module. Hybrid output adds a WASM
                  client and reads <code className="font-mono">Studio:HostingModel</code> at runtime.
                </p>
              </div>

            </div>
          </ScrollReveal>

          <ScrollReveal delay={300}>
            <div className="mt-8 flex flex-wrap items-center gap-3 text-sm">
              <a
                href="https://github.com/elsa-workflows/elsa-templates"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-primary hover:gap-3 transition-all"
              >
                <Github className="h-4 w-4" />
                elsa-workflows/elsa-templates
                <ArrowRight className="h-4 w-4" />
              </a>
              <span className="text-muted-foreground">·</span>
              <a
                href="https://www.nuget.org/packages/Elsa.Templates"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-medium text-primary hover:gap-3 transition-all"
              >
                <Package className="h-4 w-4" />
                Elsa.Templates on NuGet
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </ScrollReveal>
        </div>
      </section>


      {/* Build Your Own - Guide Cards */}
      <section id="build-your-own" className="py-16 md:py-20 bg-surface-subtle scroll-mt-20">
        <div className="container">
          <ScrollReveal>
            <div className="mb-12">
              <h2 className="text-2xl font-bold mb-4">Build Your Own</h2>
              <p className="text-muted-foreground max-w-2xl">
                Elsa Workflows offers flexible deployment options. Select the setup that matches your architecture.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.map((guide, index) => (
              <ScrollReveal key={guide.title} delay={index * 100}>
                <GuideCard {...guide} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Resources */}
      <section className="py-16 md:py-24">
        <div className="container">
          <ScrollReveal>
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold mb-4">Resources & Documentation</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to master Elsa Workflows.
              </p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {resources.map((resource, index) => (
              <ScrollReveal key={resource.title} delay={index * 100}>
                <a href={resource.href} target="_blank" rel="noopener noreferrer" className="group block h-full">
                  <Card className="h-full hover:border-primary/50 transition-all hover:shadow-lg">
                    <CardHeader>
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2 group-hover:bg-primary/20 transition-colors">
                        <resource.icon className="h-5 w-5 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{resource.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>
                      <span className="text-sm font-medium text-primary inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                        {resource.cta}
                        <ArrowRight className="h-4 w-4" />
                      </span>
                    </CardContent>
                  </Card>
                </a>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
