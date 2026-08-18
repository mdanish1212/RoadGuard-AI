// Design system: Sentinel Mission Control — advanced workspaces never represent unavailable inputs as live intelligence.
import { useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  CarFront,
  CheckCircle2,
  ChevronDown,
  CloudRain,
  Database,
  FileText,
  Gauge,
  Layers3,
  Map,
  Navigation,
  Settings2,
  ShieldCheck,
  Timer,
  TriangleAlert,
  Video,
  Bot,
} from "lucide-react";

type ViewKey = "Overview" | "Risk Map" | "Prediction" | "Why This Risk?" | "Traffic Vision" | "Analytics" | "Model Center" | "AI Assistant";
type Marker = { name: string; x: number; y: number; score: number; level: string; color: string; detail: string };
type Action = (message: string, description: string) => void;

const markers: Marker[] = [
  { name: "Islamabad Expressway / Zero Point", x: 30, y: 44, score: 86, level: "Review", color: "coral", detail: "Islamabad Capital Territory" },
  { name: "Lahore Ring Road / Babu Sabu", x: 66, y: 26, score: 71, level: "Watch", color: "amber", detail: "Punjab" },
  { name: "Karachi M-9 / Sohrab Goth", x: 55, y: 65, score: 64, level: "Watch", color: "amber", detail: "Sindh" },
  { name: "Peshawar Ring Road / Hayatabad", x: 18, y: 70, score: 42, level: "Stable", color: "cyan", detail: "Khyber Pakhtunkhwa" },
  { name: "Quetta Western Bypass", x: 78, y: 73, score: 33, level: "Stable", color: "cyan", detail: "Balochistan" },
];

function Label({ children }: { children: ReactNode }) {
  return <p className="section-label">{children}</p>;
}

function Dot({ tone = "cyan" }: { tone?: string }) {
  return <span className={`signal-dot signal-${tone}`} aria-hidden="true" />;
}

function Heading({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: ReactNode }) {
  return <div className="expanded-header"><div><Label>{eyebrow}</Label><h2>{title}</h2><p>{copy}</p></div>{action}</div>;
}

function ActionButton({ children, onClick, primary = false, disabled = false }: { children: ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  return <button type="button" disabled={disabled} className={primary ? "cyan-button" : "soft-button"} onClick={onClick}>{children}</button>;
}

function downloadText(filename: string, body: string) {
  const anchor = document.createElement("a");
  anchor.href = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(anchor.href);
}

function SourceBoundary({ activeView }: { activeView: Exclude<ViewKey, "Overview"> }) {
  const message: Record<Exclude<ViewKey, "Overview">, string> = {
    "Risk Map": "Connected: Google Maps traffic, point-selected Open-Meteo weather, and TomTom incident queries around the selected location. Corridor-risk and nationwide incident completeness are not available.",
    Prediction: "A validated Pakistan model endpoint has not been connected. Forecast controls prepare an approved request; they do not produce a risk score.",
    "Why This Risk?": "Explainability requires a validated model run and stored feature values. No live causal or contribution claim is available.",
    "Traffic Vision": "No privacy-approved live camera feed is connected. The active traffic context is map-based only.",
    Analytics: "Live weather and selected-area TomTom incident queries are connected. Verified nationwide incident history and validated model output are not yet available for analysis.",
    "Model Center": "The registry is ready for persisted model runs, but no approved production model is currently registered.",
    "AI Assistant": "Grounded assistance requires approved model and operational sources. No live assistant response is available until those sources connect.",
  };
  return <div className="source-boundary"><ShieldCheck size={15} /><div><b>Live-source boundary</b><span>{message[activeView]}</span></div></div>;
}

export default function RoadmapViews({ activeView, selectedMarker, forecast, predicted, onAction, onSelectMarker, onForecastChange, onRunPrediction }: { activeView: ViewKey; selectedMarker: Marker; forecast: string; predicted: boolean; onAction: Action; onSelectMarker: (name: string) => void; onForecastChange: (value: string) => void; onRunPrediction: () => void }) {
  const workspaceView: Exclude<ViewKey, "Overview"> = activeView === "Overview" ? "Risk Map" : activeView;
  const view = workspaceView === "Risk Map"
    ? <RiskMapView selectedMarker={selectedMarker} onAction={onAction} onSelectMarker={onSelectMarker} />
    : workspaceView === "Prediction"
      ? <PredictionView selectedMarker={selectedMarker} forecast={forecast} predicted={predicted} onAction={onAction} onSelectMarker={onSelectMarker} onForecastChange={onForecastChange} onRunPrediction={onRunPrediction} />
      : workspaceView === "Why This Risk?"
        ? <UnavailableWorkspace activeView={workspaceView} title="Evidence behind a forecast" eyebrow="Explainability workspace · model pending" icon={<Gauge size={20} />} required="Approved model output, stored feature values, and a monitored model run" available="Live Pakistan weather and map-traffic context" onAction={onAction} />
        : workspaceView === "Traffic Vision"
          ? <UnavailableWorkspace activeView={workspaceView} title="Traffic vision" eyebrow="Video workflow · source pending" icon={<Video size={20} />} required="Privacy-approved camera feed, retention policy, and validated detection service" available="Map-based Google traffic context; point-selected live weather" onAction={onAction} />
          : workspaceView === "Analytics"
            ? <UnavailableWorkspace activeView={workspaceView} title="Safety analytics" eyebrow="Analytical series · incident source pending" icon={<CalendarDays size={20} />} required="Verified nationwide incident history and validated model-output series" available="Current weather context and saved first-party operator reports" onAction={onAction} />
            : workspaceView === "Model Center"
              ? <UnavailableWorkspace activeView={workspaceView} title="Model center" eyebrow="Governance registry · model pending" icon={<Database size={20} />} required="Approved model package, evaluation results, calibration checks, and monitoring input" available="Persistent model-run registry and audit-ready storage" onAction={onAction} />
              : <UnavailableWorkspace activeView={workspaceView} title="AI assistant" eyebrow="Grounded assistance · source pending" icon={<Bot size={20} />} required="Approved model output, verified incidents, and operational evidence sources" available="A defined source boundary and live map/weather context" onAction={onAction} />;
  return <><SourceBoundary activeView={workspaceView} />{view}</>;
}

function RiskMapView({ selectedMarker, onAction, onSelectMarker }: { selectedMarker: Marker; onAction: Action; onSelectMarker: (name: string) => void }) {
  const [layersOpen, setLayersOpen] = useState(false);
  const [exported, setExported] = useState(false);
  const selectCorridor = (marker: Marker) => {
    onSelectMarker(marker.name);
    onAction("Reference corridor selected", `${marker.name} is now the active Pakistan corridor for live weather and traffic context.`);
  };
  return <section className="expanded-view">
    <Heading eyebrow="Operational geography · connected context" title="Pakistan context map" copy="Select a reference corridor to update the active weather, traffic, and selected-area incident context. Risk scoring and nationwide incident completeness remain unavailable." action={<div className="expanded-actions"><ActionButton onClick={() => setLayersOpen(!layersOpen)}><Layers3 size={14} /> {layersOpen ? "Hide coverage" : "Coverage"}</ActionButton><ActionButton primary onClick={() => { setExported(true); onAction("Context manifest prepared", "A source-boundary summary is ready to download for the active corridor."); }}><FileText size={14} /> {exported ? "Manifest ready" : "Export context"}</ActionButton></div>} />
    {layersOpen && <div className="interaction-panel"><span><Layers3 size={14} /> Current source coverage</span><button className="selected"><CheckCircle2 size={13} /> Live weather context</button><button className="selected"><CheckCircle2 size={13} /> Google Maps traffic coverage</button><button className="selected"><CheckCircle2 size={13} /> TomTom local incident query</button><button disabled><TriangleAlert size={13} /> Corridor-risk layer unavailable</button><button disabled><TriangleAlert size={13} /> Nationwide incident completeness unavailable</button></div>}
    {exported && <div className="interaction-panel export-panel"><span><CheckCircle2 size={14} /> Context manifest ready</span><button onClick={() => downloadText("roadguard-pakistan-context.txt", `RoadGuard AI Pakistan context manifest\nActive corridor: ${selectedMarker.name}\nConnected source: Open-Meteo weather\nConnected source: Google Maps traffic\nConnected source: TomTom Traffic Incidents (selected-area query)\nUnavailable: validated risk score, nationwide incident completeness`)}>Download manifest <FileText size={13} /></button></div>}
    <div className="risk-map-detail panel-card"><div className="detail-map" style={{ backgroundImage: "radial-gradient(circle at 24% 32%, rgba(53,215,232,.22), transparent 22%), radial-gradient(circle at 71% 66%, rgba(246,177,72,.17), transparent 27%), linear-gradient(135deg, #0d202b, #071018 64%, #121721)" }}><div className="detail-map-toolbar"><span className="map-filter active"><CloudRain size={13} /> Weather connected</span><span className="map-filter active"><CarFront size={13} /> Traffic coverage</span><span className="map-filter"><TriangleAlert size={13} /> Risk unavailable</span></div>{markers.map((marker) => <button key={marker.name} aria-label={`Select ${marker.name}`} className={`detail-marker detail-marker-${marker.color} ${selectedMarker.name === marker.name ? "selected" : ""}`} style={{ left: `${marker.x}%`, top: `${marker.y}%` }} onClick={() => selectCorridor(marker)}><span>•</span></button>)}</div><div className="corridor-table"><div className="table-heading"><span>Reference corridor</span><span>Live context</span><span>State</span></div>{markers.map((marker) => <button className={`corridor-row ${selectedMarker.name === marker.name ? "row-selected" : ""}`} key={marker.name} onClick={() => selectCorridor(marker)}><span><i className={`row-dot ${marker.color}`} />{marker.name}<small>{marker.detail}</small></span><b>Weather<br /><small>Traffic</small></b><em className="status-pill cyan">Ready</em></button>)}</div></div>
  </section>;
}

function PredictionView({ selectedMarker, forecast, predicted, onAction, onSelectMarker, onForecastChange, onRunPrediction }: { selectedMarker: Marker; forecast: string; predicted: boolean; onAction: Action; onSelectMarker: (name: string) => void; onForecastChange: (value: string) => void; onRunPrediction: () => void }) {
  const [locationOpen, setLocationOpen] = useState(false);
  const generate = () => { onRunPrediction(); onAction("Forecast request staged", `${selectedMarker.name} and the ${forecast.toLowerCase()} window are ready for the first approved Pakistan model endpoint.`); };
  return <section className="expanded-view"><Heading eyebrow="Forecast configuration · model unavailable" title="Prepare a corridor forecast" copy="Choose a Pakistan corridor and future window. No risk score, ranking, or confidence is shown until an approved model endpoint is connected." action={<div className="model-stamp"><span><Dot tone="amber" /> Model endpoint pending</span><small>no production model registered</small></div>} /><div className="prediction-layout"><div className="prediction-form panel-card"><div className="form-block"><label>Location</label><button className="field-button" onClick={() => setLocationOpen(!locationOpen)}><Navigation size={15} /><span><b>{selectedMarker.name}</b><small>Pakistan operational corridor</small></span><ChevronDown size={14} /></button>{locationOpen && <div className="field-menu">{markers.map((marker) => <button key={marker.name} className={marker.name === selectedMarker.name ? "selected" : ""} onClick={() => { onSelectMarker(marker.name); setLocationOpen(false); onAction("Forecast target selected", `${marker.name} is now staged for an approved model request.`); }}><span><i className={`row-dot ${marker.color}`} />{marker.name}</span><b>staged</b></button>)}</div>}</div><div className="form-block"><label>Future window</label><div className="window-grid"><button className={forecast === "Next 6 hours" ? "selected" : ""} onClick={() => onForecastChange("Next 6 hours")}><Timer size={15} /><b>Next 6 hours</b><small>Operational view</small></button><button className={forecast === "Next 24 hours" ? "selected" : ""} onClick={() => onForecastChange("Next 24 hours")}><CalendarDays size={15} /><b>Next 24 hours</b><small>Planning view</small></button></div></div><div className="form-block"><label>Connected context</label><div className="context-chips"><span><CloudRain size={13} /> Live weather</span><span><CarFront size={13} /> Traffic coverage</span><span><Timer size={13} /> Model pending</span></div></div><ActionButton primary onClick={generate}><Settings2 size={15} /> {predicted ? "Request staged" : "Stage forecast request"}</ActionButton></div><div className="prediction-result panel-card"><div className="result-top"><div><Label>Forecast output · model pending</Label><h3>{selectedMarker.name}</h3></div><span className="confidence-badge confidence-pending"><TriangleAlert size={14} /> No confidence</span></div><div className="empty-live-state model-empty"><Gauge size={20} /><b>No validated live forecast</b><span>The selected corridor and {forecast.toLowerCase()} request remain ready. Live weather and traffic context alone do not establish crash risk.</span></div></div></div></section>;
}

function UnavailableWorkspace({ activeView, title, eyebrow, icon, required, available, onAction }: { activeView: Exclude<ViewKey, "Overview">; title: string; eyebrow: string; icon: ReactNode; required: string; available: string; onAction: Action }) {
  const [manifestReady, setManifestReady] = useState(false);
  const prepareManifest = () => {
    setManifestReady(true);
    onAction("Connection requirements prepared", `${title} now has a downloadable source-connection manifest for review.`);
  };
  return <section className="expanded-view"><Heading eyebrow={eyebrow} title={title} copy="This workspace is structurally ready, but it does not present illustrative metrics or synthetic detections as live operational intelligence." action={<ActionButton primary onClick={prepareManifest}><FileText size={14} /> {manifestReady ? "Manifest ready" : "Prepare requirements"}</ActionButton>} />{manifestReady && <div className="interaction-panel export-panel"><span><CheckCircle2 size={14} /> Connection requirements ready</span><button onClick={() => downloadText(`roadguard-${activeView.toLowerCase().replaceAll(" ", "-")}-requirements.txt`, `RoadGuard AI ${title} connection requirements\nRequired sources: ${required}\nAvailable now: ${available}\nStatus: no unavailable source is represented as live.`)}>Download requirements <ArrowUpRight size={13} /></button></div>}<div className="prediction-layout"><div className="prediction-result panel-card"><div className="result-top"><div><Label>Source state</Label><h3>Awaiting approved connection</h3></div><span className="confidence-badge confidence-pending"><TriangleAlert size={14} /> Unavailable</span></div><div className="empty-live-state model-empty">{icon}<b>No live operational output</b><span>{title} will activate only when the required source is reviewed, connected, and monitored. No sample score, count, trend, or detection is being shown as current data.</span></div></div><div className="prediction-form panel-card"><Label>Connection readiness</Label><div className="form-block"><label>Required</label><p className="muted">{required}</p></div><div className="form-block"><label>Available now</label><div className="context-chips"><span><CheckCircle2 size={13} /> {available}</span></div></div><div className="result-note"><ShieldCheck size={14} /><span>Source provenance, freshness, authorization, and model monitoring must be recorded before this workspace is used for operational decisions.</span></div></div></div></section>;
}
