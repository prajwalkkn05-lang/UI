import React, { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  Alert,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  Stack,
} from "@mui/material";
import { Grid } from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
    LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import EventIcon from "@mui/icons-material/Event";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { useParams, useNavigate } from "react-router-dom";
import { Event } from "../types";
import { eventService } from "../services/eventService";
import { registrationService } from "../services/registrationService";
import { useAuth } from "../context/AuthContext";
import CreateEventModal from "../components/CreateEventModal";

const EventDetails: React.FC = () => {
  const { user, isAdmin } = useAuth();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [eventAnalytics, setEventAnalytics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);
  const [showRegistrations, setShowRegistrations] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [timelineData, setTimelineData] = useState<any[]>([]);
const [yearData, setYearData] = useState<any[]>([]);

  /* =========================
     FETCH EVENT
  ========================= */
  const fetchEventDetails = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await eventService.getEventById(Number(id));
      setEvent(data);
    } catch {
      setError("Failed to load event details");
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     CHECK USER REGISTRATION
  ========================= */
  const checkMyRegistration = async () => {
    if (!id) return;
    try {
      const myRegs = await registrationService.getMyRegistrations();
      setIsRegistered(myRegs.some((r) => r.event_id === Number(id)));
    } catch {
      console.error("Failed to check registration");
    }
  };

  /* =========================
     LOAD EVENT REGISTRATIONS
  ========================= */
  const loadRegistrations = async () => {
    if (!id) return;
    try {
      const regs = await registrationService.getEventRegistrations(Number(id));
      setRegistrations(regs);
      setShowRegistrations(true);
    } catch {
      setError("Failed to load registrations");
    }
  };

  /* =========================
     LOAD EVENT ANALYTICS
  ========================= */
  const loadEventAnalytics = async () => {
    if (!id) return;

    try {
      const response = await fetch(
        `http://localhost:8000/analytics/event/${id}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      if (!response.ok) throw new Error("Analytics fetch failed");

      const data = await response.json();
      const formatted = data.labels.map((label: string, i: number) => ({
        name: label,
        value: data.values[i],
      }));

      setEventAnalytics(formatted);
    } catch (err) {
      console.error("Analytics error", err);
    }
  };

  const loadRegistrationsOverTime = async () => {
  if (!id) return;

  const res = await fetch(
    `http://localhost:8000/analytics/event/${id}/registrations-over-time`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );

  const data = await res.json();
  setTimelineData(data);
};

const loadRegistrationsByYear = async () => {
  if (!id) return;

  const res = await fetch(
    `http://localhost:8000/analytics/event/${id}/registrations-by-year`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
      },
    }
  );

  const data = await res.json();
  setYearData(data);
};


  /* =========================
     ACTIONS
  ========================= */
  const handleRegister = async () => {
    if (!id) return;
    try {
      await registrationService.registerForEvent(Number(id));
      setSuccess("Successfully registered!");
      fetchEventDetails();
      checkMyRegistration();
      loadEventAnalytics(); // refresh chart
    } catch (err: any) {
      setError(err.response?.data?.detail || "Registration failed");
    }
  };

  const handleUnregister = async () => {
    if (!id) return;
    try {
      await registrationService.unregisterFromEvent(Number(id));
      setSuccess("Successfully unregistered!");
      fetchEventDetails();
      checkMyRegistration();
      loadEventAnalytics();
    } catch (err: any) {
      setError(err.response?.data?.detail || "Unregistration failed");
    }
  };

  const handleDeleteEvent = async () => {
    if (!id || !window.confirm("Delete this event?")) return;
    try {
      await eventService.deleteEvent(Number(id));
      navigate("/events");
    } catch {
      setError("Failed to delete event");
    }
  };

  const handleExportRegistrations = async () => {
    if (!id) return;
    try {
      const blob =
        await registrationService.exportEventRegistrations(Number(id));
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${event?.title}_registrations.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      setError("Export failed");
    }
  };

  useEffect(() => {
    fetchEventDetails();
    checkMyRegistration();
    if (isAdmin) {
      loadEventAnalytics(); // ✅ ACTUALLY CALLED
       loadRegistrationsOverTime();   // line
    loadRegistrationsByYear();     
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading event details...</Typography>
      </Container>
    );
  }

  if (!event) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">Event not found</Alert>
      </Container>
    );
  }
  <img src={event.image_url} alt={event.title} width="100%" style={{ borderRadius: "8px" }} />

  // ✅ ADMIN ACCESS (analytics visible to all admins)
  const canEdit = user?.is_admin || user?.is_super_admin;
  const isFull =
    (event.registered_count || 0) >= event.capacity;

  return (
    
    <Container sx={{ mt: 4, mb: 4 }}>
      <Paper sx={{ p: 4 }}>
        <Typography variant="h5">{event.title}</Typography>

        {canEdit && (
          <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
            <Button
              color="error"
              variant="outlined"
              startIcon={<DeleteIcon />}
              onClick={handleDeleteEvent}
              fullWidth
            >
              Delete
            </Button>
            <Button
              variant="outlined"
              startIcon={<EditIcon />}
              onClick={() => setEditModalOpen(true)}
              fullWidth
            >
              Edit
            </Button>
          </Stack>
        )}

        {error && <Alert sx={{ mt: 2 }} severity="error">{error}</Alert>}
        {success && <Alert sx={{ mt: 2 }} severity="success">{success}</Alert>}

        <Typography sx={{ mt: 3 }}>{event.description}</Typography>

       <Grid container spacing={2} sx={{ mt: 3 }}>
  <Grid size={{ xs: 12, sm: 6 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <LocationOnIcon />
      <Typography>
        <strong>Venue:</strong> {event.venue}
      </Typography>
    </Box>
  </Grid>

  <Grid size={{ xs: 12, sm: 6 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <PeopleIcon />
      <Typography>
        <strong>Capacity:</strong>{" "}
        {event.registered_count}/{event.capacity}
      </Typography>
    </Box>
  </Grid>

  <Grid size={{ xs: 12, sm: 6 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <EventIcon />
      <Typography>
        <strong>Start:</strong>{" "}
        {new Date(event.start_time).toLocaleString()}
      </Typography>
    </Box>
  </Grid>

  <Grid size={{ xs: 12, sm: 6 }}>
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <EventIcon />
      <Typography>
        <strong>End:</strong>{" "}
        {new Date(event.end_time).toLocaleString()}
      </Typography>
    </Box>
  </Grid>
</Grid>


       

        <Stack spacing={2} sx={{ mt: 4 }}>
          {!isAdmin &&
            (!isRegistered ? (
              <Button
                variant="contained"
                onClick={handleRegister}
                disabled={isFull}
              >
                Register
              </Button>
            ) : (
              <Button variant="outlined" color="error" onClick={handleUnregister}>
                Unregister
              </Button>
            ))}

          {canEdit && (
            <>
              <Button
                variant="contained"
                color="success"
                onClick={handleExportRegistrations}
              >
                Export to Excel
              </Button>

              <Button variant="contained" onClick={loadRegistrations}>
                View Registrations
              </Button>
            </>
          )}
           {/* 📊 EVENT ANALYTICS */}
        {/* =======================
    📊 ANALYTICS SECTION
======================= */}
{canEdit && (
  <Box sx={{ mt: 6 }}>
    {/* Top Row: Line + Bar */}
    <Grid container spacing={4}>
      {/* Registrations Over Time - LEFT */}
      {timelineData.length > 0 && (
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="h6" gutterBottom>
            Registrations Over Time
          </Typography>

          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#1976d2"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </Grid>
      )}

      {/* Registrations by Year - RIGHT */}
      {yearData.length > 0 && (
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="h6" gutterBottom>
            Registrations by Year
          </Typography>

          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={yearData}
              margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
              barCategoryGap="20%"
              barGap={2}
            >
              <XAxis
                dataKey="year"
                type="category"
                tick={{ fontSize: 12 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="count"
                fill="#2e7d32"
                barSize={45}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </Grid>
      )}
    </Grid>

    {/* Bottom Row: Event Analytics (CENTERED) */}
    {eventAnalytics.length > 0 && (
      <Grid
        container
        justifyContent="center"
        sx={{ mt: 6 }}
      >
        <Grid size={{ xs: 12, sm: 6 }}>
          <Typography variant="h6" align="center" gutterBottom>
            Event Analytics
          </Typography>

          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={eventAnalytics}
                dataKey="value"
                nameKey="name"
                outerRadius={90}
                label
              >
                <Cell fill="#1976d2" />
                <Cell fill="#e0e0e0" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Grid>
      </Grid>
    )}
  </Box>
)}






          <Button variant="outlined" onClick={() => navigate("/events")}>
            Back to Events
          </Button>
        </Stack>
      </Paper>

      {/* REGISTRATIONS DIALOG */}
      <Dialog
        open={showRegistrations}
        onClose={() => setShowRegistrations(false)}
        fullWidth
      >
        <DialogTitle>Event Registrations</DialogTitle>
        <DialogContent>
          {registrations.length === 0 ? (
            <Typography>No registrations yet</Typography>
          ) : (
            <List>
              {registrations.map((r) => (
                <ListItem key={r.id}>
                  <ListItemText
                    primary={`${r.user.first_name} ${r.user.last_name}`}
                    secondary={`${r.user.email}`}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowRegistrations(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <CreateEventModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        eventToEdit={event}
        onEventUpdated={fetchEventDetails}
      />
    </Container>
  );
};

export default EventDetails;
