import { useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";

import { useAuth } from "../../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="auth-page">
      <motion.div
        className="auth-card"
        variants={card}
        initial="hidden"
        animate="show"
      >
        <motion.h1 variants={item}>Welcome Back</motion.h1>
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
        <br />
         <Link to="/">
    <span aria-hidden="true">←</span> Back to Home
  </Link>
      </motion.div>
      
    </div>
  );
};

export default Login;