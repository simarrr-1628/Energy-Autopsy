
import React from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

function Charts({ prediction, breakdown, weeklyPredictions }) {
  const labels = ["Fridge", "AC", "Temp Effect", "Other"];

  const total = prediction || 0;

  const fridgeShare = (breakdown?.fridge || 0) * 24 * 0.3;
  const acShare = (breakdown?.ac || 0) * 24 * 0.55;
  const tempShare = Math.max(0, ((breakdown?.temp || 28) - 20) * 0.4);

  const rawSum = fridgeShare + acShare + tempShare || 1;

  const values = [
    +(total * (fridgeShare / rawSum)).toFixed(2),
    +(total * (acShare / rawSum)).toFixed(2),
    +(total * (tempShare / rawSum)).toFixed(2),
    +(total * 0.1).toFixed(2),
  ];

  const colors = ["#7B9FE8", "#9FD9A8", "#F5C78A", "#C8BEF5"];

  const pieData = {
    labels,
    datasets: [
      {
        data: values,
        backgroundColor: colors,
        borderWidth: 2,
        borderColor: "#fff",
      },
    ],
  };

  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri"];

  const base = weeklyPredictions?.Mon || prediction || 1;

  const weeklyData = [0.85, 1.0, 1.35, 1.15, 0.9].map((m) =>
    +(base * m).toFixed(3)
  );

  const barData = {
    labels: weekdays,
    datasets: [
      {
        label: "Predicted Waste (kWh)",
        data: weeklyData,
        backgroundColor: ["#C8BEF5", "#9FB8F0", "#7B9FE8", "#9FD9A8", "#B8E8C2"],
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  // Peak logic
  const peakIdx = weeklyData.indexOf(Math.max(...weeklyData));
  const peakDay = weekdays[peakIdx] ?? "—";
  const peakVal =
    weeklyData[peakIdx] != null ? weeklyData[peakIdx].toFixed(2) : "—";

  // Yesterday logic
  const todayIdx = new Date().getDay();
  const mapToWeek = [null, 0, 1, 2, 3, 4];
  const yIndex = mapToWeek[todayIdx] ?? 2;
  const yesterdayIdx = Math.max(0, yIndex - 1);

  const yesterdayDay = weekdays[yesterdayIdx];
  const yesterdayVal = weeklyData[yesterdayIdx];

  // Primary cause
  const causeLabels = [
    "Fridge Load",
    "AC Usage",
    "Temperature Stress",
    "Other",
  ];

  const maxCauseIdx = values.indexOf(Math.max(...values));
  const primaryCause = causeLabels[maxCauseIdx];

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => ` ${ctx.parsed.y.toFixed(2)} kWh wasted`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: {
          color: "#4A5568",
          font: { size: 12, family: "Inter, DM Sans, sans-serif" },
        },
      },
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0,0,0,0.05)" },
        ticks: {
          color: "#4A5568",
          font: { size: 11, family: "Inter, DM Sans, sans-serif" },
          callback: (v) => `${v} kWh`,
        },
      },
    },
  };

  return (
    <div style={styles.dashWrap}>
      <div style={styles.header}>
        <h1 style={styles.h1}>Energy Waste Autopsy Dashboard</h1>
        <p style={styles.sub}>
          Understand Why and How Much Energy is Wasted
        </p>
      </div>

      <div style={styles.topRow}>
        <div style={styles.cardLeft}>
          <p style={styles.cardTitleLeft}>Energy Waste Breakdown</p>
          <div style={{ position: "relative", height: 200 }}>
            <Pie data={pieData} options={pieOptions} />
          </div>

          {labels.map((label, i) => (
            <div key={label} style={styles.legendItem}>
              <span
                style={{ ...styles.dot, background: colors[i] }}
              />
              <span style={styles.legendText}>{label}</span>
              <span style={{ marginLeft: "auto", fontWeight: 600 }}>
                {values[i]} kWh
              </span>
            </div>
          ))}
        </div>

        <div style={styles.cardRight}>
          <div style={styles.barHeader}>
            <p style={styles.cardTitleRight}>
              Weekly Energy Waste Prediction
            </p>
            <span style={styles.peakBadge}>
              📈 Peak: {peakDay} · {peakVal} kWh
            </span>
          </div>

          <div style={{ height: 230 }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
      </div>

      <div style={styles.midRow}>
        <div style={styles.insightCoral}>
          🌀 Excess HVAC runtime due to incorrect setpoint
        </div>
        <div style={styles.insightGreen}>
          🔌 Idle devices running during peak hours
        </div>
        <div style={styles.insightBlue}>
          🌤️ High energy use on hot, humid days
        </div>
      </div>

      <div style={styles.bottomCard}>
        <h2 style={styles.bottomTitle}>
          Peak Daily Waste: {peakVal} kWh ({peakDay})
        </h2>

        <p style={styles.bottomSub}>
          Yesterday ({yesterdayDay}):{" "}
          {yesterdayVal?.toFixed(2) || 0} kWh wasted
        </p>

        <p style={styles.bottomSub}>
          Primary Cause: {primaryCause}
        </p>
      </div>
    </div>
  );
}

const styles = {
  dashWrap: {
    maxWidth: 860,
    margin: "0 auto",
    padding: "1.5rem",
    fontFamily: "Inter, DM Sans, sans-serif",
    background: "#F7F6FF", // 👈 soft theme background
    minHeight: "100vh",
  },
  header: { textAlign: "center", marginBottom: "1.5rem" },
  h1: { fontSize: 24, fontWeight: 600, color: "#3C3489" },
  sub: { fontSize: 14, color: "#5F5E5A" },

  topRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1.6fr",
    gap: "1rem",
  },

  cardLeft: {
    background: "#EEEDFE",
    borderRadius: 12,
    padding: "1rem",
  },

  cardRight: {
    background: "#E1F5EE",
    borderRadius: 12,
    padding: "1rem",
  },

  cardTitleLeft: { fontWeight: 600, color: "#3C3489" },
  cardTitleRight: { fontWeight: 600, color: "#085041" },

  legendItem: {
    display: "flex",
    marginTop: 6,
    fontSize: 12,
  },

  dot: { width: 10, height: 10, borderRadius: "50%", marginRight: 6 },

  legendText: { fontSize: 12 },

  midRow: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "1rem",
    marginTop: "1rem",
  },

  insightCoral: {
    background: "#FAECE7",
    padding: "1rem",
    borderRadius: 10,
  },

  insightGreen: {
    background: "#EAF3DE",
    padding: "1rem",
    borderRadius: 10,
  },

  insightBlue: {
    background: "#E6F1FB",
    padding: "1rem",
    borderRadius: 10,
  },

  bottomCard: {
    marginTop: "1rem",
    background: "#EEEDFE",
    padding: "1rem",
    borderRadius: 12,
    textAlign: "center",
  },

  bottomTitle: { color: "#3C3489" },
  bottomSub: { color: "#534AB7", fontSize: 13 },
};

export default Charts;