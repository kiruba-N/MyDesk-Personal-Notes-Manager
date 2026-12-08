import { useEffect, useState } from "react";

import api from "../services/api";
import AuthContext from "./authContextInstance";
import { clearToken, getToken, setToken } from "../utils/token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // Restore login session when the app opens
  useEffect(() => {
    const token = getToken();
    if (!token) return;

    let active = true;

    api
      .get("/auth/me")
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch(() => {
        clearToken();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Login user or admin
  const login = async (email, password, rememberMe) => {
    const response = await api.post("/auth/login", {
      email,
      password,
      rememberMe,
    });

    const { token, user: loggedInUser } = response.data;
    setToken(token, rememberMe);
    setUser(loggedInUser);

    return response.data;
  };

  // Register new user
  const register = async (userData) => {
    const response = await api.post("/auth/register", userData);

    const { token, user: registeredUser } = response.data;
    setToken(token, false);
    setUser(registeredUser);

    return response.data;
  };

  // Update shared user information
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
  };

  // Logout user
  const logout = () => {
    clearToken();
    setUser(null);
  };

  const isAuthenticated = Boolean(user);
  const isAdmin = user?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
