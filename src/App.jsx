import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { getAuthenticatedUser } from "./services/api/authApi";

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

function App() {
  return (
    <>
      <UserStatusMonitor />
      <Suspense>
        <Routes>
          {/* Public pages */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<PublicLandingPage />} />
            <Route path="/internships" element={<FindInternships />} />
            <Route path="/companies" element={<Companies />} />
            <Route path="/companies/:id" element={<CompanyPublicProfile />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/about" element={<AboutUs />} />
            <Route path="/howitworks" element={<HowItWorks />} />
            <Route path="/dashboard" element={<JobSeekerDashboard />} />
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
              <CompanyLayout>
                <CompanyOverview />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/jobs"
            element={
              <CompanyLayout>
                <JobManagement />
              </CompanyLayout>
            }
          />
          <Route path="/company/suspended" element={<CompanySuspended />} />
          <Route
            path="/company/applicants"
            element={
              <CompanyLayout>
                <Applicants />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/candidates"
            element={
              <CompanyLayout>
                <Candidates />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/interviews"
            element={
              <CompanyLayout>
                <Interviews />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/shortlisted"
            element={
              <CompanyLayout>
                <Shortlisted />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/profile"
            element={
              <CompanyLayout>
                <CompanyProfile />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/team"
            element={
              <CompanyLayout>
                <TeamManagement />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/notifications"
            element={
              <CompanyLayout>
                <Notifications />
              </CompanyLayout>
            }
          />
          {/* Applicant Details */}
          <Route
            path="/company/applicants/:id"
            element={
              <CompanyLayout>
                <ApplicantDetails />
              </CompanyLayout>
            }
          />
          {/* Schedule or Reschedule Interview */}
          <Route
            path="/company/applicants/:id/schedule-interview"
            element={
              <CompanyLayout>
                <ScheduleInterview />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/jobs/create"
            element={
              <CompanyLayout>
                <CreateJob />
              </CompanyLayout>
            }
          />
          <Route
            path="/company/jobs/:id/edit"
            element={
              <CompanyLayout>
                <CreateJob />
              </CompanyLayout>
            }
          />
          <Route path="/invitations/accept" element={<AcceptInvitation />} />
          {/* admin part */}
          {/* Admin Dashboard */}
          <Route
            path="/admin/dashboard"
            element={
              <AdminLayout>
                <AdminOverview />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/companies"
            element={
              <AdminLayout>
                <CompaniesManagement />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/users"
            element={
              <AdminLayout>
                <Users />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/posts"
            element={
              <AdminLayout>
                <Posts />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <AdminLayout>
                <ReportsModeration />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/notifications"
            element={
              <AdminLayout>
                <AdminNotifications />
              </AdminLayout>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <AdminLayout>
                <AuditLogs />
              </AdminLayout>
            }
          />
          {/* //notifications */}
          <Route path="/notifications" element={<SeekerNotifications />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default App;
