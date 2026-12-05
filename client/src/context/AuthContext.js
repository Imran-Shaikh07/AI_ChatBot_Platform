
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import API from "@/services/api";
import {
  connectSocket,
  disconnectSocket,
} from "@/lib/socket";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    API.get("/auth/me")
      .then((response) => {
        if (!active) return;

        setUser(response.data.user || response.data);
        connectSocket();
      })
      .catch(() => {
        if (!active) return;

        setUser(null);
        disconnectSocket();
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      disconnectSocket();
    };
  }, []);

  const login = async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password,
    });

    setUser(response.data.user || response.data);

    connectSocket();

    return response.data;
  };

  const register = async (name, email, password) => {
    const response = await API.post("/auth/register", {
      name,
      email,
      password,
    });

    setUser(response.data.user || response.data);

    connectSocket();

    return response.data;
  };

  const logout = async () => {
    await API.post("/auth/logout");
    disconnectSocket();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUser: setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
