# RoadGuard AI Preview Design Brief

## Three visual directions

### Theme Name: Sentinel Mission Control
Very Brief Intro: A dark graphite safety-operations interface where the map is treated as the primary instrument and amber/coral signals mark elevated risk. It should feel like a calm, premium command center for evidence-led decisions.
Probability: 0.07

### Theme Name: SafeGrid Intelligence
Very Brief Intro: A bright civic-tech system built around ivory surfaces, deep navy typography, and teal safety states. It prioritizes clarity, accessibility, and trust for public-sector and stakeholder audiences.
Probability: 0.04

### Theme Name: Urban Neural Network
Very Brief Intro: A futuristic multimodal AI interface with deep midnight surfaces, luminous road traces, and data-flow motifs. It foregrounds the intelligence layer and is deliberately more immersive than operational.
Probability: 0.08

## Selected direction: Sentinel Mission Control

### Design Movement
Contemporary mission-control editorialism: a blend of aviation instrumentation, premium observability software, and restrained brutalist information design.

### Core Principles
1. The map is the hero instrument; every supporting panel explains or prioritizes what is happening in the geography.
2. Risk is communicated through a disciplined signal language: cyan for active intelligence, amber for attention, coral for elevated risk, and mint for verified health.
3. Dense information is staged in layers so the interface feels capable without becoming noisy.
4. Every prediction is paired with evidence, confidence, and an explicit decision-support disclaimer.

### Color Philosophy
Graphite and ink establish focus and reduce visual fatigue. Electric cyan represents live intelligence rather than decoration. Amber and coral are reserved for meaningful risk signals; mint indicates system health and calibrated confidence. The palette should feel serious, precise, and unmistakably safety-oriented rather than like a generic AI gradient.

### Layout Paradigm
Use a persistent left rail, a wide asymmetric command canvas, and a right-side evidence drawer. The top row establishes the operational context; the center is a layered map surface; the lower row provides trend and model-health context. Avoid a centered marketing layout and avoid giving every card equal visual weight.

### Signature Elements
1. A compact “Risk Pulse” instrument with a segmented risk arc and short evidence stack.
2. A vector-style city map with glowing road traces, incident nodes, and a selected risk corridor.
3. Thin calibration ticks, uppercase micro-labels, and subtle scanline/noise texture used sparingly as an instrumentation motif.

### Interaction Philosophy
Interactions should feel like inspecting an instrument: selection is crisp, panels slide into view, and every hover reveals context rather than decoration. The prototype uses visible state changes for navigation, date-window selection, map filters, and the “Predict risk” action.

### Animation
Use 180–260ms ease-out transitions for tabs, buttons, and evidence drawers. Allow map traces and risk nodes to breathe with low-amplitude opacity changes, but respect reduced-motion preferences. Stagger the first dashboard reveal by 40–60ms per block and never animate data values in a way that implies live safety-critical certainty.

### Typography System
Use Space Grotesk for display headings and labels, paired with IBM Plex Sans for body copy and operational detail. Headings use tight tracking and strong weight; micro-labels use uppercase lettering with generous tracking; numeric readouts use tabular figures and clear contrast.

### Brand Essence
RoadGuard AI is an explainable road-risk intelligence layer for analysts, planners, and safety teams who need to see where risk is building and understand why. Personality adjectives: vigilant, composed, evidence-led.

### Brand Voice
Headlines should be direct and operational; CTAs should describe an action and its evidence; microcopy should be precise about uncertainty. Example lines: “See where risk is building.” and “Inspect the evidence behind this forecast.”

### Wordmark & Logo
The mark is a compact shield intersected by a forward-moving road line, with a single cyan signal node at the point of convergence. It should read as protection plus trajectory, not a generic location pin. The preview uses a CSS-rendered symbol so the brand mark remains crisp at every size.

### Signature Brand Color
Signal Cyan: `#35D7E8`, used as the ownable intelligence accent against graphite surfaces.

## Preview scope

This first live preview is intentionally frontend-only and uses clearly labeled sample data. It demonstrates the intended product experience: Overview, Risk Map, Predict Risk, Why This Risk, Traffic Vision, Analytics, Model Center, and AI Assistant navigation, with the first three states rendered as interactive panels.

## Style Decisions

- The map surface is RoadGuard’s signature instrument: vector road geometry, luminous risk corridors, incident nodes, calibration marks, and evidence overlays take priority over generic satellite-dashboard treatment.
- Signal Cyan `#35D7E8` is reserved for active intelligence, selected states, and primary prediction actions. Amber, coral, and mint remain semantic safety, risk, and model-health signals.
- The brand lockup uses a custom shield-plus-forward-road symbol with one cyan convergence node and a deliberately styled RoadGuard AI wordmark.
