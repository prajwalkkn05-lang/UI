import React, { useEffect, useState } from "react";

interface Registration {
  id: number;
  registered_at: string;
  user: {
    first_name: string;
    last_name: string;
    email: string;
    student_profile?: {
      roll_number?: string;
      year_of_study?: string;
      branch?: string;
    };
  };
}

const AdminEventRegistrations: React.FC = () => {
  const [eventId, setEventId] = useState<number | "">("");
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRegistrations = async () => {
    if (!eventId) return;

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `http://localhost:8000/registrations/events/${eventId}/registrations`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to fetch registrations");
      }

      const data = await response.json();
      setRegistrations(data);
    } catch (err) {
      setError("Unable to load registrations");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Event Registrations</h1>

      {/* EVENT ID INPUT */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="number"
          placeholder="Enter Event ID"
          value={eventId}
          onChange={(e) => setEventId(Number(e.target.value))}
          style={{ padding: "8px", marginRight: "10px" }}
        />
        <button onClick={fetchRegistrations} style={{ padding: "8px 16px" }}>
          Load Registrations
        </button>
      </div>

      {/* STATES */}
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      {/* TABLE */}
      {registrations.length > 0 && (
        <table border={1} cellPadding={10} cellSpacing={0}>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>USN</th>
              <th>Year</th>
              <th>Branch</th>
              <th>Registered At</th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((r) => (
              <tr key={r.id}>
                <td>{r.user.first_name} {r.user.last_name}</td>
                <td>{r.user.email}</td>
                <td>{r.user.student_profile?.roll_number || "-"}</td>
                <td>{r.user.student_profile?.year_of_study || "-"}</td>
                <td>{r.user.student_profile?.branch || "-"}</td>
                <td>{new Date(r.registered_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {registrations.length === 0 && !loading && eventId && (
        <p>No registrations found for this event.</p>
      )}
    </div>
  );
};

export default AdminEventRegistrations;
