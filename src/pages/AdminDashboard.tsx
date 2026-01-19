// EVENT-MANAGER-UI/src/pages/AdminDashboard.tsx

import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";

const AdminDashboard: React.FC = () => {
  // ========================
  // STATE
  // ========================
  const [registrationsPerEvent, setRegistrationsPerEvent] = useState<any[]>([]);
  const [registrationsOverTime, setRegistrationsOverTime] = useState<any[]>([]);

  // ========================
  // EXCEL EXPORT (UNCHANGED)
  // ========================
  const downloadUserExcel = async () => {
    try {
      const response = await fetch(
        "http://localhost:8000/admin/export-users",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) throw new Error("Network response was not ok");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Registered_Users.xlsx";
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export failed", error);
    }
  };

  // ========================
  // FETCH ANALYTICS
  // ========================
  useEffect(() => {
    const token = localStorage.getItem("token");

    // Registrations per event
    fetch("http://localhost:8000/analytics/registrations-per-event", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.labels.map((label: string, i: number) => ({
          name: label,
          count: data.values[i],
        }));
        setRegistrationsPerEvent(formatted);
      });

    // Registrations over time
    fetch("http://localhost:8000/analytics/registrations-over-time", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        const formatted = data.labels.map((label: string, i: number) => ({
          date: label,
          count: data.values[i],
        }));
        setRegistrationsOverTime(formatted);
      });
  }, []);

  return (
    <div className="admin-container" style={{ padding: "20px" }}>
      <h1>Admin Dashboard</h1>

      {/* ========================
          EXPORT BUTTON
         ======================== */}
      <button
        onClick={downloadUserExcel}
        style={{
          padding: "10px 20px",
          backgroundColor: "#28a745",
          color: "white",
          border: "none",
          borderRadius: "4px",
          cursor: "pointer",
          marginBottom: "30px",
        }}
      >
        Export Users to Excel
      </button>

      {/* ========================
          BAR CHART
         ======================== */}
      <h2>Registrations per Event</h2>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={registrationsPerEvent}>
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="count" />
        </BarChart>
      </ResponsiveContainer>

      {/* ========================
          LINE CHART
         ======================== */}
      <h2 style={{ marginTop: "40px" }}>Registrations Over Time</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={registrationsOverTime}>
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line dataKey="count" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default AdminDashboard;
