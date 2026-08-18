// Design system: Sentinel Mission Control — operational overlays remain evidence-led, dense, calm, and visibly accountable.
import { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Command,
  Database,
  FileText,
  LoaderCircle,
  Map,
  Search,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react";

type SelectedCorridor = { name: string; score: number; level: string; detail: string; color: string };

interface OperationalOverlaysProps {
  commandOpen: boolean;
  caseOpen: boolean;
  dataStatusOpen: boolean;
  briefOpen: boolean;
  helpOpen: boolean;
  selectedMarker: SelectedCorridor;
  onCloseCommand: () => void;
  onCloseCase: () => void;
  onCloseDataStatus: () => void;
  onCloseBrief: () => void;
  onCloseHelp: () => void;
  onOpenCase: () => void;
  onOpenDataStatus: () => void;
  onOpenBrief: () => void;
  onOpenCommand: () => void;
  onNavigate: (view: string) => void;
  onNotify: (title: string, detail: string) => void;
  onPersistCase: (status: "open" | "assigned" | "documented") => void;
  casePersistence: { state: "ready" | "sign-in" | "saving" | "saved"; recordId?: number; status?: "open" | "assigned" | "documented" | "closed" };
  liveContextStatus: { state: "live" | "loading" | "exception"; source?: string; observedAt?: string; errorMessage?: string };
  incidentContextStatus: { state: "live" | "loading" | "exception"; source?: string; fetchedAt?: string; incidentCount?: number; coverageNote?: string; errorMessage?: string };
  onRetryLiveContext: () => void;
  onRetryIncidentContext: () => void;
}

const quickActions = [
  { icon: Search, label: "Inspect selected corridor", note: "Open spatial context and evidence", key: "Risk Map" },
  { icon: ClipboardCheck, label: "Create an escalation case", note: "Assign, document, and track review", key: "case" },
  { icon: Activity, label: "Review model health", note: "Calibration, drift, and data quality", key: "Model Center" },
  { icon: FileText, label: "Generate a command brief", note: "Summarize current operational context", key: "brief" },
  { icon: Database, label: "Open data diagnostics", note: "Loading, empty, and exception states", key: "data" },
];

export default function OperationalOverlays({ commandOpen, caseOpen, dataStatusOpen, briefOpen, helpOpen, selectedMarker, onCloseCommand, onCloseCase, onCloseDataStatus, onCloseBrief, onCloseHelp, onOpenCase, onOpenDataStatus, onOpenBrief, onOpenCommand, onNavigate, onNotify, onPersistCase, casePersistence, liveContextStatus, incidentContextStatus, onRetryLiveContext, onRetryIncidentContext }: OperationalOverlaysProps) {
  const [query, setQuery] = useState("");
  const [assigned, setAssigned] = useState(false);
  const [documented, setDocumented] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const actions = useMemo(() => quickActions.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()) || item.note.toLowerCase().includes(query.toLowerCase())), [query]);

  const handleAction = (key: string, label: string) => {
    if (key === "case") { onCloseCommand(); onOpenCase(); return; }
    if (key === "data") { onCloseCommand(); onOpenDataStatus(); return; }
    if (key === "brief") { onCloseCommand(); onOpenBrief(); return; }
    onCloseCommand(); onNavigate(key); onNotify(label, "The selected operational workspace is now in focus.");
  };

  return <>
    {commandOpen && <div className="ops-backdrop" role="presentation" onMouseDown={onCloseCommand}>
      <section className="command-palette" role="dialog" aria-modal="true" aria-labelledby="command-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="command-search"><Search size={17} /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search commands, workspaces, or reports…" aria-label="Search operational commands" /><kbd>ESC</kbd><button onClick={onCloseCommand} aria-label="Close command center"><X size={16} /></button></div>
        <div className="command-palette-body"><div className="command-intro"><span className="command-mark"><Command size={16} /></span><div><p className="section-label">Operational command center</p><h2 id="command-title">Choose the next action</h2><small>Navigate with intention. Every decision links back to current evidence.</small></div></div><p className="command-group-label">Suggested actions</p><div className="command-actions">{actions.length > 0 ? actions.map((action) => <button key={action.label} onClick={() => handleAction(action.key, action.label)}><span className="command-action-icon"><action.icon size={16} /></span><span><b>{action.label}</b><small>{action.note}</small></span><ArrowRight size={15} /></button>) : <div className="command-empty"><Search size={18} /><b>No matching commands</b><span>Try a risk, case, model, or data-related phrase.</span></div>}</div></div>
        <div className="command-palette-footer"><span><kbd>↑↓</kbd> Navigate</span><span><kbd>↵</kbd> Select</span><span><kbd>⌘ K</kbd> Reopen</span></div>
      </section>
    </div>}

    {caseOpen && <div className="case-layer" role="presentation" onMouseDown={onCloseCase}>
      <aside className="case-drawer" role="dialog" aria-modal="true" aria-labelledby="case-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="case-drawer-head"><div><p className="section-label">Decision workflow · account-backed when signed in</p><h2 id="case-title">Escalation case</h2></div><button onClick={onCloseCase} aria-label="Close escalation case"><X size={17} /></button></div>
        <div className="case-id-row"><span>{casePersistence.recordId ? `CASE RG-${casePersistence.recordId}` : "UNSAVED DRAFT"}</span><em className={documented || casePersistence.status === "documented" ? "case-complete" : ""}><i /> {casePersistence.state === "saving" ? "Saving" : documented || casePersistence.status === "documented" ? "Documented" : casePersistence.state === "sign-in" ? "Sign in to save" : "Open review"}</em></div>
        <div className="case-corridor"><div className={`case-score ${selectedMarker.color}`}><b>—</b><small>risk</small></div><div><h3>{selectedMarker.name}</h3><p>Selected operational area · weather, traffic, and incident-source availability are reviewed separately.</p></div></div>
        <div className="case-progress"><div><span>Case completeness</span><b>{documented ? "100%" : assigned ? "75%" : "50%"}</b></div><i style={{ width: documented ? "100%" : assigned ? "75%" : "50%" }} /></div>
        <div className="case-section"><p className="section-label">Recommended action sequence</p><ol className="case-steps"><li className="complete"><span><CheckCircle2 size={14} /></span><div><b>Review connected context</b><small>Check current weather, traffic coverage, and the selected-area incident query in Data diagnostics.</small></div></li><li className={assigned ? "complete" : "active"}><span>{assigned ? <CheckCircle2 size={14} /> : "2"}</span><div><b>Assign operational owner</b><small>Route the review to the Traffic Safety Desk with a 30-minute acknowledgement target.</small></div></li><li className={documented ? "complete" : assigned ? "active" : ""}><span>{documented ? <CheckCircle2 size={14} /> : "3"}</span><div><b>Document the disposition</b><small>Record a policy-led rationale; no validated model score is available in this release.</small></div></li></ol></div>
        <div className="case-section"><p className="section-label">Source snapshot</p><div className="case-evidence"><span><i className="cyan" /> Weather context <b>Open-Meteo</b></span><span><i className="amber" /> Traffic layer <b>Coverage-dependent</b></span><span><i className="coral" /> Incident context <b>TomTom · selected area</b></span></div></div>
        <div className="case-actions"><button className="case-secondary" onClick={() => { setDraftReady(true); onCloseCase(); onOpenBrief(); }}><FileText size={15} /> {draftReady ? "Open briefing" : "Draft briefing"}</button><button className="case-secondary" disabled={casePersistence.state === "saving"} onClick={() => onPersistCase("open")}><Database size={15} /> {casePersistence.state === "saving" ? "Saving record" : casePersistence.recordId ? "Review record saved" : casePersistence.state === "sign-in" ? "Sign in to save" : "Save review record"}</button><button className="case-primary" disabled={casePersistence.state === "saving"} onClick={() => { setAssigned(true); onPersistCase("assigned"); onNotify("Assigned to Traffic Safety Desk", "The operational assignment is now visible and will be stored for signed-in users."); }}><UserPlus size={15} /> {assigned ? "Assigned · review in progress" : "Assign to safety desk"}</button>{assigned && <button className="case-secondary case-disposition" disabled={casePersistence.state === "saving"} onClick={() => { setDocumented(true); onPersistCase("documented"); onNotify("Disposition documented", "The documented status is stored for signed-in users."); }}><CheckCircle2 size={15} /> {documented ? "Disposition recorded" : "Document disposition"}</button>}</div>
        <div className="case-guardrail"><ShieldCheck size={14} /><span>Decision-support guardrail: actions should be based on validated operational policy. This release does not show a model risk score or claim nationwide incident completeness.</span></div>
      </aside>
    </div>}

    {dataStatusOpen && <div className="ops-backdrop" role="presentation" onMouseDown={onCloseDataStatus}>
      <section className="data-diagnostics" role="dialog" aria-modal="true" aria-labelledby="data-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="data-diagnostics-head"><div><p className="section-label">Live-source transparency</p><h2 id="data-title">Data diagnostics</h2><p>Review live-source coverage, refresh states, and the inputs that remain intentionally unavailable.</p></div><button onClick={onCloseDataStatus} aria-label="Close data diagnostics"><X size={17} /></button></div>
        <div className="data-tabs" aria-label="Current connected source status"><button className={liveContextStatus.state === "live" && incidentContextStatus.state === "live" ? "active" : ""} type="button" disabled>Connected</button><button className={liveContextStatus.state === "loading" || incidentContextStatus.state === "loading" ? "active" : ""} type="button" disabled>Refreshing</button><button className={liveContextStatus.state === "exception" || incidentContextStatus.state === "exception" ? "active" : ""} type="button" disabled>Needs attention</button></div>
        {liveContextStatus.state === "live" && <div className="diagnostic-state"><span className="diagnostic-icon okay"><CheckCircle2 size={20} /></span><div><h3>Available live context is transparent</h3><p>Current weather is source-backed through {liveContextStatus.source ?? "Open-Meteo"}. Google Maps provides traffic where covered. TomTom provides a current incident query around the selected location, not a claim of nationwide completeness.</p></div><div className="diagnostic-list"><span><i /> Weather context <b>{liveContextStatus.source ?? "Open-Meteo"} · observed {liveContextStatus.observedAt ?? "now"}</b></span><span><i /> Traffic layer <b>Google Maps · Coverage-dependent</b></span><span><i /> Incident query <b>{incidentContextStatus.state === "live" ? `${incidentContextStatus.source ?? "TomTom"} · ${incidentContextStatus.incidentCount ?? 0} in selected area · refreshed ${incidentContextStatus.fetchedAt ? new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date(incidentContextStatus.fetchedAt)) + " PKT" : "now"}` : incidentContextStatus.state === "loading" ? "TomTom · refreshing selected area" : "TomTom · temporarily unavailable"}</b></span><span><i /> Model prediction <b>Disabled pending validation</b></span></div>{incidentContextStatus.state === "exception" && <button className="retry-button" type="button" onClick={onRetryIncidentContext}>Retry incident query <ArrowRight size={14} /></button>}{incidentContextStatus.coverageNote && <p className="diagnostic-note">{incidentContextStatus.coverageNote}</p>}</div>}
        {liveContextStatus.state === "loading" && <div className="diagnostic-state"><span className="diagnostic-icon loading"><LoaderCircle size={20} /></span><div><h3>Refreshing live context</h3><p>The selected Pakistan location is currently refreshing its weather context. No new observation is represented as live until a source timestamp is available.</p></div><div className="diagnostic-skeleton"><i /><i /><i /></div><button className="retry-button" type="button" onClick={onRetryLiveContext}>Refresh now <LoaderCircle size={14} /></button></div>}
        {liveContextStatus.state === "exception" && <div className="diagnostic-state"><span className="diagnostic-icon exception"><AlertTriangle size={20} /></span><div><h3>The weather source needs attention</h3><p>The interface retains its source boundary while the selected live-context request is unavailable.</p></div><div className="exception-box"><b>Open-Meteo live context</b><span>{liveContextStatus.errorMessage ?? "The provider did not return a usable observation."}</span></div><button className="retry-button" type="button" onClick={onRetryLiveContext}>Retry live context <ArrowRight size={14} /></button></div>}
      </section>
    </div>}

    {briefOpen && <div className="ops-backdrop" role="presentation" onMouseDown={onCloseBrief}>
      <section className="command-brief" role="dialog" aria-modal="true" aria-labelledby="brief-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="brief-head"><div><p className="section-label">Shareable review artifact</p><h2 id="brief-title">Command brief</h2><p>Prepared from the selected area and its connected source context; model risk remains intentionally unavailable.</p></div><button onClick={onCloseBrief} aria-label="Close command brief"><X size={17} /></button></div>
        <div className="brief-summary"><span className={`case-score ${selectedMarker.color}`}><b>—</b><small>risk</small></span><div><b>{selectedMarker.name}</b><small>Selected operational area · no validated model score in this release</small></div></div>
        <div className="brief-grid"><div><LabelText label="Situation" value="Current weather is live for the selected Pakistan location; traffic visibility is provider-coverage dependent." /><LabelText label="Connected sources" value="Open-Meteo weather, Google Maps traffic, and a TomTom current-incident query for the selected area." /></div><div><LabelText label="Recommended review" value="Confirm local conditions, assign an owner, and record a policy-led disposition." /><LabelText label="Guardrail" value="Do not treat the weather index as crash prediction or the selected-area incident response as nationwide incident completeness." /></div></div>
        <div className="brief-actions"><button className="case-secondary" onClick={() => onNotify("Brief copied", "The sample command brief is ready to paste into a review workflow.")}><FileText size={15} /> Copy summary</button><button className="case-primary" onClick={() => { onCloseBrief(); onOpenCase(); }}><ClipboardCheck size={15} /> Open escalation case</button></div>
      </section>
    </div>}

    {helpOpen && <div className="ops-backdrop" role="presentation" onMouseDown={onCloseHelp}>
      <section className="command-brief help-workspace" role="dialog" aria-modal="true" aria-labelledby="help-title" onMouseDown={(event) => event.stopPropagation()}>
        <div className="brief-head"><div><p className="section-label">Interactive product guide</p><h2 id="help-title">How to use RoadGuard AI</h2><p>Each control in this preview changes an in-context view, an operational state, or an artifact.</p></div><button onClick={onCloseHelp} aria-label="Close product guide"><X size={17} /></button></div>
        <div className="brief-grid"><div className="brief-item"><span>Explore live context</span><p>Choose a Pakistan location from the map, then inspect refreshed Open-Meteo weather, Google Maps traffic coverage, and the local TomTom incident query.</p></div><div className="brief-item"><span>Act deliberately</span><p>Use the command center to create an authenticated case, draft a shareable brief, or review live-source diagnostics.</p></div><div className="brief-item"><span>Inspect the model</span><p>Model Center is a governance workspace. The model endpoint is deferred, so no risk score is published in this release.</p></div><div className="brief-item"><span>Current boundary</span><p>Weather, traffic, and selected-area incident context are connected. TomTom responses do not establish nationwide incident completeness; CCTV and validated ML remain unavailable.</p></div></div>
        <div className="brief-actions"><button className="case-secondary" onClick={() => { onCloseHelp(); onOpenCommand(); }}><Command size={15} /> Open command center</button><button className="case-primary" onClick={() => { onCloseHelp(); onNavigate("Risk Map"); }}><Map size={15} /> Explore risk map</button></div>
      </section>
    </div>}
  </>;
}

function LabelText({ label, value }: { label: string; value: string }) { return <div className="brief-item"><span>{label}</span><p>{value}</p></div>; }
