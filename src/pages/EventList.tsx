import React, { useState, useEffect } from "react";
import {
  Container,
  Grid,
  Card,
  CardContent,
  CardActions,
  Typography,
  Button,
  Box,
  Fab,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormControlLabel,
  Checkbox,
  TextField,
  InputAdornment,
  Paper,
  Stack,
  Collapse,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EventIcon from "@mui/icons-material/Event";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import PeopleIcon from "@mui/icons-material/People";
import SearchIcon from "@mui/icons-material/Search";
import { useNavigate } from "react-router-dom";
import { Event } from "../types";
import { eventService } from "../services/eventService";
import { useAuth } from "../context/AuthContext";
import CreateEventModal from "../components/CreateEventModal";

const EventList: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [myClubOnly, setMyClubOnly] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openModal, setOpenModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [clubFilter, setClubFilter] = useState("all");
  const [showFilters, setShowFilters] = useState(false);


  const filteredEvents = events.filter((event) => {
  // My club filter
  if (myClubOnly && event.created_by !== user?.id) return false;

  // Category filter
  if (categoryFilter !== "all" && event.category !== categoryFilter)
    return false;

  // Club filter
  if (clubFilter !== "all" && event.club !== clubFilter)
    return false;

  // 🔍 Search filter
  if (searchTerm.trim()) {
  const q = searchTerm.toLowerCase();
  return (
    event.title.toLowerCase().includes(q) ||
    event.description?.toLowerCase().includes(q)
  );
}

  return true;
});


  
  const categories = Array.from(
  new Set(events.map(e => e.category).filter(Boolean))
);


const clubs = Array.from(
  new Set(
    events
      .map(e => e.club)
      .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
      .map(c => c.trim().toLowerCase())
  )
).map(c =>
  c.replace(/\b\w/g, char => char.toUpperCase())
);



const canUseMyClubFilter =
  user?.is_super_admin || user?.is_admin;


  const fetchEvents = async () => {
    try {
      setLoading(true);
      const data = await eventService.getAllEvents();
      setEvents(data);
      setError("");
    } catch (err: any) {
      setError("Failed to load events");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleEventClick = (eventId: number) => {
    navigate(`/events/${eventId}`);
  };

  const handleCreateEvent = () => {
    setOpenModal(true);
  };

  const handleModalClose = () => {
    setOpenModal(false);
  };

  const handleEventCreated = () => {
    fetchEvents();
    setOpenModal(false);
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <Container sx={{ mt: 4 }}>
        <Typography>Loading events...</Typography>
      </Container>
    );
  }

  return (
    <Container sx={{ mt: 4, mb: 4 }}>
      

{/* HEADER ROW */}
{/* HEADER ROW */}
<Box
  sx={{
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    mb: 2,
  }}
>
  <Typography variant="h5">Events</Typography>

  <Button
    size="small"
    variant="outlined"
    onClick={() => setShowFilters((prev) => !prev)}
  >
    Filters
  </Button>
</Box>

{/* FILTER PANEL (SEPARATE ROW) */}
<Collapse in={showFilters}>
  <Paper
    sx={{
      p: 2,
      mb: 3,
      display: "flex",
      gap: 2,
      flexWrap: "wrap",
      alignItems: "center",
    }}
  >
    {canUseMyClubFilter && (
      <FormControlLabel
        control={
          <Checkbox
            checked={myClubOnly}
            onChange={(e) => setMyClubOnly(e.target.checked)}
          />
        }
        label="My Club Events"
      />
    )}

    <FormControl size="small" sx={{ minWidth: 180 }}>
      <InputLabel>Category</InputLabel>
      <Select
        value={categoryFilter}
        label="Category"
        onChange={(e) => setCategoryFilter(e.target.value)}
      >
        <MenuItem value="all">All</MenuItem>
        {categories.map((cat) => (
          <MenuItem key={cat} value={cat}>
            {cat}
          </MenuItem>
        ))}
      </Select>
    </FormControl>

    <FormControl size="small" sx={{ minWidth: 180 }}>
      <InputLabel>Club</InputLabel>
      <Select
        value={clubFilter}
        label="Club"
        onChange={(e) => setClubFilter(e.target.value)}
      >
        <MenuItem value="all">All</MenuItem>
        {clubs.map((club) => (
          <MenuItem key={club} value={club}>
            {club}
          </MenuItem>
        ))}
      </Select>
    </FormControl>

    <TextField
      size="small"
      label="Search events"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      sx={{ minWidth: 220 }}
    />
  </Paper>
</Collapse>


     

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {events.length === 0 ? (
        <Box sx={{ textAlign: "center", mt: 4 }}>
          <Typography variant="h6" color="text.secondary">
            No events available
          </Typography>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredEvents.map((event) => (
            <Grid size={{ xs: 12, sm: 6, md: 4 }} key={event.id}>
             
              <Card
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  "&:hover": {
                    boxShadow: 6,
                  },
                }}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography gutterBottom variant="h5" component="h2">
                    {event.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    {event.description}
                  </Typography>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <LocationOnIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="body2">{event.venue}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 1 }}>
                    <EventIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {formatDateTime(event.start_time)}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                    <PeopleIcon fontSize="small" sx={{ mr: 1 }} />
                    <Typography variant="body2">
                      {event.registered_count || 0} / {event.capacity}
                    </Typography>
                  </Box>
                  {event.registered_count !== undefined &&
                    event.registered_count >= event.capacity && (
                      <Chip label="Full" color="error" size="small" />
                    )}
                </CardContent>
                <CardActions>
                  <Button
                    size="small"
                    onClick={() => handleEventClick(event.id)}
                  >
                    View Details
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {isAdmin && (
        <Fab
          color="primary"
          aria-label="add"
          sx={{ position: "fixed", bottom: 16, right: 16 }}
          onClick={handleCreateEvent}
        >
          <AddIcon />
        </Fab>
      )}

      <CreateEventModal
        open={openModal}
        onClose={handleModalClose}
        onEventCreated={handleEventCreated}
      />
    </Container>
  );
};

export default EventList;
