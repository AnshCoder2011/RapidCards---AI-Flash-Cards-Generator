import { createContext, useContext, useState, useEffect } from "react";
import { authApi } from "../api";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Automatically check if user has token and is logged in
  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem("token");
      if (token) {
        try {
          const res = await authApi.get("/me");
          setUser(res.data);
        } catch (err) {
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkUser();
  }, []);

  const login = (token) => {
    localStorage.setItem("token", token);
    setUser(true); // we can refetch user later
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// ✅ Export useAuth hook properly
export const useAuth = () => useContext(AuthContext);
