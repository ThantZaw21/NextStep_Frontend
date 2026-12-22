import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { getAuthenticatedUser } from "../services/api/authApi";
import { getPostLoginPath } from "../services/api/authStorage";

export default function ProtectedRoute({ children, requiredRole }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const verifyAuthentication = async () => {
      // No token means the visitor is not authenticated.
      if (!localStorage.getItem("auth_token")) {
        if (isMounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const response = await getAuthenticatedUser();

        if (isMounted) {
          setUser(response.user || null);
        }
      } catch (error) {
        console.error("Authentication verification failed:", error);

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyAuthentication();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return null;
  }

  // Redirect unauthenticated visitors to the public landing page.
  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (requiredRole === "seeker") {
    const accountHome = getPostLoginPath(user);

    if (accountHome !== "/") {
      return <Navigate to={accountHome} replace />;
    }
  }

  // Check company membership.
  if (requiredRole === "company") {
    const hasCompanyAccess = user.companies?.some((company) =>
      ["owner", "recruiter"].includes(company.role?.toLowerCase()),
    );

    if (!hasCompanyAccess) {
      return <Navigate to="/" replace />;
    }
  }

  // Check administrator role.
  if (requiredRole === "admin") {
    const isAdmin = user.roles?.includes("super-admin");

    if (!isAdmin) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}
