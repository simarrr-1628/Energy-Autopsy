import React, { useState, useEffect } from "react";

// ─── Palette ────
const P = {
  purple: { bg: "#EEEDFE", border: "#AFA9EC", title: "#3C3489", accent: "#534AB7", pill: "#C8BEF5", glow: "#AFA9EC55" },
  teal:   { bg: "#E1F5EE", border: "#5DCAA5", title: "#085041", accent: "#0A6644", pill: "#9FD9A8", glow: "#5DCAA555" },
  coral:  { bg: "#FAECE7", border: "#F0997B", title: "#712B13", accent: "#C05020", pill: "#F5C78A", glow: "#F0997B55" },
};

// ─── Animated floating orbs background ──
function AnimatedBg() {
  const orbs = [
    { color: "#C8BEF5", size: 280, top: "-80px",   left: "-70px",  dur: 14 },
    { color: "#9FD9A8", size: 220, top: "25%",     right: "-60px", dur: 18 },
    { color: "#F5C78A", size: 190, bottom: "-50px", left: "35%",   dur: 12 },
    { color: "#7B9FE8", size: 150, top: "60%",     left: "8%",     dur: 20 },
    { color: "#C8BEF5", size: 110, bottom: "10%",  right: "18%",   dur: 16 },
  ];
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0, borderRadius: 22, pointerEvents: "none" }}>
      {orbs.map((o, i) => (
        <div key={i} style={{
          position: "absolute", width: o.size, height: o.size, borderRadius: "50%",
          background: o.color, opacity: 0.26, filter: "blur(56px)",
          top: o.top, left: o.left, right: o.right, bottom: o.bottom,
          animation: `floatOrb${i} ${o.dur}s ease-in-out infinite`,
          animationDelay: `${i * 1.9}s`,
        }} />
      ))}
    </div>
  );
}

// ─── Stat ticker ───
const STATS = [
  { icon: "⚡", label: "Avg Daily Waste",    value: "12.4 kWh"       },
  { icon: "🌡️", label: "Temp Sensitivity",   value: "+0.8 kWh / °C" },
  { icon: "❄️",  label: "AC Contribution",    value: "~45%"           },
  { icon: "🧊", label: "Fridge Baseline",    value: "0.5 kWh"        },
  { icon: "📅", label: "Peak Waste Day",     value: "Wednesday"      },
  { icon: "💸", label: "Est. Monthly Extra", value: "₹620"           },
];
function StatTicker() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(p => (p + 1) % STATS.length), 2800);
    return () => clearInterval(t);
  }, []);
  const s = STATS[idx];
  return (
    <div style={T.wrap}>
      <span style={T.live}>● LIVE</span>
      <span style={{ fontSize: 15 }}>{s.icon}</span>
      <span style={T.label}>{s.label}:</span>
      <span style={T.value}>{s.value}</span>
      <div style={T.dots}>
        {STATS.map((_, i) => (
          <span key={i} style={{ ...T.dot, opacity: i === idx ? 1 : 0.28, background: i === idx ? "#7B9FE8" : "#AFA9EC" }} />
        ))}
      </div>
    </div>
  );
}
const T = {
  wrap:  { display: "flex", alignItems: "center", gap: 8, background: "rgba(255,255,255,0.58)", backdropFilter: "blur(10px)", border: "0.5px solid #AFA9EC", borderRadius: 30, padding: "8px 18px", marginBottom: "1.4rem", flexWrap: "wrap" },
  live:  { fontSize: 10, fontWeight: 800, color: "#C05020", letterSpacing: 1.2 },
  label: { fontSize: 12, color: "#5F5E5A", fontWeight: 500 },
  value: { fontSize: 13, fontWeight: 700, color: "#3C3489", flex: 1 },
  dots:  { display: "flex", gap: 4, marginLeft: "auto" },
  dot:   { width: 6, height: 6, borderRadius: "50%", transition: "opacity 0.4s, background 0.4s" },
};

// ─── Waste gauge — shows last model prediction ─────
function WasteGauge({ lastPrediction }) {
  const hasValue = lastPrediction !== null && lastPrediction !== undefined;
  const pct      = hasValue ? Math.min(100, (lastPrediction / 20) * 100) : 0;
  const col      = pct < 35 ? "#9FD9A8" : pct < 65 ? "#F5C78A" : "#F0997B";
  const textCol  = pct > 65 ? "#C05020" : pct > 35 ? "#8B6914" : "#0A6644";
  const label    = hasValue
    ? `${lastPrediction.toFixed(2)} kWh/day (model output)`
    : "Submit a prediction first";

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: P.purple.title, textTransform: "uppercase", letterSpacing: 0.7 }}>
          ⚡ Last model prediction
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, color: textCol }}>{label}</span>
      </div>
      <div style={{ height: 9, borderRadius: 99, background: "#E0DEFA", overflow: "hidden" }}>
        <div style={{
          height: "100%", borderRadius: 99,
          width: `${pct}%`,
          background: `linear-gradient(90deg, #9FD9A8, ${col})`,
          transition: "width 0.5s cubic-bezier(.4,0,.2,1)",
        }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
        <span style={{ fontSize: 10, color: "#9E9B9B" }}>Low waste</span>
        <span style={{ fontSize: 10, color: "#9E9B9B" }}>High waste (20 kWh)</span>
      </div>
    </div>
  );
}

// ─── Reusable input field ───
function FieldInput({ label, icon, placeholder, value, onChange, color, unit }) {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: color.title, marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.8 }}>
        <span>{icon}</span>{label}
      </label>
      <div style={{ position: "relative" }}>
        <input
          type="number" value={value} onChange={onChange} placeholder={placeholder}
          onFocus={() => setFocus(true)} onBlur={() => setFocus(false)}
          style={{
            width: "100%", padding: "11px 40px 11px 14px", borderRadius: 10, boxSizing: "border-box",
            border: `1.5px solid ${focus ? color.border : "#D8D5F5"}`,
            background: focus ? "#fff" : color.bg, color: "#2D2B4E", fontSize: 14, outline: "none",
            fontFamily: "'DM Sans','Segoe UI',sans-serif",
            transition: "border 0.2s, background 0.2s, box-shadow 0.2s",
            boxShadow: focus ? `0 0 0 3px ${color.glow}` : "none",
          }}
        />
        {unit && (
          <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", fontSize: 11, color: color.accent, fontWeight: 700, opacity: 0.75 }}>
            {unit}
          </span>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ────
export default function InputForm({ onSubmit, onNlpSubmit, loading, lastPrediction }) {
  const [fridge, setFridge]         = useState("");
  const [ac, setAc]                 = useState("");
  const [temp, setTemp]             = useState("");
  const [nlpQuery, setNlpQuery]     = useState("");
  const [nlpFocus, setNlpFocus]     = useState(false);
  const [numHover, setNumHover]     = useState(false);
  const [nlpHover, setNlpHover]     = useState(false);
  const [nlpLoading, setNlpLoading] = useState(false);
  const [nlpInsight, setNlpInsight] = useState("");
  const [nlpError, setNlpError]     = useState("");
  const [nlpParsed, setNlpParsed]   = useState(null);
  const [activeTab, setActiveTab]   = useState("numeric");

  // ── Numeric submit — delegate entirely to App.js ───
  const handleNumericSubmit = () => {
    if (!fridge && !ac && !temp) return;
    onSubmit({ fridge: parseFloat(fridge) || 0, ac: parseFloat(ac) || 0, temp: parseFloat(temp) || 25 });
  };

  // ── NLP submit — App.js owns ALL backend calls, we just display the result ─
  const handleNlpSubmit = async () => {
    if (!nlpQuery.trim()) return;
    setNlpLoading(true);
    setNlpError("");
    setNlpParsed(null);
    setNlpInsight("");

    try {
      // onNlpSubmit lives in App.js and handles /nlp_predict + /weekly_predict
      const result = await onNlpSubmit(nlpQuery);
      if (result?.features) setNlpParsed(result.features);
      if (result?.insight)  setNlpInsight(result.insight);
    } catch (err) {
      console.error("NLP error:", err);
      setNlpError("Cannot connect to backend. Is FastAPI running on port 8000?");
    } finally {
      setNlpLoading(false);
    }
  };

  const chips = [
    "AC 8 hrs at 35°C",
    "Large fridge + lights overnight",
    "Two ACs, humid day 38°C",
    "Summer heat wave scenario",
    "Fridge at 0.8 kW, mild day",
  ];

  const presets = [
    { label: "Eco Mode",   icon: "🌿", f: 0.4, a: 1.0, t: 24 },
    { label: "Normal Day", icon: "☀️", f: 0.5, a: 2.0, t: 30 },
    { label: "Heat Wave",  icon: "🔥", f: 0.6, a: 3.5, t: 38 },
  ];

  return (
    <div style={S.outer}>
      <AnimatedBg />

      <style>{`
        @keyframes floatOrb0 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-20px) scale(1.05)} }
        @keyframes floatOrb1 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-26px) scale(1.07)} }
        @keyframes floatOrb2 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-16px) scale(1.04)} }
        @keyframes floatOrb3 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-22px) scale(1.06)} }
        @keyframes floatOrb4 { 0%,100%{transform:translateY(0) scale(1)} 50%{transform:translateY(-18px) scale(1.05)} }
        @keyframes spin { to { transform:rotate(360deg) } }
        @keyframes fadeSlide { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:none} }
        .preset-btn:hover { background: rgba(255,255,255,0.9) !important; transform:translateY(-2px); box-shadow:0 4px 12px rgba(123,159,232,0.18) !important; }
        .chip-item:hover { opacity:0.75; transform:scale(0.97); }
      `}</style>

      <div style={S.inner}>
        {/* Header */}
        <div style={S.header}>
          <div style={S.headBadge}>🔋 Energy Input Console</div>
          <h2 style={S.title}>Configure Your Energy Prediction</h2>
          <p style={S.sub}>Enter appliance data numerically — or just describe your scenario in plain English</p>
        </div>

        <StatTicker />

        {/* Tab switcher */}
        <div style={S.tabRow}>
          {[
            { id: "numeric", label: "📊 Numeric Input", col: P.purple },
            { id: "nlp",     label: "💬 Ask AI (NLP)",  col: P.teal   },
          ].map(tab => {
            const active = activeTab === tab.id;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
                flex: 1, padding: "11px 0", borderRadius: 11, fontSize: 13, fontWeight: 700,
                cursor: "pointer", transition: "all 0.22s", letterSpacing: 0.2,
                fontFamily: "'DM Sans','Segoe UI',sans-serif", border: "none",
                background: active ? tab.col.accent : "rgba(255,255,255,0.55)",
                color: active ? "#fff" : "#5F5E5A",
                boxShadow: active ? `0 4px 16px ${tab.col.glow}` : "none",
              }}>
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── NUMERIC PANEL ── */}
        {activeTab === "numeric" && (
          <div style={{ ...S.panel, background: P.purple.bg, border: `1px solid ${P.purple.border}`, animation: "fadeSlide 0.3s ease" }}>
            <div style={S.panelHead}>
              <span style={{ ...S.badge, background: P.purple.pill, color: P.purple.title }}>⚙️ Appliance Settings</span>
              <p style={{ ...S.panelDesc, color: P.purple.accent }}>Enter wattage for each appliance and current ambient temperature</p>
            </div>

            <WasteGauge lastPrediction={lastPrediction} />

            <div style={S.fieldGrid}>
              <FieldInput label="Fridge" icon="🧊" placeholder="0.5" unit="kW"
                value={fridge} onChange={e => setFridge(e.target.value)} color={P.purple} />
              <FieldInput label="AC" icon="❄️" placeholder="2.0" unit="kW"
                value={ac} onChange={e => setAc(e.target.value)} color={P.purple} />
              <FieldInput label="Temperature" icon="🌡️" placeholder="30" unit="°C"
                value={temp} onChange={e => setTemp(e.target.value)} color={P.purple} />
            </div>

            <p style={S.quickLabel}>⚡ Quick Presets</p>
            <div style={S.presetRow}>
              {presets.map(p => (
                <button key={p.label} className="preset-btn"
                  onClick={() => { setFridge(String(p.f)); setAc(String(p.a)); setTemp(String(p.t)); }}
                  style={S.presetBtn}>
                  <span style={{ fontSize: 22 }}>{p.icon}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: P.purple.title }}>{p.label}</span>
                  <span style={{ fontSize: 10.5, color: "#888" }}>AC {p.a}kW · {p.t}°C</span>
                </button>
              ))}
            </div>

            <button
              onMouseEnter={() => setNumHover(true)}
              onMouseLeave={() => setNumHover(false)}
              onClick={handleNumericSubmit}
              disabled={loading}
              style={{
                ...S.submitBtn,
                background: loading ? "#9B94D8" : numHover ? P.purple.accent : "#6A5AE0",
                boxShadow: numHover && !loading ? `0 6px 22px ${P.purple.glow}` : `0 3px 10px ${P.purple.glow}`,
                cursor: loading ? "wait" : "pointer",
                opacity: loading ? 0.85 : 1,
              }}>
              {loading
                ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ display: "inline-block", width: 15, height: 15, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                    Predicting…
                  </span>
                : "⚡ Generate Prediction & Charts"}
            </button>
          </div>
        )}

        {/* ── NLP PANEL ── */}
        {activeTab === "nlp" && (
          <div style={{ ...S.panel, background: P.teal.bg, border: `1px solid ${P.teal.border}`, animation: "fadeSlide 0.3s ease" }}>
            <div style={S.panelHead}>
              <span style={{ ...S.badge, background: P.teal.pill, color: P.teal.title }}>🤖 AI Natural Language Mode</span>
              <p style={{ ...S.panelDesc, color: P.teal.accent }}>Describe your home setup — the backend extracts values and rebuilds the charts automatically</p>
            </div>

            {/* Flow strip */}
            <div style={S.flowStrip}>
              {["📝 You describe", "→", "🔍 Backend parses", "→", "📊 Charts update"].map((s, i) => (
                <span key={i} style={{ fontSize: 11.5, color: i % 2 === 1 ? "#9EB8B0" : P.teal.title, fontWeight: i % 2 === 0 ? 700 : 400 }}>{s}</span>
              ))}
            </div>

            <label style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 700, color: P.teal.title, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.8 }}>
              🗣️ Describe Your Scenario
            </label>
            <textarea
              value={nlpQuery}
              onChange={e => setNlpQuery(e.target.value)}
              placeholder="e.g. My AC runs 8 hours a day at 35°C, fridge is always on at 0.6 kW. How much energy am I wasting each day?"
              onFocus={() => setNlpFocus(true)}
              onBlur={() => setNlpFocus(false)}
              rows={4}
              style={{
                width: "100%", padding: "12px 14px", borderRadius: 11, boxSizing: "border-box",
                border: `1.5px solid ${nlpFocus ? P.teal.border : "#B8E8CC"}`,
                background: nlpFocus ? "#fff" : P.teal.bg, color: "#2D2B4E",
                fontSize: 14, outline: "none", resize: "none", lineHeight: 1.65,
                fontFamily: "'DM Sans','Segoe UI',sans-serif",
                boxShadow: nlpFocus ? `0 0 0 3px ${P.teal.glow}` : "none",
                transition: "border 0.2s, box-shadow 0.2s", marginBottom: 10,
              }}
            />

            {/* Chips */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14, alignItems: "center" }}>
              <span style={{ fontSize: 11, color: "#888", fontWeight: 500 }}>Try:</span>
              {chips.map(c => (
                <span key={c} className="chip-item" onClick={() => setNlpQuery(c)} style={{
                  fontSize: 12, fontWeight: 500, borderRadius: 20, padding: "4px 12px",
                  background: P.teal.pill, color: P.teal.title, border: `1px solid ${P.teal.border}`,
                  cursor: "pointer", transition: "opacity 0.15s, transform 0.15s",
                }}>{c}</span>
              ))}
            </div>

            {/* Parsed result box */}
            {nlpParsed && !nlpLoading && (
              <div style={{ background: "rgba(255,255,255,0.72)", border: `1px solid ${P.teal.border}`, borderRadius: 12, padding: "12px 14px", marginBottom: 12, animation: "fadeSlide 0.3s ease" }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: P.teal.title, display: "block", marginBottom: 7 }}>
                  ✅ Values extracted from your description
                </span>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: nlpInsight ? 8 : 0 }}>
                  {[
                    { icon: "🧊", k: "Fridge", v: `${nlpParsed.fridge} kW` },
                    { icon: "❄️", k: "AC",     v: `${nlpParsed.ac} kW`     },
                    { icon: "🌡️", k: "Temp",   v: `${nlpParsed.temp}°C`   },
                  ].map(item => (
                    <div key={item.k} style={{ display: "flex", alignItems: "center", gap: 5, background: P.teal.pill, border: `0.5px solid ${P.teal.border}`, borderRadius: 20, padding: "4px 12px" }}>
                      <span style={{ fontSize: 14 }}>{item.icon}</span>
                      <span style={{ fontSize: 12, color: P.teal.title, fontWeight: 700 }}>{item.k}: {item.v}</span>
                    </div>
                  ))}
                </div>
                {nlpInsight && (
                  <p style={{ fontSize: 12.5, color: P.teal.accent, margin: 0, lineHeight: 1.55, fontStyle: "italic" }}>
                    💡 {nlpInsight}
                  </p>
                )}
              </div>
            )}

            {nlpError && (
              <div style={{ background: P.coral.bg, border: `1px solid ${P.coral.border}`, borderRadius: 10, padding: "10px 14px", marginBottom: 12 }}>
                <span style={{ fontSize: 12.5, color: P.coral.title }}>⚠️ {nlpError}</span>
              </div>
            )}

            <button
              onMouseEnter={() => setNlpHover(true)}
              onMouseLeave={() => setNlpHover(false)}
              onClick={handleNlpSubmit}
              disabled={nlpLoading || loading}
              style={{
                ...S.submitBtn,
                background: nlpLoading || loading ? "#5DCAA5" : nlpHover ? P.teal.accent : "#1A9B6C",
                boxShadow: nlpHover && !nlpLoading ? `0 6px 22px ${P.teal.glow}` : `0 3px 10px ${P.teal.glow}`,
                cursor: nlpLoading || loading ? "wait" : "pointer",
                opacity: nlpLoading || loading ? 0.85 : 1,
              }}>
              {nlpLoading || loading
                ? <span style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ display: "inline-block", width: 15, height: 15, border: "2px solid rgba(255,255,255,0.4)", borderTopColor: "#fff", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                    Parsing &amp; predicting…
                  </span>
                : "🤖 Parse & Generate Charts"}
            </button>
          </div>
        )}

        {/* Tip bar */}
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, background: P.coral.bg, border: `0.5px solid ${P.coral.border}`, borderRadius: 11, padding: "11px 16px", marginTop: 0 }}>
          <span style={{ fontSize: 16 }}>💡</span>
          <span style={{ fontSize: 12.5, color: P.coral.title, lineHeight: 1.55 }}>
            <strong>Numeric mode</strong> gives precise predictions from your exact values.{" "}
            <strong>NLP mode</strong> lets you describe your scenario in plain English and the backend extracts the features automatically.
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Styles ──
const S = {
  outer: {
    position: "relative", maxWidth: 940, margin: "0 auto", borderRadius: 22,
    background: "linear-gradient(140deg, #F2F0FF 0%, #E5F7F0 52%, #FEF5EC 100%)",
    padding: "2rem 2rem 1.6rem", overflow: "hidden",
    fontFamily: "'DM Sans','Segoe UI',sans-serif",
    boxShadow: "0 10px 48px rgba(123,159,232,0.14)",
  },
  inner:     { position: "relative", zIndex: 1 },
  header:    { textAlign: "center", marginBottom: "1.2rem" },
  headBadge: {
    display: "inline-block", fontSize: 11, fontWeight: 800, letterSpacing: 1.3,
    textTransform: "uppercase", color: P.purple.accent,
    background: P.purple.pill, borderRadius: 20, padding: "4px 15px", marginBottom: 9,
  },
  title:     { fontSize: 26, fontWeight: 700, color: "#3C3489", margin: "0 0 5px 0" },
  sub:       { fontSize: 13.5, color: "#5F5E5A", margin: 0 },
  tabRow:    { display: "flex", gap: 10, marginBottom: "1.2rem" },
  panel:     { borderRadius: 16, padding: "1.7rem", marginBottom: "1rem" },
  panelHead: { marginBottom: "1rem" },
  badge:     { display: "inline-block", fontSize: 12, fontWeight: 700, borderRadius: 20, padding: "4px 13px" },
  panelDesc: { fontSize: 12.5, marginTop: 6, marginBottom: 0, lineHeight: 1.5, opacity: 0.9 },
  fieldGrid: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.9rem", marginBottom: "0.5rem" },
  quickLabel:{ fontSize: 11, fontWeight: 700, color: "#3C3489", textTransform: "uppercase", letterSpacing: 0.8, margin: "2px 0 9px" },
  presetRow: { display: "flex", gap: 9, marginBottom: "1.1rem" },
  presetBtn: {
    flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
    padding: "12px 8px", borderRadius: 12, background: "rgba(255,255,255,0.6)",
    border: "1px solid #D8D5F5", cursor: "pointer",
    transition: "all 0.18s", fontFamily: "'DM Sans','Segoe UI',sans-serif",
    boxShadow: "0 2px 6px rgba(123,159,232,0.08)",
  },
  submitBtn: {
    width: "100%", padding: "14px 0", borderRadius: 12, border: "none", color: "#fff",
    fontSize: 14.5, fontWeight: 700, cursor: "pointer", letterSpacing: 0.3,
    transition: "all 0.22s", fontFamily: "'DM Sans','Segoe UI',sans-serif",
  },
  flowStrip: {
    display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap",
    background: "rgba(255,255,255,0.52)", border: `0.5px solid ${P.teal.border}`,
    borderRadius: 10, padding: "8px 14px", marginBottom: 13,
  },
};