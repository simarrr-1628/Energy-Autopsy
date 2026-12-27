
import React, { useState } from "react";
import InputForm from "./components/InputForm";
import Charts from "./components/Charts";

function App() {
  const [prediction, setPrediction] = useState(null);
  const [breakdown, setBreakdown] = useState({});
  const [loading, setLoading] = useState(false);
  const [weeklyPredictions, setWeeklyPredictions] = useState(null);

  // ── Numeric submit: calls /predict then /weekly_predict ──
  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error(`predict failed: ${res.status}`);
      const data = await res.json();

      setPrediction(data.prediction);
      setBreakdown(formData);

      const weeklyRes = await fetch("http://127.0.0.1:8000/weekly_predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!weeklyRes.ok) throw new Error(`weekly_predict failed`);
      const weeklyData = await weeklyRes.json();

      setWeeklyPredictions(weeklyData);
    } catch (err) {
      console.error("Numeric submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  // ── NLP submit: calls /nlp_predict then /weekly_predict ──
  const handleNlpSubmit = async (query) => {
    setLoading(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/nlp_predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error(`nlp_predict failed`);
      const data = await res.json();

      setPrediction(data.prediction);
      setBreakdown(data.features);

      const weeklyRes = await fetch("http://127.0.0.1:8000/weekly_predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fridge: data.features.fridge,
          ac: data.features.ac,
          temp: data.features.temp,
        }),
      });
      if (!weeklyRes.ok) throw new Error(`weekly_predict failed`);
      const weeklyData = await weeklyRes.json();

      setWeeklyPredictions(weeklyData);

      return data;
    } catch (err) {
      console.error("NLP submit error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        background: "#F7F6FF",   // ✅ FULL PAGE BACKGROUND FIX
        minHeight: "100vh",      // ✅ Covers entire screen
      }}
    >
      <InputForm
        onSubmit={handleSubmit}
        onNlpSubmit={handleNlpSubmit}
        loading={loading}
        lastPrediction={prediction}
      />

      {prediction !== null && (
        <Charts
          prediction={prediction}
          breakdown={breakdown}
          weeklyPredictions={weeklyPredictions}
        />
      )}
    </div>
  );
}

export default App;