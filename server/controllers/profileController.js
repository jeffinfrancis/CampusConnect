
import User from "../models/User.js";

// Update authenticated user's profile
export const updateMyProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "studentId",
      "department",
      "program",
      "academicYear",
      "phone",
      "bio",
      "profilePicture",
    ];

    const updates = {};

    // Only allow explicitly permitted fields
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    // Validate name
    if (
      Object.prototype.hasOwnProperty.call(updates, "name") &&
      (typeof updates.name !== "string" || !updates.name.trim())
    ) {
      return res.status(400).json({
        message: "Name cannot be empty",
      });
    }

    // Validate string fields
    const stringFields = [
      "name",
      "studentId",
      "department",
      "program",
      "phone",
      "bio",
      "profilePicture",
    ];

    for (const field of stringFields) {
      if (
        Object.prototype.hasOwnProperty.call(updates, field) &&
        typeof updates[field] !== "string"
      ) {
        return res.status(400).json({
          message: `${field} must be a string`,
        });
      }
    }

    // Validate academic year
    const validAcademicYears = [
      "",
      "1",
      "2",
      "3",
      "4",
      "5",
      "Graduate",
      "Other",
    ];

    if (
      Object.prototype.hasOwnProperty.call(updates, "academicYear") &&
      !validAcademicYears.includes(updates.academicYear)
    ) {
      return res.status(400).json({
        message: "Invalid academic year",
      });
    }

    // Trim string values
    for (const field of stringFields) {
      if (Object.prototype.hasOwnProperty.call(updates, field)) {
        updates[field] = updates[field].trim();
      }
    }

    // Validate bio length
    if (updates.bio && updates.bio.length > 500) {
      return res.status(400).json({
        message: "Bio cannot exceed 500 characters",
      });
    }

    // Update only the authenticated user
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update profile",
    });
  }
};
