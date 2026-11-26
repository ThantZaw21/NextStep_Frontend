import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import api from "../services/api";
import Loader from "./layout/Loader";

export default function ProtectedRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    async function checkAuth() {
      try {
        await api.get("/user");

        if (active) {
          setStatus("authenticated");
        }
      } catch (error) {
        if (!active) return;

        if (error.response?.status === 401) {
          setStatus("unauthenticated");
        } else {
          setStatus("error");
        }
      }
    }

    checkAuth();

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return <Loader message="Loading..." fullScreen />;
  }

  if (status === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (status === "error") {
    return <div>Unable to verify your session. Please try again.</div>;
  }

  return <Outlet />;
}
