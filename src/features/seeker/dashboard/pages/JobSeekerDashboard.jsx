import { useEffect, useState } from "react";
import { getAuthUser } from "../../../../services/api/authStorage";
import api from "../../../../services/axios";
import PublicNavbar from "../../../../components/sub_components/PublicNavbar";
import DashboardSidebar from "./DashboardSidebar";
import Overview from "./Overview";
import Profile from "./Profile";
import Offers from "./Offers";
import Applications from "./Applications";
import SavedJobs from "./SavedJobs";
import ManageJobPosts from "../recruiter/ManageJobPosts";
import PostJob from "../recruiter/PostJob";
import ManageApplicants from "../recruiter/ManageApplicants";
import { useNavigate } from "react-router-dom";

export default function JobSeekerDashboard() {
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);
  const [loadingSavedJobs, setLoadingSavedJobs] = useState(true);

  const navigate = useNavigate();
  const user = getAuthUser();

  // Retrieve the current user's saved jobs from the backend.
  const fetchSavedJobs = async () => {
    try {
      const response = await api.get("/v1/saved-jobs");

      setSavedJobs(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to retrieve saved jobs:", error);
    } finally {
      setLoadingSavedJobs(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // Save or remove a job based on its current saved status.
  const handleSaveJob = async (jobId) => {
    const isSaved = savedJobs.some(
      (saved) =>
        Number(saved.job_id ?? saved.job?.id ?? saved.id) === Number(jobId),
    );

    try {
      if (isSaved) {
        await api.delete(`/v1/saved-jobs/${jobId}`);
      } else {
        await api.post(`/v1/saved-jobs/${jobId}`);
      }

      // Refresh the list so the UI stays synchronized with the database.
      await fetchSavedJobs();
    } catch (error) {
      console.error("Failed to update saved job:", error);
    }
  };

  const renderPage = () => {
    switch (active) {
      case "overview":
        return (
          <Overview
            user={user}
            savedJobs={savedJobs}
            loadingSavedJobs={loadingSavedJobs}
            onSaveJob={handleSaveJob}
            onNavigate={setActive}
          />
        );

      case "applications":
        return <Applications />;

      case "saved":
        return <SavedJobs />;

      case "offers":
        return <Offers />;

      case "profile":
        return <Profile />;

      case "manage-jobs":
        return <ManageJobPosts onCreateJob={() => setActive("create-job")} />;

      case "create-job":
        return <PostJob onBack={() => setActive("manage-jobs")} />;

      case "manage-applicants":
        return <ManageApplicants />;

      case "browse":
        navigate("/jobs");
        return null;

      default:
        return <div>Overview content goes here.</div>;
    }
  };

  return (
    <div className="min-h-screen bg-[#F3F4F6] pb-10 pt-25 sm:px-6 lg:px-1">
      <PublicNavbar />

      <div className="mx-auto max-w-7xl pt-5">
        <div className="flex gap-6">
          <DashboardSidebar
            active={active}
            setActive={setActive}
            mobileOpen={mobileOpen}
            setMobileOpen={setMobileOpen}
            user={user}
          />

          <main className="min-w-0 flex-1">{renderPage()}</main>
        </div>
      </div>
    </div>
  );
}
