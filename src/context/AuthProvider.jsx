import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./AuthContext";
import {
  getCurrentUser,
  createUser,
  loginUser,
  logoutUser,
  updateUserProfile,
  updateUserData,
} from "../services/authService";

function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(getCurrentUser);

  const signUp = useCallback((profile) => {
    const result = createUser(profile);

    if (!result.success) return result;

    const loginResult = loginUser(result.user.profile.email);

    if (!loginResult.success) return loginResult;

    setCurrentUser(loginResult.user);

    return loginResult;
  }, []);

  const signIn = useCallback((email) => {
    const result = loginUser(email);

    if (result.success) {
      setCurrentUser(result.user);
    }

    return result;
  }, []);

  const signOut = useCallback(() => {
    const success = logoutUser();

    if (success) {
      setCurrentUser(null);
    }

    return success;
  }, []);

  const updateProfile = useCallback(
    (profile) => {
      if (!currentUser) {
        return { success: false, message: "No active session." };
      }

      const result = updateUserProfile(currentUser.profile.email, profile);

      if (result.success) {
        setCurrentUser(result.user);
      }

      return result;
    },
    [currentUser],
  );

  useEffect(() => {
    function handleStorageChange(event) {
      if (
        event.key === "job-finder-session" ||
        event.key === "job-finder-users"
      ) {
        setCurrentUser(getCurrentUser());
      }
    }

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const updateUserDataHandler = useCallback(
    (updates) => {
      if (!currentUser) {
        return { success: false, message: "No active session." };
      }

      const result = updateUserData(currentUser.profile.email, updates);

      if (result.success) {
        setCurrentUser(result.user);
      }

      return result;
    },
    [currentUser],
  );

  const value = useMemo(
    () => ({
      currentUser,
      isAuthenticated: Boolean(currentUser),
      signUp,
      signIn,
      signOut,
      updateProfile,
      updateUserData: updateUserDataHandler,
    }),
    [currentUser, signUp, signIn, signOut, updateProfile,updateUserDataHandler],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
