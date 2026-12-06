import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";

import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types";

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

  // One page-load sequence: card rises in, then its children follow in order.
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
    <div className="auth-page">
      <motion.div
        className="auth-card"
        variants={card}
        initial="hidden"
        animate="show"
      >
        <motion.h1 variants={item}>Create Account</motion.h1>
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
        <br />
        <Link to="/">
    <span aria-hidden="true">←</span> Back to Home
  </Link>
      </motion.div>
    </div>
  );
};

export default Register;