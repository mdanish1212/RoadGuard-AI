// Design system: Sentinel Mission Control — map-first operations layout, evidence-led states, restrained motion, and no safety-critical claims.
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BarChart3,
  Bell,
  Bot,
  BrainCircuit,
  CalendarDays,
  CarFront,
  ChevronDown,
  ClipboardList,
  ClipboardPlus,
  CircleHelp,
  CloudRain,
  Crosshair,
  Database,
  Gauge,
  Layers3,
  Map,
  Menu,
  MessageSquareText,
  Navigation,
  PanelRight,
  Play,
  Radar,
  Route,
  Search,
  ShieldCheck,
  Sparkles,
  Timer,
  TriangleAlert,
  Umbrella,
  Video,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import RoadmapViews from "../components/RoadmapViews";
import OperationalOverlays from "../components/OperationalOverlays";
import LivePakistanMap, { type LiveLocationSelection } from "../components/LivePakistanMap";
import { trpc } from "../lib/trpc";

type ViewKey = "Overview" | "Risk Map" | "Prediction" | "Why This Risk?" | "Traffic Vision" | "Analytics" | "Model Center" | "AI Assistant";

const navGroups = [
  {
    label: "Monitor",
    items: [
      { label: "Overview", icon: Radar },
      { label: "Risk Map", icon: Map },
      { label: "Prediction", icon: Crosshair },
    ],
  },
  {
    label: "Investigate",
    items: [
      { label: "Why This Risk?", icon: BrainCircuit },
      { label: "Traffic Vision", icon: Video },
      { label: "Analytics", icon: BarChart3 },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Model Center", icon: Gauge },
      { label: "AI Assistant", icon: Bot },
    ],
  },
] as const;

const markers = [
  { name: "Islamabad Expressway / Zero Point", city: "Islamabad", province: "Islamabad Capital Territory", x: 30, y: 44, score: 86, level: "Review", color: "coral", detail: "Live weather context · model pending" },
  { name: "Lahore Ring Road / Babu Sabu", city: "Lahore", province: "Punjab", x: 66, y: 26, score: 71, level: "Watch", color: "amber", detail: "Live weather context · traffic coverage dependent" },
  { name: "Karachi M-9 / Sohrab Goth", city: "Karachi", province: "Sindh", x: 55, y: 65, score: 64, level: "Watch", color: "amber", detail: "Operational review placeholder" },
  { name: "Peshawar Ring Road / Hayatabad", city: "Peshawar", province: "Khyber Pakhtunkhwa", x: 18, y: 70, score: 42, level: "Stable", color: "cyan", detail: "No live incident feed connected" },
  { name: "Quetta Western Bypass", city: "Quetta", province: "Balochistan", x: 78, y: 73, score: 33, level: "Stable", color: "cyan", detail: "Live weather selectable" },
] as const;

const factorData = [
  { label: "Rainfall", value: 78, tone: "coral", description: "+18.4 risk points" },
  { label: "Recent incidents · 24h", value: 62, tone: "amber", description: "+11.7 risk points" },
  { label: "Traffic density", value: 46, tone: "cyan", description: "+7.9 risk points" },
  { label: "Rush hour", value: 31, tone: "slate", description: "+3.1 risk points" },
];

function SignalDot({ tone = "cyan" }: { tone?: string }) {
  return <span className={`signal-dot signal-${tone}`} aria-hidden="true" />;
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="section-label">{children}</p>;
}

export default function Home() {
  // The useAuth hook provides authentication state.
  // To implement login/logout, call logout(), or start login from an event
  // handler: onClick={() => startLogin()} (imported from "@/const"). Never call
  // startLogin() during render (no href={startLogin()}) — it mints a one-time
  // nonce cookie and must run only at the moment of navigation.
  let { user, loading, error, isAuthenticated, logout } = useAuth();

  const [activeView, setActiveView] = useState<ViewKey>("Overview");
  const [selectedMarker, setSelectedMarker] = useState<(typeof markers)[number]>(markers[0]);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [forecast, setForecast] = useState("Next 6 hours");
  const [predicted, setPredicted] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [caseOpen, setCaseOpen] = useState(false);
  const [dataStatusOpen, setDataStatusOpen] = useState(false);
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState("Today");
  const [overviewLayersOpen, setOverviewLayersOpen] = useState(false);
  const [overviewLayers, setOverviewLayers] = useState({ risk: true, incidents: true, context: true });
  const [mapCentered, setMapCentered] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [profilePreferencesOpen, setProfilePreferencesOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [incidentOpen, setIncidentOpen] = useState(false);
  const [incidentForm, setIncidentForm] = useState({ category: "hazard", severity: "moderate", summary: "" });
  const [liveLocation, setLiveLocation] = useState<LiveLocationSelection>({ label: "Islamabad, Pakistan", latitude: 33.6844, longitude: 73.0479 });
  const [provinceFilter, setProvinceFilter] = useState("All Pakistan");
  const [cityFilter, setCityFilter] = useState("All cities");
  const [corridorFilter, setCorridorFilter] = useState("All corridors");
  const [mapFocusToken, setMapFocusToken] = useState(0);
  const [nowTick, setNowTick] = useState(() => Date.now());
  const liveContextInput = useMemo(() => ({ latitude: liveLocation.latitude, longitude: liveLocation.longitude, label: liveLocation.label }), [liveLocation.latitude, liveLocation.label, liveLocation.longitude]);
  const liveContextQuery = trpc.live.context.useQuery(liveContextInput, { refetchInterval: 5 * 60 * 1000, staleTime: 4 * 60 * 1000, retry: 1 });
  const incidentContextQuery = trpc.live.incidents.useQuery(liveContextInput, { refetchInterval: 2 * 60 * 1000, staleTime: 90 * 1000, retry: 1 });
  const liveLocationsQuery = trpc.live.locations.useQuery();
  const caseCreateMutation = trpc.cases.create.useMutation();
  const caseUpdateMutation = trpc.cases.updateStatus.useMutation();
  const incidentCreateMutation = trpc.incidents.create.useMutation();
  const incidentUpdateMutation = trpc.incidents.updateStatus.useMutation();
  const incidentListQuery = trpc.incidents.list.useQuery(undefined, { enabled: isAuthenticated });
  const [persistedCase, setPersistedCase] = useState<{ id: number; status: "open" | "assigned" | "documented" | "closed" } | null>(null);
  const liveContext = liveContextQuery.data;
  const incidentContext = incidentContextQuery.data;
  const provinceOptions = useMemo(() => ["All Pakistan", ...Array.from(new Set((liveLocationsQuery.data ?? []).map(location => location.province))).sort()], [liveLocationsQuery.data]);
  const cityOptions = useMemo(() => (liveLocationsQuery.data ?? []).filter(location => provinceFilter === "All Pakistan" || location.province === provinceFilter), [liveLocationsQuery.data, provinceFilter]);
  const corridorOptions = useMemo(() => markers.filter(marker => (provinceFilter === "All Pakistan" || marker.province === provinceFilter) && (cityFilter === "All cities" || marker.city === cityFilter)), [cityFilter, provinceFilter]);
  const pakistanDateLabel = useMemo(() => {
    const date = new Date(nowTick + (selectedDay === "Tomorrow" ? 24 * 60 * 60 * 1000 : 0));
    return new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  }, [nowTick, selectedDay]);
  const pakistanUpdatedLabel = useMemo(() => new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(nowTick)), [nowTick]);
  const forecastWindowLabel = forecast === "Next 24 hours" ? "Live context horizon · next 24 hours" : "Live context horizon · next 6 hours";

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setCommandOpen(false);
        setCaseOpen(false);
        setDataStatusOpen(false);
        setIncidentOpen(false);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setNowTick(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const previewState = params.get("open");
    const previewView = params.get("view");
    const availableViews: ViewKey[] = ["Overview", "Risk Map", "Prediction", "Why This Risk?", "Traffic Vision", "Analytics", "Model Center", "AI Assistant"];
    if (previewView && availableViews.includes(previewView as ViewKey)) setActiveView(previewView as ViewKey);
    if (previewState === "command") setCommandOpen(true);
    if (previewState === "case") setCaseOpen(true);
    if (previewState === "brief") setBriefOpen(true);
    if (previewState === "help") setHelpOpen(true);
    if (previewState === "diagnostics") setDataStatusOpen(true);
    if (previewState === "incident") setIncidentOpen(true);
  }, []);

  const activeSubtitle = useMemo(() => {
    if (activeView === "Risk Map") return "Live map context with provider incident queries and unavailable model-risk layers clearly identified";
    if (activeView === "Prediction") return "Validated model endpoint required before forecasting can be enabled";
    if (activeView === "Why This Risk?") return "Explainability becomes available with an approved model output";
    if (activeView === "Traffic Vision") return "Privacy-approved live video source required for detections";
    if (activeView === "Analytics") return "Verified incident and model series required for live analysis";
    if (activeView === "Model Center") return "Model governance workspace awaiting a registered model run";
    if (activeView === "AI Assistant") return "Grounded AI assistance requires connected, approved operational sources";
    return "Pakistan-wide live weather and traffic context with transparent operational boundaries";
  }, [activeView]);

  const selectView = (view: ViewKey) => {
    setActiveView(view);
    setMobileNav(false);
    if (view !== "Overview") {
      toast(`${view} section opened`, { description: "The module states its active live-source coverage and any unavailable dependencies." });
    }
  };

  const runPrediction = () => {
    setPredicted(true);
    toast("Forecast refreshed", { description: "The selected Pakistan corridor is now in focus. No model score is shown until a validated endpoint is connected." });
  };

  const selectLiveLocation = (location: LiveLocationSelection) => {
    setLiveLocation(location);
    setMapFocusToken(value => value + 1);
    toast("Live context updating", { description: `Fetching current conditions for ${location.label}.` });
  };

  const selectProvince = (province: string) => {
    setProvinceFilter(province);
    setCityFilter("All cities");
    setCorridorFilter("All corridors");
  };

  const selectCity = (city: string) => {
    setCityFilter(city);
    setCorridorFilter("All corridors");
    const location = (liveLocationsQuery.data ?? []).find(item => item.name === city);
    if (location) selectLiveLocation({ label: `${location.name}, ${location.province}`, latitude: location.latitude, longitude: location.longitude });
  };

  const selectCorridor = (corridorName: string) => {
    setCorridorFilter(corridorName);
    const corridor = markers.find(marker => marker.name === corridorName);
    if (!corridor) return;
    setSelectedMarker(corridor);
    setProvinceFilter(corridor.province);
    setCityFilter(corridor.city);
    const location = (liveLocationsQuery.data ?? []).find(item => item.name === corridor.city);
    if (location) selectLiveLocation({ label: `${location.name}, ${location.province}`, latitude: location.latitude, longitude: location.longitude });
    toast("Corridor in focus", { description: `${corridor.name} is active across the live weather and operational views.` });
  };

  const persistCase = async (status: "open" | "assigned" | "documented") => {
    if (!isAuthenticated) {
      toast("Sign in required", { description: "Sign in to save this operational review to your RoadGuard workspace." });
      startLogin();
      return;
    }
    try {
      if (persistedCase) {
        const updated = await caseUpdateMutation.mutateAsync({ id: persistedCase.id, status });
        setPersistedCase({ id: updated.id, status: updated.status });
        toast("Case record updated", { description: `CASE RG-${updated.id} is now ${updated.status}.` });
        return;
      }
      const created = await caseCreateMutation.mutateAsync({
        locationLabel: liveLocation.label,
        latitude: liveLocation.latitude,
        longitude: liveLocation.longitude,
        priority: selectedMarker.level === "Review" ? "critical" : selectedMarker.level === "Watch" ? "elevated" : "watch",
        summary: `Operational review for ${selectedMarker.name}. Live weather context is retained as decision-support evidence; no validated crash prediction is asserted.`,
        evidenceSnapshot: { source: liveContext?.source ?? "pending", observedAt: liveContext?.observedAt ?? null, weatherExposureIndex: liveContext?.weatherExposureIndex ?? null, corridor: selectedMarker.name },
      });
      const nextStatus = status === "open" ? created.status : (await caseUpdateMutation.mutateAsync({ id: created.id, status })).status;
      setPersistedCase({ id: created.id, status: nextStatus });
      toast("Case record saved", { description: `CASE RG-${created.id} is securely stored in your workspace.` });
    } catch (error) {
      toast("Unable to save case", { description: error instanceof Error ? error.message : "Please try again." });
    }
  };

  const submitIncidentReport = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!isAuthenticated) {
      toast("Sign in required", { description: "Sign in to submit an attributable first-party incident report." });
      startLogin();
      return;
    }
    try {
      const created = await incidentCreateMutation.mutateAsync({
        corridorCode: corridorFilter === "All corridors" ? undefined : corridorFilter.slice(0, 40),
        locationLabel: liveLocation.label,
        latitude: liveLocation.latitude,
        longitude: liveLocation.longitude,
        category: incidentForm.category as "collision" | "hazard" | "closure" | "congestion" | "other",
        severity: incidentForm.severity as "low" | "moderate" | "high" | "critical",
        summary: incidentForm.summary,
      });
      await incidentListQuery.refetch();
      setIncidentForm({ category: "hazard", severity: "moderate", summary: "" });
      setIncidentOpen(false);
      toast("Incident report recorded", { description: `Report RG-IR-${created.id} is stored in your authenticated workspace.` });
    } catch (error) {
      toast("Unable to record incident", { description: error instanceof Error ? error.message : "Please try again." });
    }
  };

  const updateIncidentStatus = async (id: number, status: "reported" | "reviewed" | "resolved") => {
    if (!isAuthenticated) return;
    try {
      await incidentUpdateMutation.mutateAsync({ id, status });
      await incidentListQuery.refetch();
      toast("Incident status updated", { description: "Your first-party operational record was updated in this workspace." });
    } catch (error) {
      toast("Unable to update incident", { description: error instanceof Error ? error.message : "Please try again." });
    }
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark-wrap roadguard-symbol" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none"><path d="M24 4.5 39 10v11.1c0 10-6.1 18.3-15 22.4C15.1 39.4 9 31.1 9 21.1V10L24 4.5Z" stroke="currentColor" strokeWidth="2"/><path d="M16 29c3.3-7.1 7.3-11 16-14.1" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/><path d="M21 31.7c2.4-2.9 4.3-4.9 8.7-7.5" stroke="currentColor" strokeWidth="1.2" opacity=".62"/><circle cx="32.6" cy="14.8" r="2.8" fill="currentColor"/><path d="M15 16.2h5" stroke="currentColor" strokeWidth="1.2" opacity=".4"/></svg></div>
          <div><div className="brand-name">ROADGUARD<span>AI</span></div><div className="brand-kicker">Safety intelligence</div></div>
          <button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18} /></button>
        </div>

        <div className="workspace-wrap"><button className="workspace-chip" onClick={() => setWorkspaceOpen(!workspaceOpen)}><span className="workspace-icon"><ShieldCheck size={15} /></span><span><b>{liveLocation.label}</b><small>Pakistan live context</small></span><ChevronDown size={14} /></button>{workspaceOpen && <div className="workspace-menu"><div className="workspace-filter-row"><label>Province<select value={provinceFilter} onChange={event => selectProvince(event.target.value)}>{provinceOptions.map(option => <option key={option} value={option}>{option}</option>)}</select></label><label>City<select value={cityFilter} onChange={event => selectCity(event.target.value)}><option value="All cities">All cities</option>{cityOptions.map(location => <option key={location.code} value={location.name}>{location.name}</option>)}</select></label><label>Corridor<select value={corridorFilter} onChange={event => selectCorridor(event.target.value)}><option value="All corridors">All corridors</option>{corridorOptions.map(corridor => <option key={corridor.name} value={corridor.name}>{corridor.name}</option>)}</select></label></div>{cityOptions.map(location => <button key={location.code} className={liveLocation.label.startsWith(location.name) ? "selected" : ""} onClick={() => { selectLiveLocation({ label: `${location.name}, ${location.province}`, latitude: location.latitude, longitude: location.longitude }); setWorkspaceOpen(false); }}>{location.name}<small>{location.province} · live weather context</small></button>)}{corridorFilter !== "All corridors" && <p className="workspace-filter-note">Selected corridor: {corridorFilter}. Live weather reflects the related city context; a validated corridor forecast is not yet connected.</p>}{liveLocationsQuery.isLoading && <span className="workspace-loading">Loading Pakistan locations…</span>}{liveLocationsQuery.isError && <span className="workspace-loading">Location list unavailable. Try again shortly.</span>}</div>}</div>
        <nav className="primary-nav" aria-label="Primary navigation">
          {navGroups.map((group) => <div className="nav-group" key={group.label}><SectionLabel>{group.label}</SectionLabel>{group.items.map(({ label, icon: Icon }) => <button key={label} className={`nav-item ${activeView === label ? "nav-active" : ""}`} onClick={() => selectView(label as ViewKey)}><Icon size={17} strokeWidth={1.8} /><span>{label}</span>{label === "Risk Map" && <span className="nav-ping" />}</button>)}</div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="data-health"><div className="health-head"><span><SignalDot tone={liveContext ? "mint" : "amber"} /> Live context</span><b>{liveContextQuery.isFetching ? "Updating" : liveContext ? "Live" : "Checking"}</b></div><div className="health-line"><span /></div><p>{liveContext ? `Observed ${liveContext.observedAt} · ${liveContext.source}` : "Live source status pending"}</p></div>
          <div className="profile-wrap"><button className="profile-row" onClick={() => setProfileOpen(!profileOpen)}><div className="avatar">AR</div><span><b>Alex Rivera</b><small>Safety analyst</small></span><ChevronDown size={14} /></button>{profileOpen && <div className="profile-menu"><b>Workspace role</b><span>Safety analyst · Metro Region</span><button onClick={() => setProfilePreferencesOpen(!profilePreferencesOpen)}>{profilePreferencesOpen ? "Close preferences" : "Open preferences"} <ArrowUpRight size={12} /></button>{profilePreferencesOpen && <div className="profile-preferences"><span><i className="profile-toggle active" /> High-risk alerts enabled</span><span><i className="profile-toggle active" /> Digest summaries enabled</span><small>Preference switches are represented as local preview state.</small></div>}<button onClick={() => { setProfileOpen(false); setWorkspaceOpen(true); }}>Switch workspace <ChevronDown size={12} /></button></div>}</div>
        </div>
      </aside>

      {mobileNav && <button className="scrim" onClick={() => setMobileNav(false)} aria-label="Close menu" />}

      <main className="main-canvas">
        <header className="topbar">
          <div className="topbar-left"><button className="mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><div><SectionLabel>Pakistan command view</SectionLabel><h1>{activeView}</h1><p>{activeSubtitle}</p></div></div>
          <div className="topbar-actions"><button className="command-trigger" onClick={() => setCommandOpen(true)} aria-label="Open operational command center"><Search size={15} /><span>Search command</span><kbd>⌘ K</kbd></button><button className="system-status status-button" onClick={() => setDataStatusOpen(true)} aria-label="Open data diagnostics"><SignalDot tone="mint" /><span>Systems nominal</span><small>Updated {pakistanUpdatedLabel} PKT</small></button><div className="alerts-wrap"><button className="icon-button" onClick={() => setAlertsOpen(!alertsOpen)} aria-label="Notifications"><Bell size={18} /><i /></button>{alertsOpen && <div className="alerts-panel"><b>Operational alerts</b><span><SignalDot tone="coral" /> Live model score remains disabled pending validation</span><span><SignalDot tone="amber" /> Weather source refreshed from Open-Meteo</span><button onClick={() => { setAlertsOpen(false); setCaseOpen(true); }}>Open escalation case <ArrowUpRight size={12} /></button></div>}</div><Button className="help-button" variant="outline" onClick={() => setHelpOpen(true)}><CircleHelp size={16} /> Help</Button></div>
        </header>

        <div className="dashboard-content">
          <div className="date-strip"><div className="date-context"><CalendarDays size={16} /><span><b>{pakistanDateLabel}</b><small>{forecastWindowLabel} · Pakistan Standard Time</small></span></div><div className="date-actions"><div className="date-menu-wrap"><button className="soft-button" onClick={() => setDateMenuOpen(!dateMenuOpen)}><ChevronDown size={14} /> {selectedDay}</button>{dateMenuOpen && <div className="date-menu"><button className={selectedDay === "Today" ? "selected" : ""} onClick={() => { setSelectedDay("Today"); setDateMenuOpen(false); }}>Today</button><button className={selectedDay === "Tomorrow" ? "selected" : ""} onClick={() => { setSelectedDay("Tomorrow"); setDateMenuOpen(false); }}>Tomorrow</button></div>}</div><div className="view-toggle"><button className={forecast === "Next 6 hours" ? "toggle-active" : ""} onClick={() => setForecast("Next 6 hours")}>6h</button><button className={forecast === "Next 24 hours" ? "toggle-active" : ""} onClick={() => setForecast("Next 24 hours")}>24h</button></div><div className="date-menu-wrap"><button className="soft-button" onClick={() => setOverviewLayersOpen(!overviewLayersOpen)}><Layers3 size={15} /> {Object.values(overviewLayers).filter(Boolean).length} layers</button>{overviewLayersOpen && <div className="date-menu layer-menu"><button className={overviewLayers.risk ? "selected" : ""} onClick={() => setOverviewLayers({ ...overviewLayers, risk: !overviewLayers.risk })}>Weather exposure</button><button className={overviewLayers.incidents ? "selected" : ""} onClick={() => setOverviewLayers({ ...overviewLayers, incidents: !overviewLayers.incidents })}>Incident feed</button><button className={overviewLayers.context ? "selected" : ""} onClick={() => setOverviewLayers({ ...overviewLayers, context: !overviewLayers.context })}>Map context</button></div>}</div></div></div>

          {activeView !== "Overview" ? <RoadmapViews activeView={activeView} selectedMarker={selectedMarker} forecast={forecast} predicted={predicted} onAction={(message, description) => toast(message, { description })} onSelectMarker={(name) => { const next = markers.find((marker) => marker.name === name); if (next) setSelectedMarker(next); }} onForecastChange={setForecast} onRunPrediction={runPrediction} /> : <>
          <section className="metric-row" aria-label="Regional metrics">
            <div className="metric-card"><div className="metric-top"><SectionLabel>Weather exposure index</SectionLabel><span className="metric-icon metric-coral"><TriangleAlert size={16} /></span></div><div className="metric-number coral-text">{liveContext?.weatherExposureIndex ?? "—"}<span>/100</span></div><div className="metric-footer"><span className="trend-up">{liveContext?.exposureBand ?? "Loading"}</span><span>rules-based, not ML risk</span></div></div>
            <div className="metric-card"><div className="metric-top"><SectionLabel>Operational extent</SectionLabel><span className="metric-icon metric-amber"><Route size={16} /></span></div><div className="metric-number">PK</div><div className="metric-footer"><span className="amber-text">Nationwide map</span><span>city and point selection</span></div></div>
            <div className="metric-card"><div className="metric-top"><SectionLabel>Model risk score</SectionLabel><span className="metric-icon metric-cyan"><Sparkles size={16} /></span></div><div className="metric-number cyan-text">—</div><div className="metric-footer"><span className="amber-text">Model endpoint pending</span><span>no unvalidated score shown</span></div></div>
            <div className="metric-card metric-card-wide"><div className="metric-top"><SectionLabel>Live conditions</SectionLabel><span className="metric-icon metric-slate"><CloudRain size={16} /></span></div><div className="condition-readout"><div className="weather-icon"><Umbrella size={20} /></div><div><div className="metric-number small">{liveContext ? `${Math.round(liveContext.weather.temperatureC)}°` : "—"}<span>C</span></div><div className="metric-footer"><span>{liveContext?.weather.summary ?? (liveContextQuery.isError ? "Source unavailable" : "Retrieving source")}</span><span>{liveContext ? `${Math.round(liveContext.weather.windSpeedKph)} km/h wind` : "Open-Meteo"}</span></div></div></div></div>
          </section>

          <section className="hero-grid">
            <div className="map-card panel-card">
              <div className="panel-head"><div><SectionLabel>Pakistan map · live traffic layer</SectionLabel><h2>Weather-aware operational map</h2></div><div className="panel-head-actions"><button className="map-control" onClick={() => { setMapFocusToken(value => value + 1); toast("Map centered", { description: liveLocation.label }); }}><Navigation size={14} /> Center map</button><button className="map-control icon-only" onClick={() => setDrawerOpen(!drawerOpen)} aria-label="Toggle live context drawer"><PanelRight size={16} /></button></div></div>
              <LivePakistanMap location={liveLocation} focusToken={mapFocusToken} onLocationSelect={selectLiveLocation} fallbackLocations={liveLocationsQuery.data?.map(location => ({ label: `${location.name}, ${location.province}`, latitude: location.latitude, longitude: location.longitude })) ?? []} />
              <div className="map-footer"><div className="map-footer-left"><span><SignalDot tone={liveContext ? "mint" : "amber"} /> {liveContext ? "Live weather source" : "Weather source loading"}</span><span><CarFront size={14} /> Traffic layer coverage dependent</span><span><CloudRain size={14} /> {liveLocation.label}</span></div><span className="map-note">{incidentContext?.sourceStatus === "live" ? `${incidentContext.incidents.length} TomTom incidents · selected-area query` : "TomTom incident query unavailable"} · ML risk unavailable</span></div>
            </div>

            {drawerOpen && <aside className="evidence-card panel-card"><div className="panel-head"><div><SectionLabel>Selected live context</SectionLabel><h2>Weather pulse</h2></div><button className="close-drawer" onClick={() => setDrawerOpen(false)} aria-label="Close live context drawer"><X size={16} /></button></div><div className="selected-location"><div className="risk-orb risk-orb-cyan"><span>{liveContext?.weatherExposureIndex ?? "—"}</span><small>/100</small></div><div><h3>{liveLocation.label}</h3><p><SignalDot tone={liveContext ? "mint" : "amber"} /> {liveContext?.exposureBand ?? "Loading"} weather exposure · {forecast}</p></div></div><div className="pulse-summary"><div><SectionLabel>Source observation</SectionLabel><strong>{liveContext?.weather.summary ?? "Retrieving live weather"}</strong><span>{liveContext ? `${liveContext.source} · observed ${liveContext.observedAt}` : liveContextQuery.isError ? "Source unavailable — use retry below" : "Request in progress"}</span></div><div className="mini-spark"><span style={{ height: `${Math.max(18, liveContext?.factors[0]?.value ?? 18)}%` }} /><span style={{ height: `${Math.max(18, liveContext?.factors[1]?.value ?? 18)}%` }} /><span className="spark-hot" style={{ height: `${Math.max(18, liveContext?.factors[2]?.value ?? 18)}%` }} /></div></div><div className="evidence-section"><div className="evidence-head"><SectionLabel>Live weather contributors</SectionLabel><button onClick={() => liveContextQuery.refetch()}>Refresh <ArrowUpRight size={13} /></button></div><div className="factor-list">{liveContext?.factors.map(factor => <div className="factor-row" key={factor.label}><div className="factor-label"><span>{factor.label}</span><b>{factor.description}</b></div><div className="factor-track"><span className={`factor-${factor.tone}`} style={{ width: `${Math.max(4, factor.value)}%` }} /></div></div>) ?? <div className="empty-live-state">Live contributors will appear when the weather source responds.</div>}</div></div><div className="disclaimer"><AlertTriangle size={14} /><span>{liveContext?.advisory ?? "Live weather is being retrieved. No risk score is shown until a validated predictive model is connected."}</span></div><Button className="predict-button" onClick={() => liveContextQuery.refetch()} disabled={liveContextQuery.isFetching}><Play size={15} fill="currentColor" /> {liveContextQuery.isFetching ? "Refreshing…" : "Refresh live context"}</Button></aside>}
          </section>

          <section className="lower-grid">
            <div className="trend-card panel-card"><div className="panel-head"><div><SectionLabel>Model-dependent signal</SectionLabel><h2>Risk trend unavailable</h2></div><button className="text-button" onClick={() => selectView("Model Center")}>Open Model Center <ArrowUpRight size={14} /></button></div><div className="empty-live-state trend-empty"><Gauge size={20} /><b>Awaiting a validated model endpoint</b><span>RoadGuard is not displaying a simulated risk trend. Connect an approved model run and verified incident history to enable this series.</span></div></div>
            <div className="vision-card panel-card" style={{ backgroundImage: "radial-gradient(circle at 78% 16%, rgba(53,215,232,.25), transparent 26%), linear-gradient(120deg, rgba(16,37,49,.98), rgba(8,13,20,.92) 57%, rgba(31,22,19,.98))" }}><div className="vision-top"><span className="live-tag live-tag-muted"><i /> No CCTV connected</span><span className="vision-time">Traffic layer only</span></div><div className="vision-bottom"><div><SectionLabel>Traffic vision</SectionLabel><h2>Camera analytics unavailable</h2><p><CarFront size={14} /> Live map traffic is available where covered <span>·</span> connect a privacy-approved video source to enable detections.</p></div><button className="round-action" onClick={() => selectView("Traffic Vision")} aria-label="Open traffic vision setup"><ArrowUpRight size={18} /></button></div></div>
          </section>

          <section className="incident-intake-card panel-card"><div><SectionLabel>First-party operational stream</SectionLabel><h2>Record a field observation</h2><p>Authenticated users can record an attributable incident, hazard, closure, or congestion observation for the selected Pakistan location. These protected records remain separate from TomTom’s selected-area provider query.</p><div className="incident-stream-meta"><span><SignalDot tone={isAuthenticated ? "mint" : "amber"} /> {isAuthenticated ? `${incidentListQuery.data?.length ?? 0} reports in your workspace` : "Sign in required for record access"}</span><span>{incidentContext?.sourceStatus === "live" ? `TomTom: ${incidentContext.incidents.length} current incidents · local query only` : "TomTom local query unavailable"}</span></div></div><button className="case-primary" onClick={() => setIncidentOpen(true)}><ClipboardPlus size={16} /> Report observation</button></section>
          <section className="incident-stream-card panel-card" aria-labelledby="incident-stream-title"><div className="incident-stream-head"><div><SectionLabel>Owner-scoped records</SectionLabel><h2 id="incident-stream-title">First-party report stream</h2><p>Only reports created in the authenticated workspace appear here; this is not a nationwide incident feed.</p></div><ClipboardList size={19} aria-hidden="true" /></div>{!isAuthenticated ? <div className="incident-stream-empty"><ShieldCheck size={17} /><div><b>Sign in to view your reports</b><span>First-party observations are protected by account ownership and remain separate from any future external feed.</span></div></div> : incidentListQuery.isLoading ? <div className="incident-stream-empty"><Timer size={17} /><div><b>Loading protected records</b><span>Your workspace report stream is being retrieved.</span></div></div> : incidentListQuery.isError ? <div className="incident-stream-empty incident-stream-error"><AlertTriangle size={17} /><div><b>Records are temporarily unavailable</b><span>Retry shortly; no external incident data is substituted in this view.</span></div></div> : incidentListQuery.data && incidentListQuery.data.length > 0 ? <div className="incident-record-list">{incidentListQuery.data.slice(0, 5).map(report => <article className="incident-record" key={report.id}><div className="incident-record-top"><span className={`incident-severity severity-${report.severity}`}>{report.severity}</span><span>RG-IR-{report.id}</span><time dateTime={new Date(report.updatedAt).toISOString()}>{new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(report.updatedAt))} PKT</time></div><div className="incident-record-body"><div><b>{report.category} · {report.locationLabel}</b><p>{report.summary}</p></div><label>Workflow status<select value={report.status} disabled={incidentUpdateMutation.isPending} onChange={event => updateIncidentStatus(report.id, event.target.value as "reported" | "reviewed" | "resolved")}><option value="reported">Reported</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option></select></label></div></article>)}</div> : <div className="incident-stream-empty"><ClipboardList size={17} /><div><b>No first-party reports yet</b><span>Record an authorized field observation above to create the first protected operational entry.</span></div></div>}</section>

          </>}
          <footer className="footer-note"><span><Database size={13} /> Live weather · Open-Meteo · Google Maps traffic coverage varies by area · TomTom incidents are selected-area queries · No live CCTV connected</span><span>RoadGuard AI is decision support, not a safety-critical system.</span></footer>
        </div>
        <OperationalOverlays commandOpen={commandOpen} caseOpen={caseOpen} dataStatusOpen={dataStatusOpen} briefOpen={briefOpen} helpOpen={helpOpen} selectedMarker={selectedMarker} onCloseCommand={() => setCommandOpen(false)} onCloseCase={() => setCaseOpen(false)} onCloseDataStatus={() => setDataStatusOpen(false)} onCloseBrief={() => setBriefOpen(false)} onCloseHelp={() => setHelpOpen(false)} onOpenCase={() => setCaseOpen(true)} onOpenDataStatus={() => setDataStatusOpen(true)} onOpenBrief={() => setBriefOpen(true)} onOpenCommand={() => setCommandOpen(true)} onNavigate={(view) => selectView(view as ViewKey)} onNotify={(title, detail) => toast(title, { description: detail })} onPersistCase={persistCase} casePersistence={{ state: caseCreateMutation.isPending || caseUpdateMutation.isPending ? "saving" : persistedCase ? "saved" : isAuthenticated ? "ready" : "sign-in", recordId: persistedCase?.id, status: persistedCase?.status }} liveContextStatus={{ state: liveContextQuery.isError ? "exception" : liveContextQuery.isFetching && !liveContext ? "loading" : "live", source: liveContext?.source, observedAt: liveContext?.observedAt, errorMessage: liveContextQuery.error instanceof Error ? liveContextQuery.error.message : undefined }} incidentContextStatus={{ state: incidentContext?.sourceStatus === "unavailable" || incidentContextQuery.isError ? "exception" : incidentContextQuery.isFetching && !incidentContext ? "loading" : "live", source: incidentContext?.source, fetchedAt: incidentContext?.fetchedAt, incidentCount: incidentContext?.incidents.length, coverageNote: incidentContext?.query.coverageNote, errorMessage: incidentContext?.unavailableReason ?? (incidentContextQuery.error instanceof Error ? incidentContextQuery.error.message : undefined) }} onRetryLiveContext={() => { void liveContextQuery.refetch(); }} onRetryIncidentContext={() => { void incidentContextQuery.refetch(); }} />
        {incidentOpen && <div className="ops-backdrop" role="presentation" onMouseDown={() => setIncidentOpen(false)}><form className="command-brief incident-form" role="dialog" aria-modal="true" aria-labelledby="incident-title" onSubmit={submitIncidentReport} onMouseDown={event => event.stopPropagation()}><div className="brief-head"><div><p className="section-label">Authenticated operational record</p><h2 id="incident-title">Report field observation</h2><p>{liveLocation.label} · first-party report only; not a verified external incident feed.</p></div><button type="button" onClick={() => setIncidentOpen(false)} aria-label="Close incident report"><X size={17} /></button></div><div className="incident-form-grid"><label>Category<select value={incidentForm.category} onChange={event => setIncidentForm({ ...incidentForm, category: event.target.value })}><option value="hazard">Road hazard</option><option value="collision">Collision</option><option value="closure">Road closure</option><option value="congestion">Congestion</option><option value="other">Other</option></select></label><label>Severity<select value={incidentForm.severity} onChange={event => setIncidentForm({ ...incidentForm, severity: event.target.value })}><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="critical">Critical</option></select></label></div><label className="incident-summary">Observation summary<textarea value={incidentForm.summary} onChange={event => setIncidentForm({ ...incidentForm, summary: event.target.value })} minLength={10} maxLength={1000} required placeholder="Describe the observation, including verification context and immediate operational concern." /></label><div className="incident-guardrail"><ShieldCheck size={14} /><span>Submit only observations you are authorized to record. The report is attributable to your authenticated workspace.</span></div><div className="brief-actions"><button type="button" className="case-secondary" onClick={() => setIncidentOpen(false)}>Cancel</button><button type="submit" className="case-primary" disabled={incidentCreateMutation.isPending}>{incidentCreateMutation.isPending ? "Saving report…" : "Save incident report"}</button></div></form></div>}
      </main>
    </div>
  );
}
