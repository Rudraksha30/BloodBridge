import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem("bloodbridge-user") || "null");
  } catch {
    localStorage.removeItem("bloodbridge-user");
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getSavedUser);

  function login(response) {
    if (!response.token || !response.role) {
      throw new Error("Invalid login response.");
    }

    const userData = {
      userId: response.userId,
      fullName: response.fullName,
      email: response.email,
      role: response.role,
    };

    localStorage.setItem("bloodbridge-token", response.token);
    localStorage.setItem("bloodbridge-user", JSON.stringify(userData));

    setUser(userData);

    return userData;
  }

  function logout() {
    localStorage.removeItem("bloodbridge-token");
    localStorage.removeItem("bloodbridge-user");
    setUser(null);
  }

  const value = {
    user,
    isAuthenticated: Boolean(user && localStorage.getItem("bloodbridge-token")),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
