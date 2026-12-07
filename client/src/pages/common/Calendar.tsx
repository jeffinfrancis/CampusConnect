import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Search,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { getAllEvents } from "../../services/eventService";

interface CampusEvent {
  _id?: string;
  id?: string;
  title?: string;
  name?: string;
  description?: string;
  category?: string;
  venue?: string;
  location?: string;
  date?: string;
  eventDate?: string;
  startDate?: string;
  time?: string;
}

type TimelineFilter = "all" | "current" | "upcoming";
type EventStatus = "current" | "upcoming" | "past";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getEventDate(ev: CampusEvent): Date | null {
  const raw = ev.eventDate || ev.date || ev.startDate;
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function toDateKey(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function classifyEvent(ev: CampusEvent): EventStatus {
  const eventDate = getEventDate(ev);
  if (!eventDate) return "upcoming";

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59,
    999
  );

  if (eventDate >= startOfToday && eventDate <= endOfToday) {
    return "current";
  }
  if (eventDate > endOfToday) {
    return "upcoming";
  }
  return "past";
}

const STATUS_BADGE: Record<
  "current" | "upcoming",
  { label: string; bg: string; color: string; dot: string }
> = {
  current: {
    label: "Today",
    bg: "#ecfdf5",
    color: "#065f46",
    dot: "#10b981",
  },
  upcoming: {
    label: "Upcoming",
    bg: "#eef2ff",
    color: "#3730a3",
    dot: "#4f46e5",
  },
};

const Calendar = () => {
  const { user } = useAuth();
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [events, setEvents] = useState<CampusEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);

  const [activeFilter, setActiveFilter] = useState<TimelineFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getAllEvents();
        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.events)
          ? data.events
          : [];
        // Keep only current and upcoming events
        const activeOrFuture = list.filter((ev) => classifyEvent(ev) !== "past");
        setEvents(activeOrFuture);
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Unable to load calendar events.";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    events.forEach((ev) => {
      if (ev.category) set.add(ev.category);
    });
    return ["all", ...Array.from(set)];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return events.filter((ev) => {
      const status = classifyEvent(ev);
      if (status === "past") return false;
      if (activeFilter !== "all" && status !== activeFilter) {
        return false;
      }

      const title = (ev.title || ev.name || "").toLowerCase();
      const desc = (ev.description || "").toLowerCase();
      const place = (ev.venue || ev.location || "").toLowerCase();
      const matchesQuery =
        !query ||
        title.includes(query) ||
        desc.includes(query) ||
        place.includes(query);

      const matchesCat =
        selectedCategory === "all" ||
        (ev.category || "").toLowerCase() === selectedCategory.toLowerCase();

      return matchesQuery && matchesCat;
    });
  }, [events, activeFilter, searchQuery, selectedCategory]);

  const counts = useMemo(() => {
    let current = 0;
    let upcoming = 0;

    events.forEach((ev) => {
      const s = classifyEvent(ev);
      if (s === "current") current += 1;
      else if (s === "upcoming") upcoming += 1;
    });

    return {
      all: current + upcoming,
      current,
      upcoming,
    };
  }, [events]);

  const eventsByDateKey = useMemo(() => {
    const map = new Map<string, CampusEvent[]>();
    filteredEvents.forEach((ev) => {
      const d = getEventDate(ev);
      if (!d) return;
      const key = toDateKey(d);
      const bucket = map.get(key) ?? [];
      bucket.push(ev);
      map.set(key, bucket);
    });
    return map;
  }, [filteredEvents]);

  const monthCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const startWeekday = firstDayOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: {
      date: Date;
      key: string;
      dayNumber: number;
      inCurrentMonth: boolean;
    }[] = [];

    for (let i = startWeekday - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const d = new Date(viewYear, viewMonth - 1, dayNum);
      cells.push({
        date: d,
        key: toDateKey(d),
        dayNumber: dayNum,
        inCurrentMonth: false,
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const d = new Date(viewYear, viewMonth, dayNum);
      cells.push({
        date: d,
        key: toDateKey(d),
        dayNumber: dayNum,
        inCurrentMonth: true,
      });
    }

    const totalCells = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < totalCells) {
      const d = new Date(viewYear, viewMonth + 1, nextDay++);
      cells.push({
        date: d,
        key: toDateKey(d),
        dayNumber: d.getDate(),
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const goToPrevMonth = () => {
    setViewMonth((prev) => {
      if (prev === 0) {
        setViewYear((y) => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const goToNextMonth = () => {
    setViewMonth((prev) => {
      if (prev === 11) {
        setViewYear((y) => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };

  const goToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDateKey(toDateKey(now));
  };

  const selectedDayEvents = eventsByDateKey.get(selectedDateKey) ?? [];

  const selectedDateHeading = useMemo(() => {
    const [y, m, d] = selectedDateKey.split("-").map(Number);
    if (!y || !m || !d) return selectedDateKey;
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }, [selectedDateKey]);

  const renderEventItem = (ev: CampusEvent) => {
    const id = ev._id || ev.id || "";
    const title = ev.title || ev.name || "Untitled Event";
    const status = classifyEvent(ev);
    const badge =
      status === "current" ? STATUS_BADGE.current : STATUS_BADGE.upcoming;
    const place = ev.venue || ev.location;

    return (
      <article
        key={id || title}
        style={{
          padding: "0.95rem",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
          marginBottom: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.5rem",
            marginBottom: "0.4rem",
          }}
        >
          <span
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              padding: "0.18rem 0.55rem",
              borderRadius: "999px",
              backgroundColor: badge.bg,
              color: badge.color,
            }}
          >
            {badge.label}
          </span>
          {ev.category && (
            <span style={{ fontSize: "0.8rem", opacity: 0.75 }}>
              {ev.category}
            </span>
          )}
        </div>

        <h3 style={{ margin: "0 0 0.3rem", fontSize: "1.05rem" }}>{title}</h3>

        {ev.description && (
          <p style={{ margin: "0 0 0.6rem", fontSize: "0.88rem", opacity: 0.85 }}>
            {ev.description.length > 130
              ? `${ev.description.slice(0, 130)}...`
              : ev.description}
          </p>
        )}

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            fontSize: "0.83rem",
            marginBottom: id ? "0.6rem" : 0,
          }}
        >
          {ev.time && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
              <Clock size={13} /> {ev.time}
            </span>
          )}
          {place && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
              <MapPin size={13} /> {place}
            </span>
          )}
        </div>

        {id && (
          <Link
            to={`/events/${id}`}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.3rem",
              fontSize: "0.88rem",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            View Event <ArrowRight size={14} />
          </Link>
        )}
      </article>
    );
  };

  return (
    <div style={{ padding: "1.5rem" }}>
      {/* Page Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem",
          marginBottom: "1.25rem",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "1.6rem" }}>Event Calendar</h1>
          <p style={{ margin: "0.25rem 0 0", opacity: 0.8 }}>
            Monthly overview of current and upcoming campus events
            {user?.role ? ` (${user.role})` : ""}.
          </p>
        </div>

        {user?.role === "organizer" && (
          <Link
            to="/organizer/events/create"
            style={{
              padding: "0.55rem 1rem",
              borderRadius: "8px",
              textDecoration: "none",
              fontWeight: 600,
              border: "1px solid #cbd5e1",
            }}
          >
            + Create Event
          </Link>
        )}
      </div>

      {/* Status Filter Tabs + Search + Category */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "1.25rem",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {(
            [
              ["all", "All"],
              ["current", "Current"],
              ["upcoming", "Upcoming"],
            ] as [TimelineFilter, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveFilter(key)}
              style={{
                padding: "0.45rem 0.9rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                fontWeight: activeFilter === key ? 700 : 500,
                cursor: "pointer",
              }}
            >
              {label} ({counts[key]})
            </button>
          ))}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
            <Search
              size={15}
              style={{ position: "absolute", left: "0.65rem", opacity: 0.6 }}
            />
            <input
              type="text"
              placeholder="Search events..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                padding: "0.45rem 0.75rem 0.45rem 2rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
            />
          </div>

          {categories.length > 1 && (
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{
                padding: "0.45rem 0.75rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? "All Categories" : cat}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {loading && <p>Loading monthly calendar...</p>}
      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}

      {!loading && !error && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 2.2fr) minmax(280px, 1fr)",
            gap: "1.25rem",
            alignItems: "start",
          }}
        >
          {/* Monthly Grid Panel */}
          <section
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "1rem",
            }}
          >
            {/* Month Navigation Bar */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1rem",
                flexWrap: "wrap",
                gap: "0.5rem",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.25rem" }}>{monthLabel}</h2>

              <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                <button
                  type="button"
                  onClick={goToToday}
                  style={{
                    padding: "0.35rem 0.7rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    cursor: "pointer",
                    fontWeight: 600,
                    fontSize: "0.85rem",
                  }}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={goToPrevMonth}
                  aria-label="Previous month"
                  style={{
                    padding: "0.35rem 0.55rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={goToNextMonth}
                  aria-label="Next month"
                  style={{
                    padding: "0.35rem 0.55rem",
                    borderRadius: "6px",
                    border: "1px solid #cbd5e1",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            {/* Weekday Headers */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                gap: "0.35rem",
                marginBottom: "0.35rem",
                textAlign: "center",
                fontWeight: 700,
                fontSize: "0.82rem",
                opacity: 0.75,
              }}
            >
              {WEEKDAYS.map((day) => (
                <div key={day} style={{ padding: "0.35rem 0" }}>
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Day Cells */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(7, minmax(0, 1fr))",
                gap: "0.35rem",
              }}
            >
              {monthCells.map((cell) => {
                const dayEvents = eventsByDateKey.get(cell.key) ?? [];
                const isToday = cell.key === todayKey;
                const isSelected = cell.key === selectedDateKey;

                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => {
                      setSelectedDateKey(cell.key);
                      setViewYear(cell.date.getFullYear());
                      setViewMonth(cell.date.getMonth());
                    }}
                    style={{
                      minHeight: "84px",
                      padding: "0.4rem",
                      borderRadius: "8px",
                      border: isSelected
                        ? "2px solid #4f46e5"
                        : isToday
                        ? "1px solid #10b981"
                        : "1px solid #e2e8f0",
                      backgroundColor: isSelected
                        ? "#eef2ff"
                        : isToday
                        ? "#ecfdf5"
                        : "transparent",
                      opacity: cell.inCurrentMonth ? 1 : 0.45,
                      textAlign: "left",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      cursor: "pointer",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        width: "100%",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: isToday || isSelected ? 700 : 500,
                          fontSize: "0.88rem",
                        }}
                      >
                        {cell.dayNumber}
                      </span>
                      {dayEvents.length > 0 && (
                        <span
                          style={{
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            padding: "0.05rem 0.35rem",
                            borderRadius: "999px",
                            backgroundColor: "#4f46e5",
                            color: "#ffffff",
                          }}
                        >
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.18rem",
                        width: "100%",
                        marginTop: "0.25rem",
                      }}
                    >
                      {dayEvents.slice(0, 2).map((ev, idx) => {
                        const status = classifyEvent(ev);
                        const dotColor =
                          status === "current"
                            ? STATUS_BADGE.current.dot
                            : STATUS_BADGE.upcoming.dot;
                        return (
                          <span
                            key={ev._id || ev.id || `${cell.key}-${idx}`}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                              fontSize: "0.72rem",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                            }}
                          >
                            <span
                              style={{
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                backgroundColor: dotColor,
                                flexShrink: 0,
                              }}
                            />
                            <span
                              style={{
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                              }}
                            >
                              {ev.title || ev.name || "Event"}
                            </span>
                          </span>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <span style={{ fontSize: "0.68rem", opacity: 0.7 }}>
                          +{dayEvents.length - 2} more
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Day Agenda Panel */}
          <aside
            style={{
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
              padding: "1rem",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                marginBottom: "0.75rem",
              }}
            >
              <CalendarIcon size={18} />
              <h2 style={{ margin: 0, fontSize: "1.1rem" }}>
                {selectedDateHeading}
              </h2>
            </div>

            {selectedDayEvents.length === 0 ? (
              <p style={{ opacity: 0.75, margin: 0, fontSize: "0.92rem" }}>
                No current or upcoming events on this day matching your filters.
              </p>
            ) : (
              selectedDayEvents.map((ev) => renderEventItem(ev))
            )}
          </aside>
        </div>
      )}
    </div>
  );
};

export default Calendar;