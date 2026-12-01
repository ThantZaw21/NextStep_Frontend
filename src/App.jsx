import { lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";

// Auth pages
const Register = lazy(() => import("./features/auth/pages/Register"));
const VerifyOtp = lazy(() => import("./features/auth/pages/VerifyOtp"));
const Login = lazy(() => import("./features/auth/pages/Login"));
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
const FindJobs = lazy(() => import("./features/jobs/pages/FindJobs"));
const FindInternships = lazy(
  () => import("./features/internships/pages/FindInternships"),
);
const Companies = lazy(() => import("./features/companies/pages/Companies"));
const ContactUs = lazy(() => import("./features/contact/pages/ContactUs"));
const AboutUs = lazy(() => import("./features/contact/pages/AboutUs"));
const HowItWorks = lazy(() => import("./features/contact/pages/HowItWorks"));

// Job seeker pages
const JobSeekerDashboard = lazy(
  () => import("./features/dashboard/pages/JobSeekerDashboard"),
);
const JobDetails = lazy(() => import("./features/jobs/pages/JobDetails"));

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

function App() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-white">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
            <p className="text-sm font-medium text-gray-500">Loading...</p>
          </div>
        </div>
      }
    >
      <Routes>
        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<PublicLandingPage />} />
          <Route path="/internships" element={<FindInternships />} />
          <Route path="/companies" element={<Companies />} />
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
      </Routes>
    </Suspense>
  );
}

export default App;
