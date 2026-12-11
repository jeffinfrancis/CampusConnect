import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User as UserIcon,
  Mail,
  Shield,
  Lock,
  Save,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Profile details form state
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  if (!user) {
    return null;
  }

  const initials = user.name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const roleDescription: Record<string, string> = {
    student: "Browse campus events, view schedules, and manage event registrations.",
    organizer: "Create and manage campus events and track participant registrations.",
    admin: "Review pending events, manage platform listings, and oversee campus activity.",
  };

  const handleProfileUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMessage(null);

    if (!name.trim()) {
      setProfileMessage({ type: "error", text: "Name cannot be empty." });
      return;
    }

    try {
      setProfileLoading(true);
      const response = await api.put("/auth/profile", {
        name: name.trim(),
        email: email.trim(),
      });

      const updatedUser = response.data.user ?? {
        ...user,
        name: name.trim(),
        email: email.trim(),
      };

      localStorage.setItem("user", JSON.stringify(updatedUser));
      setProfileMessage({
        type: "success",
        text: "Profile updated successfully. Refreshing session...",
      });

      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setProfileMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update profile.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 6) {
      setPasswordMessage({
        type: "error",
        text: "New password must be at least 6 characters long.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New passwords do not match.",
      });
      return;
    }

    try {
      setPasswordLoading(true);
      await api.put("/auth/password", {
        currentPassword,
        newPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage({
        type: "success",
        text: "Password changed successfully.",
      });
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      setPasswordMessage({
        type: "error",
        text: err.response?.data?.message || "Failed to update password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div style={{ maxWidth: "820px", margin: "0 auto", padding: "1.5rem" }}>
      {/* Top Navigation */}
      <div style={{ marginBottom: "1.5rem" }}>
        <Link
          to={`/${user.role}/dashboard`}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            textDecoration: "none",
            fontWeight: 500,
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
      </div>

      {/* Profile Header Card */}
      <section
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem",
          padding: "1.5rem",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              borderRadius: "50%",
              backgroundColor: "#46e551",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.35rem",
              fontWeight: 700,
            }}
          >
            {initials || <UserIcon size={28} />}
          </div>

          <div>
            <h1 style={{ margin: 0, fontSize: "1.5rem" }}>{user.name}</h1>
            <p
              style={{
                margin: "0.25rem 0",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                opacity: 0.8,
              }}
            >
              <Mail size={14} /> {user.email}
            </p>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                padding: "0.2rem 0.65rem",
                borderRadius: "999px",
                fontSize: "0.8rem",
                fontWeight: 600,
                textTransform: "capitalize",
                backgroundColor: "#eef2ff",
                color: "#86d3ab",
              }}
            >
              <Shield size={13} /> {user.role}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.6rem 1rem",
            borderRadius: "8px",
            border: "1px solid #fecaca",
            backgroundColor: "#fef2f2",
            color: "#b91c1c",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <LogOut size={16} /> Sign Out
        </button>
      </section>

      {/* Role Permissions Info */}
      <section
        style={{
          padding: "1rem 1.25rem",
          borderRadius: "10px",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <strong style={{ textTransform: "capitalize" }}>
          {user.role} Account Access:
        </strong>{" "}
        <span style={{ opacity: 0.85 }}>
          {roleDescription[user.role] || "Standard CampusConnect account."}
        </span>
      </section>

      {/* Update Profile Form */}
      <section
        style={{
          padding: "1.5rem",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
          marginBottom: "1.5rem",
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Account Details</h2>

        {profileMessage && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              marginBottom: "1rem",
              backgroundColor:
                profileMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
              color:
                profileMessage.type === "success" ? "#065f46" : "#991b1b",
            }}
          >
            {profileMessage.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{profileMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleProfileUpdate} style={{ display: "grid", gap: "1rem" }}>
          <div>
            <label
              htmlFor="profile-name"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}
            >
              Username / Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
              required
            />
          </div>

          <div>
            <label
              htmlFor="profile-email"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}
            >
              Email Address
            </label>
            <input
              id="profile-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
              required
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={profileLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.65rem 1.2rem",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#165d1bff",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Save size={16} />
              {profileLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </section>

      {/* Change Password Form */}
      <section
        style={{
          padding: "1.5rem",
          borderRadius: "12px",
          border: "1px solid #e2e8f0",
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>Change Password</h2>

        {passwordMessage && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              padding: "0.75rem 1rem",
              borderRadius: "8px",
              marginBottom: "1rem",
              backgroundColor:
                passwordMessage.type === "success" ? "#ecfdf5" : "#fef2f2",
              color:
                passwordMessage.type === "success" ? "#065f46" : "#991b1b",
            }}
          >
            {passwordMessage.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{passwordMessage.text}</span>
          </div>
        )}

        <form onSubmit={handlePasswordUpdate} style={{ display: "grid", gap: "1rem" }}>
          <div>
            <label
              htmlFor="current-password"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}
            >
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
              required
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}
            >
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
              required
            />
          </div>

          <div>
            <label
              htmlFor="confirm-password"
              style={{ display: "block", fontWeight: 600, marginBottom: "0.35rem" }}
            >
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem 0.8rem",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
              }}
              required
            />
          </div>

          <div>
            <button
              type="submit"
              disabled={passwordLoading}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.65rem 1.2rem",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#46e551",
                color: "#ffffff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Lock size={16} />
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Profile;