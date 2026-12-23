import { createContext, useContext, useState } from "react";
import { apiRequest } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("ssp_user") || "null"); }
    catch { return null; }
  });

  async function register(form) {
    const data = await apiRequest("/auth/register", { method: "POST", body: JSON.stringify(form) });
    localStorage.setItem("ssp_token", data.token);
    localStorage.setItem("ssp_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  async function login(form) {
    const data = await apiRequest("/auth/login", { method: "POST", body: JSON.stringify(form) });
    localStorage.setItem("ssp_token", data.token);
    localStorage.setItem("ssp_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    localStorage.removeItem("ssp_token");
    localStorage.removeItem("ssp_user");
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, register, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
