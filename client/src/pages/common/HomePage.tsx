import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  ArrowRight,
  Sparkles,
  GraduationCap,
} from "lucide-react";

import { getAllEvents } from "../../services/eventService";
import { useAuth } from "../../context/AuthContext";
import type { Event } from "../../types";

import "./HomePage.css";

// Hero: children fade up one after another when the page loads
const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

// Event cards: staggered reveal when the grid scrolls into view
const gridContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const cardItem: Variants = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

const HomePage = () => {
  const { user, isAuthenticated } = useAuth();
  const reduceMotion = useReducedMotion();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  const dashboardPath = user
    ? `/${user.role}/dashboard`
    : "/login";

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await getAllEvents();
        setEvents(response.events.slice(0, 6));
      } catch (error) {
        console.error("Unable to load events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-CA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  // When the user prefers reduced motion, show everything immediately
  const initialState = reduceMotion ? "show" : "hidden";

  return (
    <div className="homepage">
      {/* Navigation */}
      <motion.nav
        className="home-navbar"
        initial={reduceMotion ? false : { opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Link to="/" className="home-logo">
          <img src="/logo.png" alt="CampusConnect Logo" width={75} height={75} />
          <span>CampusConnect</span>
        </Link>

        <div className="home-nav-links">
          <a href="#home">Home</a>
          <a href="#events">Explore Events</a>

          {isAuthenticated ? (
            <Link to={dashboardPath} className="nav-primary-button">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className="nav-login">
                Login
              </Link>
              <Link to="/register" className="nav-primary-button">
                Get Started
              </Link>
            </>
          )}
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="home-hero" id="home">
        <motion.div
          className="hero-content"
          variants={heroContainer}
          initial={initialState}
          animate="show"
        >
          <motion.span className="hero-label" variants={heroItem}>
            <Sparkles size={16} />
            YOUR CAMPUS, YOUR EXPERIENCES
          </motion.span>

          <motion.h1 variants={heroItem}>
            Discover Events.
            <br />
            <span>Create Memories.</span>
          </motion.h1>

          <motion.p variants={heroItem}>
            Explore exciting campus events, connect with fellow students,
            and never miss an opportunity to learn, participate, and have fun.
          </motion.p>

          <motion.div className="hero-actions" variants={heroItem}>
            <motion.a
              href="#events"
              className="hero-primary-button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
            >
              Explore Events <ArrowRight size={18} />
            </motion.a>

            {!isAuthenticated && (
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link to="/register" className="hero-secondary-button">
                  Join CampusEvents
                </Link>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      </section>

      {/* Events Section */}
      <section className="home-events-section" id="events">
        <motion.div
          className="home-section-heading"
          variants={fadeUp}
          initial={initialState}
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
        >
          <div>
            <span className="section-label">WHAT'S HAPPENING</span>
            <h2>Upcoming Campus Events</h2>
            <p>
              Find events that inspire you, bring people together,
              and make campus life exciting.
            </p>
          </div>

          <span className="events-count">
            {events.length} Featured Events
          </span>
        </motion.div>

        {loading ? (
          <p className="home-loading">Loading upcoming events...</p>
        ) : events.length === 0 ? (
          <div className="home-empty-events">
            <CalendarDays size={42} />
            <h3>No upcoming events yet</h3>
            <p>Check back soon for exciting campus activities!</p>
          </div>
        ) : (
          <motion.div
            className="home-events-grid"
            variants={gridContainer}
            initial={initialState}
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
          >
            {events.map((event) => (
              <motion.article
                className="home-event-card"
                key={event._id}
                variants={cardItem}
                whileHover={reduceMotion ? undefined : { y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <div className="event-card-category">
                  {event.category}
                </div>

                <h3>{event.title}</h3>

                <p className="event-description">
                  {event.description}
                </p>

                <div className="home-event-details">
                  <span>
                    <CalendarDays size={15} />
                    {formatDate(event.eventDate)}
                  </span>

                  <span>
                    <MapPin size={15} />
                    {event.venue}
                  </span>
                </div>

                <div className="event-card-footer">
                  <span>{event.capacity} seats available (capacity)</span>

                  <Link to={isAuthenticated ? dashboardPath : "/login"}>
                    View Events <ArrowRight size={15} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </section>

      {/* Call to Action */}
      {!isAuthenticated && (
        <motion.section
          className="home-cta"
          variants={fadeUp}
          initial={initialState}
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
        >
          <h2>Make Your Campus Experience Count!</h2>
          <p>
            Join CampusEvents and discover what's happening around you.
          </p>
          <Link to="/register" className="cta-button">
            Create Your Account <ArrowRight size={18} />
          </Link>
        </motion.section>
      )}

      {/* Footer */}
      <footer className="home-footer">
        <p>
          © {new Date().getFullYear()} CampusEvents. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default HomePage;