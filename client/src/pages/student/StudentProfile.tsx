
import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import axios from "axios";
import "./StudentProfile.css";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Types
type AcademicYear =
  | ""
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "Graduate"
  | "Other";

interface Profile {
  name: string;
  studentId: string;
  department: string;
  program: string;
  academicYear: AcademicYear;
  phone: string;
  bio: string;
  profilePicture: string;
  email: string;
  role: string;
}

type EditableProfile = Pick<
  Profile,
  | "name"
  | "studentId"
  | "department"
  | "program"
  | "academicYear"
  | "phone"
  | "bio"
  | "profilePicture"
>;

interface UserResponse extends Partial<Profile> {
  _id?: string;
  id?: string;
}

interface ApiResponse {
  message?: string;
  user?: UserResponse;
}

interface InputFieldProps {
  label: string;
  name: keyof EditableProfile;
  value: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
}

const academicYears: {
  value: AcademicYear;
  label: string;
}[] = [
  { value: "", label: "Select academic year" },
  { value: "1", label: "Year 1" },
  { value: "2", label: "Year 2" },
  { value: "3", label: "Year 3" },
  { value: "4", label: "Year 4" },
  { value: "5", label: "Year 5" },
  { value: "Graduate", label: "Graduate" },
  { value: "Other", label: "Other" },
];

const initialProfile: Profile = {
  name: "",
  studentId: "",
  department: "",
  program: "",
  academicYear: "",
  phone: "",
  bio: "",
  profilePicture: "",
  email: "",
  role: "",
};

const requiredProfileFields: (keyof Profile)[] = [
  "name",
  "studentId",
  "department",
  "program",
  "academicYear",
  "phone",
];

const getToken = (): string =>
  localStorage.getItem("token") ||
  localStorage.getItem("authToken") ||
  "";

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${getToken()}`,
  },
});

const getErrorMessage = (
  error: unknown,
  fallback: string
): string => {
  if (axios.isAxiosError<ApiResponse>(error)) {
    return error.response?.data?.message || fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
};

const calculateCompletion = (profile: Profile): number => {
  const completedFields = requiredProfileFields.filter(
    (field) => String(profile[field] ?? "").trim() !== ""
  ).length;

  return Math.round(
    (completedFields / requiredProfileFields.length) * 100
  );
};

// Reusable input component
const InputField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  type = "text",
}: InputFieldProps) => (
  <div className="profile-form-group">
    <label htmlFor={name} className="profile-label">
      {label}
      {required && <span className="profile-required">*</span>}
    </label>

    <input
      id={name}
      name={name}
      type={type}
      value={value ?? ""}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      className="profile-input"
    />
  </div>
);

export default function StudentProfile() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");

  const completion = useMemo(
    () => calculateCompletion(profile),
    [profile]
  );

  // Fetch student profile
  useEffect(() => {
    const fetchProfile = async (): Promise<void> => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get<ApiResponse>(
          `${API_URL}/auth/me`,
          getAuthConfig()
        );

        const user = response.data?.user;

        if (!user) {
          throw new Error("Unable to load user profile.");
        }

        setProfile({
          ...initialProfile,
          name: user.name || "",
          studentId: user.studentId || "",
          department: user.department || "",
          program: user.program || "",
          academicYear: user.academicYear || "",
          phone: user.phone || "",
          bio: user.bio || "",
          profilePicture: user.profilePicture || "",
          email: user.email || "",
          role: user.role || "",
        });
      } catch (err: unknown) {
        setError(
          getErrorMessage(err, "Failed to load profile.")
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Handle input changes
  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ): void => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setSuccess("");
  };

  // Save profile
  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!getToken()) {
      setError("Your session token is missing. Please log in again.");
      return;
    }

    setSaving(true);

    try {
      const payload: EditableProfile = {
        name: profile.name.trim(),
        studentId: profile.studentId.trim(),
        department: profile.department.trim(),
        program: profile.program.trim(),
        academicYear: profile.academicYear,
        phone: profile.phone.trim(),
        bio: profile.bio.trim(),
        profilePicture: profile.profilePicture.trim(),
      };

      const response = await axios.put<ApiResponse>(
        `${API_URL}/profile/me`,
        payload,
        getAuthConfig()
      );

      const updatedUser = response.data?.user;

      if (updatedUser) {
        setProfile((previous) => ({
          ...previous,
          ...updatedUser,
        }));
      } else {
        setProfile((previous) => ({
          ...previous,
          ...payload,
        }));
      }

      setSuccess("Your profile has been updated successfully.");
    } catch (err: unknown) {
      setError(
        getErrorMessage(
          err,
          "Failed to update profile. Please try again."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="profile-loading">
        <div className="profile-spinner" />
        <p>Loading your profile...</p>
      </div>
    );
  }

  const initials = profile.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div className="student-profile-page">
      <div className="student-profile-container">

        {/* Page Header */}
        {/* <header className="profile-page-header">
          <span className="profile-eyebrow">
            Student Dashboard
          </span>

          <h1>My Profile</h1>

          <p>
            Manage your personal and academic information.
          </p>
        </header> */}

        {/* Profile Header Card */}
        <section className="profile-card profile-header-card">
          <div className="profile-cover" />

          <div className="profile-header-content">
            <div className="profile-avatar">
              {profile.profilePicture ? (
                <img
                  src={profile.profilePicture}
                  alt="Profile"
                />
              ) : (
                <span>{initials || "ST"}</span>
              )}
            </div>

            <div className="profile-identity">
              <h2>{profile.name || "Student"}</h2>

              <p>{profile.email}</p>

              <span className="profile-role-badge">
                {profile.role || "student"}
              </span>
            </div>
          </div>
        </section>

        {/* Profile Completion */}
        <section className="profile-card profile-completion-card">
          <div className="completion-header">
            <div>
              <h3>Profile completion</h3>

              <p>
                Complete your profile to help organizers
                identify you.
              </p>
            </div>

            <span className="completion-percentage">
              {completion}%
            </span>
          </div>

          <div className="completion-track">
            <div
              className="completion-fill"
              style={{ width: `${completion}%` }}
            />
          </div>

          <p className="completion-hint">
            {completion === 100
              ? "Your required profile information is complete."
              : "Complete the required fields below."}
          </p>
        </section>

        {/* Profile Form */}
        <section className="profile-card profile-form-card">
          <div className="profile-section-header">
            <h3>Personal & Academic Information</h3>

            <p>
              Fields marked with * are required for profile
              completion.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="profile-form-grid">
              <InputField
                label="Full name"
                name="name"
                value={profile.name}
                onChange={handleChange}
                placeholder="Your full name"
                required
              />

              <InputField
                label="Student ID"
                name="studentId"
                value={profile.studentId}
                onChange={handleChange}
                placeholder="Enter student ID"
                required
              />

              <InputField
                label="Department"
                name="department"
                value={profile.department}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                required
              />

              <InputField
                label="Program"
                name="program"
                value={profile.program}
                onChange={handleChange}
                placeholder="e.g. Bachelor of Computer Science"
                required
              />

              <div className="profile-form-group">
                <label
                  htmlFor="academicYear"
                  className="profile-label"
                >
                  Academic year
                  <span className="profile-required">*</span>
                </label>

                <select
                  id="academicYear"
                  name="academicYear"
                  value={profile.academicYear}
                  onChange={handleChange}
                  required
                  className="profile-input profile-select"
                >
                  {academicYears.map((year) => (
                    <option
                      key={year.value}
                      value={year.value}
                    >
                      {year.label}
                    </option>
                  ))}
                </select>
              </div>

              <InputField
                label="Phone number"
                name="phone"
                value={profile.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                type="tel"
                required
              />

              <div className="profile-form-group profile-full-width">
                <InputField
                  label="Profile picture URL"
                  name="profilePicture"
                  value={profile.profilePicture}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="profile-form-group profile-full-width">
                <label htmlFor="bio" className="profile-label">
                  About me
                </label>

                <textarea
                  id="bio"
                  name="bio"
                  value={profile.bio}
                  onChange={handleChange}
                  rows={4}
                  maxLength={500}
                  placeholder="Tell us a little about yourself, your interests and activities..."
                  className="profile-input profile-textarea"
                />

                <p className="profile-character-count">
                  {profile.bio.length}/500 characters
                </p>
              </div>
            </div>

            {/* Feedback */}
            <div className="profile-feedback">
              {error && (
                <div className="profile-alert profile-alert-error">
                  {error}
                </div>
              )}

              {success && (
                <div className="profile-alert profile-alert-success">
                  {success}
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="profile-form-actions">
              <button
                type="button"
                onClick={() => window.location.reload()}
                disabled={saving}
                className="profile-button profile-button-secondary"
              >
                Reset
              </button>

              <button
                type="submit"
                disabled={saving}
                className="profile-button profile-button-primary"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
