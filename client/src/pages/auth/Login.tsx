import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

// Reuse the homepage styles (navbar, hero, buttons) so both pages match.
// Adjust the path to wherever HomePage.css lives.
import "../common/HomePage.css";
import "./Login.css";

const heroContainer: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};

const heroItem: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } },
};

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const initialState = reduceMotion ? "show" : "hidden";

  // Login card: rises in, then its children follow in order
  const card: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.5,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: reduceMotion ? 0 : 0.08,
      },
    },
  };

  const item: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 12 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: reduceMotion ? 0 : 0.4, ease: "easeOut" },
    },
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const loggedInUser = await login(email, password);

      if (loggedInUser.role === "student") {
        navigate("/student/dashboard");
      } else if (loggedInUser.role === "organizer") {
        navigate("/organizer/dashboard");
      } else if (loggedInUser.role === "admin") {
        navigate("/admin/dashboard");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Invalid email or password.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="homepage">
      {/* Same navbar as the homepage */}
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
          <Link to="/">Home</Link>
          <Link to="/#events">Explore Events</Link>
          <Link to="/register" className="nav-primary-button">
            Get Started
          </Link>
        </div>
      </motion.nav>

      {/* Same hero as the homepage, with the login card on the right */}
      <section className="home-hero">
        <div className="login-hero-layout">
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
              <Link to="/#events" className="hero-primary-button">
                Explore Events <ArrowRight size={18} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right column: login */}
          <motion.div
            className="auth-card login-hero-card"
            variants={card}
            initial="hidden"
            animate="show"
          >
            <motion.h2 variants={item}>Welcome Back</motion.h2>
            <motion.p className="auth-subtitle" variants={item}>
              Sign in to your CampusConnect account.
            </motion.p>

            <AnimatePresence>
              {error && (
                <motion.div
                  className="error-message"
                  role="alert"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: reduceMotion ? 0 : 0.25 }}
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleSubmit}>
              <motion.div className="form-group" variants={item}>
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                />
              </motion.div>

              <motion.div className="form-group" variants={item}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                variants={item}
                whileTap={reduceMotion || loading ? undefined : { scale: 0.97 }}
              >
                {loading ? "Signing in..." : "Sign In"}
              </motion.button>
            </form>

            <motion.p className="auth-footer" variants={item}>
              Don't have an account? <Link to="/register">Register</Link>
            </motion.p>
          </motion.div>
        </div>
      </section>

      <footer className="home-footer">
        <p>© {new Date().getFullYear()} CampusEvents. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Login;