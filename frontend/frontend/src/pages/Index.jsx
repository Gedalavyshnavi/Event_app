import React, { useState, useEffect } from "react";
import EventCard from "../components/EventCard";
import SearchFilters from "../components/SearchFilters";

const Index = () => {
  const [filters, setFilters] = useState({ category: "", date: "", search: "" });
  const [showAll, setShowAll] = useState(false);
  const [events, setEvents] = useState([]);

  // ✅ Updated to use proxy-friendly endpoint
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        let url = "/api/events"; // 🟢 Using proxy for backend

        const params = [];
        if (filters.category) params.push(`category=${encodeURIComponent(filters.category)}`);
        if (filters.date) params.push(`date=${encodeURIComponent(filters.date)}`);
        if (params.length > 0) {
          url += "?" + params.join("&");
        }

        console.log("🔍 Fetching from:", url);
        const res = await fetch(url);
        const data = await res.json();
        setEvents(data);
      } catch (err) {
        console.error("❌ Error fetching events:", err);
      }
    };

    fetchEvents();
  }, [filters]);

  // Optional frontend search filter
  const filteredEvents = events.filter((event) =>
    filters.search
      ? event.title.toLowerCase().includes(filters.search.toLowerCase())
      : true
  );

  return (
    <div style={{ padding: "20px" }}>
      <h1 style={{ textAlign: "center", marginBottom: "20px" }}>🎉 Explore Events</h1>

      {/* 🔍 Filters */}
      <SearchFilters filters={filters} setFilters={setFilters} />

      {/* 🔘 Toggle Display */}
      <div style={{ textAlign: "center", margin: "20px 0" }}>
        <button
          onClick={() => setShowAll(!showAll)}
          style={{
            padding: "10px 20px",
            border: "1px solid #aaa",
            borderRadius: "5px",
            background: "#f2f2f2",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          {showAll ? "Hide All Events" : "Show All Events"}
        </button>
      </div>

      {/* 📦 Events List */}
      {showAll && (
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "20px" }}>
          {filteredEvents.length > 0 ? (
            filteredEvents.map((event) => (
              <EventCard key={event._id} event={event} />
            ))
          ) : (
            <p>No events found.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default Index;
