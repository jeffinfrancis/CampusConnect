import { useState, type FormEvent } from "react";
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
import type { UserRole } from "../../types";

// Same styles as the Login page. Adjust the HomePage.css path to match your project.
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

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const initialState = reduceMotion ? "show" : "hidden";

  // Register card: rises in, then its children follow in order
  const card: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.5,
        ease: "easeOut",
        when: "beforeChildren",
        staggerChildren: reduceMotion ? 0 : 0.07,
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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const registeredUser = await register(name, email, password, role);

      if (registeredUser.role === "student") {
        navigate("/student/dashboard");
      } else if (registeredUser.role === "organizer") {
        navigate("/organizer/dashboard");
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed.");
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
          <Link to="/login" className="nav-primary-button">
            Login
          </Link>
        </div>
      </motion.nav>

      {/* Same hero as the homepage, with the register card on the right */}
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

          {/* Right column: register */}
          <motion.div
            className="auth-card login-hero-card"
            variants={card}
            initial="hidden"
            animate="show"
          >
            <motion.h2 variants={item}>Create Account</motion.h2>
            <motion.p className="auth-subtitle" variants={item}>
              Join CampusEvents and discover campus activities.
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
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                />
              </motion.div>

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
                <label htmlFor="role">Account Type</label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                >
                  <option value="student">Student</option>
                  <option value="organizer">Organizer</option>
                </select>
              </motion.div>

              <motion.div className="form-group" variants={item}>
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </motion.div>

              <motion.div className="form-group" variants={item}>
                <label htmlFor="confirmPassword">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                />
              </motion.div>

              <motion.button
                type="submit"
                disabled={loading}
                variants={item}
                whileTap={reduceMotion || loading ? undefined : { scale: 0.97 }}
              >
                {loading ? "Creating account..." : "Create Account"}
              </motion.button>
            </form>

            <motion.p className="auth-footer" variants={item}>
              Already have an account? <Link to="/login">Sign In</Link>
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

export default Register;