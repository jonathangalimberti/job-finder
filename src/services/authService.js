const USERS_STORAGE_KEY = "job-finder-users";
const SESSION_STORAGE_KEY = "job-finder-session";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeEmail(email) {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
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
    Array.isArray(user.savedJobs) &&
    Array.isArray(user.applications)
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

  if (!email || !EMAIL_REGEX.test(email)) {
    return { success: false, message: "Invalid email address." };
  }

  const users = getUsers();

  if (users[email]) {
    return { success: false, message: "This email is already registered." };
  }

  const newUser = {
    profile: {
      ...profile,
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

  const allowedFields = ["savedJobs", "applications"];

  const validUpdates = Object.fromEntries(
    Object.entries(updates).filter(
      ([key, value]) => allowedFields.includes(key) && Array.isArray(value),
    ),
  );

  const updatedUser = {
    ...existingUser,
    ...validUpdates,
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
