import { APPLICATION_STATUSES } from "../constants/applicationConstants.js";
const USERS_STORAGE_KEY = "job-finder-users";
const SESSION_STORAGE_KEY = "job-finder-session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function isValidSavedJobs(savedJobs) {
  return (
    Array.isArray(savedJobs) &&
    savedJobs.every((jobId) => typeof jobId === "string" && jobId.trim() !== "")
  );
}

function isValidApplications(applications) {
  return (
    Array.isArray(applications) &&
    applications.every((application) => {
      if (!application || typeof application !== "object") {
        return false;
      }

      const requiredStrings = [
        application.id,
        application.jobId,
        application.applicantName,
        application.email,
        application.coverLetter,
        application.resumeName,
      ];

      return (
        requiredStrings.every(
          (value) => typeof value === "string" && value.trim() !== "",
        ) &&
        EMAIL_REGEX.test(application.email.trim()) &&
        typeof application.submittedAt === "string" &&
        !Number.isNaN(Date.parse(application.submittedAt)) &&
        APPLICATION_STATUSES.includes(application.status)
      );
    })
  );
}

function isValidUser(user, email) {
  if (!user || typeof user !== "object" || Array.isArray(user)) {
    return false;
  }

  const profile = user.profile;

  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    return false;
  }

  return (
    typeof profile.firstName === "string" &&
    Boolean(profile.firstName.trim()) &&
    typeof profile.lastName === "string" &&
    Boolean(profile.lastName.trim()) &&
    normalizeEmail(profile.email) === email &&
    isValidSavedJobs(user.savedJobs) &&
    isValidApplications(user.applications)
  );
}

function getUsers() {
  try {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);

    if (!storedUsers) return {};

    const parsedUsers = JSON.parse(storedUsers);

    if (
      !parsedUsers ||
      typeof parsedUsers !== "object" ||
      Array.isArray(parsedUsers)
    ) {
      return {};
    }

    return parsedUsers;
  } catch {
    return {};
  }
}

function saveUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

function getCurrentUser() {
  try {
    const email = normalizeEmail(localStorage.getItem(SESSION_STORAGE_KEY));

    if (!email) return null;

    const users = getUsers();
    const user = users[email];

    if (!isValidUser(user, email)) {
      return null;
    }

    return user;
  } catch {
    return null;
  }
}

function createUser(profile) {
  const email = normalizeEmail(profile?.email);
  const firstName =
    typeof profile?.firstName === "string" ? profile.firstName.trim() : "";
  const lastName =
    typeof profile?.lastName === "string" ? profile.lastName.trim() : "";

  if (!email || !EMAIL_REGEX.test(email)) {
    return { success: false, message: "Invalid email address." };
  }

  if (!firstName || !lastName) {
    return {
      success: false,
      message: "First name and last name are required.",
    };
  }

  const users = getUsers();

  if (users[email]) {
    return { success: false, message: "This email is already registered." };
  }

  const newUser = {
    profile: {
      ...profile,
      firstName,
      lastName,
      email,
    },
    savedJobs: [],
    applications: [],
  };

  const updatedUsers = {
    ...users,
    [email]: newUser,
  };

  if (!saveUsers(updatedUsers)) {
    return { success: false, message: "Unable to save the account." };
  }

  return { success: true, user: newUser };
}

function loginUser(email) {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
    return { success: false, message: "Invalid email address." };
  }

  const users = getUsers();
  const user = users[normalizedEmail];

  if (!user) {
    return { success: false, message: "Account not found." };
  }
  if (!isValidUser(user, normalizedEmail)) {
    return { success: false, message: "Stored account data is invalid." };
  }

  try {
    localStorage.setItem(SESSION_STORAGE_KEY, normalizedEmail);
    return { success: true, user };
  } catch {
    return { success: false, message: "Unable to start the session." };
  }
}

function logoutUser() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

function updateUserProfile(email, profile) {
  const normalizedEmail = normalizeEmail(email);
  const users = getUsers();
  const existingUser = users[normalizedEmail];

  if (!existingUser) {
    return { success: false, message: "Account not found." };
  }

  const updatedUser = {
    ...existingUser,
    profile: {
      ...existingUser.profile,
      ...profile,
      email: normalizedEmail,
    },
  };

  const updatedUsers = {
    ...users,
    [normalizedEmail]: updatedUser,
  };

  if (!saveUsers(updatedUsers)) {
    return { success: false, message: "Unable to update the profile." };
  }

  return { success: true, user: updatedUser };
}

function updateUserData(email, updates) {
  const normalizedEmail = normalizeEmail(email);
  const users = getUsers();
  const existingUser = users[normalizedEmail];

  if (!existingUser) {
    return { success: false, message: "Account not found." };
  }

  if (!isValidUser(existingUser, normalizedEmail)) {
    return { success: false, message: "Stored account data is invalid." };
  }

  if (
    !updates ||
    typeof updates !== "object" ||
    Array.isArray(updates) ||
    Object.keys(updates).length === 0
  ) {
    return { success: false, message: "Invalid user data." };
  }

  const isValidUpdate = Object.entries(updates).every(([key, value]) => {
    if (key === "savedJobs") {
      return isValidSavedJobs(value);
    }

    if (key === "applications") {
      return isValidApplications(value);
    }

    return false;
  });

  if (!isValidUpdate) {
    return { success: false, message: "Invalid user data." };
  }

  const updatedUser = {
    ...existingUser,
    ...updates,
  };

  const updatedUsers = {
    ...users,
    [normalizedEmail]: updatedUser,
  };

  if (!saveUsers(updatedUsers)) {
    return { success: false, message: "Unable to update user data." };
  }

  return { success: true, user: updatedUser };
}

export {
  getUsers,
  getCurrentUser,
  createUser,
  loginUser,
  logoutUser,
  updateUserProfile,
  updateUserData,
};
