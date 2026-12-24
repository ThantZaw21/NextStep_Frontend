import { lazy, Suspense, useEffect, useState } from "react";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { getAuthenticatedUser } from "./services/api/authApi";
import { getPostLoginPath } from "./services/api/authStorage";
import ProtectedRoute from "./components/ProtectedRoute";

// Auth pages
const Register = lazy(() => import("./features/auth/pages/Register"));
const VerifyOtp = lazy(() => import("./features/auth/pages/VerifyOtp"));
const Login = lazy(() => import("./features/auth/pages/Login"));
const GoogleCallback = lazy(
  () => import("./features/auth/pages/GoogleCallback"),
);
const CompanyRegister = lazy(
  () => import("./features/auth/pages/CompanyRegister"),
);

// Public layout and pages
const PublicLayout = lazy(
  () => import("./components/sub_components/PublicLayout"),
);
const PublicLandingPage = lazy(
  () => import("./features/home/pages/PublicLandingPage"),
);
const FindJobs = lazy(() => import("./features/seeker/jobs/pages/FindJobs"));
const GlobalJobs = lazy(
  () => import("./features/seeker/jobs/pages/GlobalJobs"),
);
const FindInternships = lazy(
  () => import("./features/seeker/internships/pages/FindInternships"),
);
const Companies = lazy(() => import("./features/companies/pages/Companies"));
const ContactUs = lazy(
  () => import("./features/seeker/contact/pages/ContactUs"),
);
const AboutUs = lazy(() => import("./features/seeker/contact/pages/AboutUs"));
const HowItWorks = lazy(
  () => import("./features/seeker/contact/pages/HowItWorks"),
);

// Job seeker pages
const JobSeekerDashboard = lazy(
  () => import("./features/seeker/dashboard/pages/JobSeekerDashboard"),
);
const JobDetails = lazy(
  () => import("./features/seeker/jobs/pages/JobDetails"),
);

const CompanyPublicProfile = lazy(
  () => import("./features/companies/pages/CompanyPublicProfile"),
);

// Company layout and pages
const CompanyLayout = lazy(
  () => import("./features/companies/company-dashboard/layout/CompanyLayout"),
);
const CompanyOverview = lazy(
  () => import("./features/companies/company-dashboard/pages/CompanyOverview"),
);
const JobManagement = lazy(
  () => import("./features/companies/company-dashboard/pages/JobManagement"),
);
const Applicants = lazy(
  () => import("./features/companies/company-dashboard/pages/Applicants"),
);
const Candidates = lazy(
  () => import("./features/companies/company-dashboard/pages/Candidates"),
);
const Interviews = lazy(
  () => import("./features/companies/company-dashboard/pages/Interviews"),
);
const Shortlisted = lazy(
  () => import("./features/companies/company-dashboard/pages/Shortlisted"),
);
const CompanyProfile = lazy(
  () => import("./features/companies/company-dashboard/pages/CompanyProfile"),
);
const TeamManagement = lazy(
  () => import("./features/companies/company-dashboard/pages/TeamManagement"),
);
const Notifications = lazy(
  () => import("./features/companies/company-dashboard/pages/Notifications"),
);
const ActivityLog = lazy(
  () => import("./features/companies/company-dashboard/pages/ActivityLog"),
);

// Admin dashboard
const AdminLayout = lazy(
  () => import("./features/admin/admin-dashboard/layout/AdminLayout"),
);

const AdminOverview = lazy(
  () => import("./features/admin/admin-dashboard/pages/AdminOverview"),
);

const CompaniesManagement = lazy(
  () => import("./features/admin/admin-dashboard/pages/Companies"),
);

const Users = lazy(
  () => import("./features/admin/admin-dashboard/pages/Users"),
);

const Posts = lazy(
  () => import("./features/admin/admin-dashboard/pages/Posts"),
);

const ReportsModeration = lazy(
  () => import("./features/admin/admin-dashboard/pages/ReportsModeration"),
);

const AdminNotifications = lazy(
  () => import("./features/admin/admin-dashboard/pages/Notifications"),
);

const AuditLogs = lazy(
  () => import("./features/admin/admin-dashboard/pages/AuditLogs"),
);

const ApplicantDetails = lazy(
  () => import("./features/companies/company-dashboard/pages/ApplicantDetails"),
);

const ScheduleInterview = lazy(
  () =>
    import("./features/companies/company-dashboard/pages/ScheduleInterview"),
);

const CreateJob = lazy(
  () => import("./features/companies/company-dashboard/pages/CreateJob"),
);

const AcceptInvitation = lazy(
  () => import("./features/companies/pages/AcceptInvitation"),
);

const SeekerNotifications = lazy(
  () => import("./features/seeker/notifications/Notifications"),
);

const CompanySuspended = lazy(
  () => import("./features/auth/pages/CompanySuspended"),
);

const UserSuspended = lazy(() => import("./features/auth/pages/UserSuspended"));

const ForgotPassword = lazy(
  () => import("./features/auth/pages/ForgotPassword"),
);

const VerifyPasswordOtp = lazy(
  () => import("./features/auth/pages/VerifyPasswordOtp"),
);

const ResetPassword = lazy(() => import("./features/auth/pages/ResetPassword"));

function HomeRoute() {
  const [destination, setDestination] = useState(null);

  useEffect(() => {
    if (!localStorage.getItem("auth_token")) {
      return undefined;
    }

    let isMounted = true;

    const resolveHome = async () => {
      try {
        const response = await getAuthenticatedUser();
        const user = response.user;

        if (!user) {
          throw new Error("Unable to retrieve authenticated user information.");
        }

        if (isMounted) {
          setDestination(getPostLoginPath(user));
        }
      } catch (error) {
        console.error("Failed to resolve the signed-in account home:", error);

        if (isMounted) {
          setDestination("/");
        }
      }
    };

    resolveHome();

    return () => {
      isMounted = false;
    };
  }, []);

  if (destination === null) {
    return localStorage.getItem("auth_token") ? null : <PublicLandingPage />;
  }

  return destination === "/" ? (
    <PublicLandingPage />
  ) : (
    <Navigate to={destination} replace />
  );
}

// Monitor authenticated user status
function UserStatusMonitor() {
  const { pathname } = useLocation();

  useEffect(() => {
    if (!localStorage.getItem("auth_token") || pathname === "/user/suspended") {
      return undefined;
    }

    let checking = false;

    const checkStatus = async () => {
      if (
        checking ||
        !localStorage.getItem("auth_token") ||
        document.visibilityState !== "visible"
      ) {
        return;
      }

      checking = true;

      try {
        await getAuthenticatedUser();
      } catch (error) {
        if (error.code !== "USER_SUSPENDED") {
          console.error("Failed to verify account status:", error);
        }
      } finally {
        checking = false;
      }
    };

    const intervalId = window.setInterval(checkStatus, 10000);

    window.addEventListener("focus", checkStatus);
    document.addEventListener("visibilitychange", checkStatus);

    checkStatus();

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", checkStatus);
      document.removeEventListener("visibilitychange", checkStatus);
    };
  }, [pathname]);

  return null;
}

// Main application
function App() {
  return (
    <>
      {/* Global monitors */}
      <UserStatusMonitor />

      {/* Application routes */}
      <Suspense>
        <Routes>
          {/* Public pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomeRoute />} />
            <Route path="/global-jobs" element={<GlobalJobs />} />
            <Route path="/internships" element={<FindInternships />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/:id" element={<CompanyPublicProfile />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/howitworks" element={<HowItWorks />} />

            {/* Protected job seeker dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requiredRole="seeker">
                  <JobSeekerDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/jobs" element={<FindJobs />} />
          </Route>

          {/* Authentication */}
          <Route path="/register" element={<Register />} />
          <Route path="/company/register" element={<CompanyRegister />} />
          <Route path="/verify-email" element={<VerifyOtp />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/google/callback" element={<GoogleCallback />} />
          <Route path="/user/suspended" element={<UserSuspended />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-password-otp" element={<VerifyPasswordOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Company dashboard */}
          <Route
            path="/company/dashboard"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <CompanyOverview />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/jobs"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <JobManagement />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route path="/company/suspended" element={<CompanySuspended />} />

          <Route
            path="/company/applicants"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <Applicants />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/candidates"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <Candidates />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/interviews"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <Interviews />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/shortlisted"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <Shortlisted />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/profile"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <CompanyProfile />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/team"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <TeamManagement />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/notifications"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <Notifications />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/activity-log"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <ActivityLog />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          {/* Applicant details */}
          <Route
            path="/company/applicants/:id"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <ApplicantDetails />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          {/* Schedule or reschedule interview */}
          <Route
            path="/company/applicants/:id/schedule-interview"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <ScheduleInterview />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/jobs/create"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <CreateJob />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/company/jobs/:id/edit"
            element={
              <ProtectedRoute requiredRole="company">
                <CompanyLayout>
                  <CreateJob />
                </CompanyLayout>
              </ProtectedRoute>
            }
          />

          {/* Public invitation acceptance */}
          <Route path="/invitations/accept" element={<AcceptInvitation />} />

          {/* Admin dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <AdminOverview />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/companies"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <CompaniesManagement />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/users"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <Users />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/posts"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <Posts />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <ReportsModeration />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/notifications"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <AdminNotifications />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/audit-logs"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminLayout>
                  <AuditLogs />
                </AdminLayout>
              </ProtectedRoute>
            }
          />

          {/* Protected seeker notifications */}
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <SeekerNotifications />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
