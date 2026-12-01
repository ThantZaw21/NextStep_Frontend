
import { useState } from "react";
import PublicNavbar from "../../../components/sub_components/PublicNavbar";
import DashboardSidebar from "./DashboardSidebar";
import Overview from "./Overview";
import Profile from "./Profile";
import Offers from "./Offers";
import Applications from "./Applications";
import BestMatches from "./BestMatches";
import SavedJobs from "./SavedJobs";
import FindJobs from "../../jobs/pages/FindJobs";
import { useNavigate } from "react-router-dom";

export default function JobSeekerDashboard() {
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const renderPage = () => {
    switch (active) {
      case "overview":
        return <Overview />

      case "applications":
        return <Applications />;

      case "saved":
        return <SavedJobs />;

      case "matches":
        return <BestMatches />;

      case "offers":
        return <Offers />;

      case "profile":
        return <Profile />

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
          />

          <main className="min-w-0 flex-1">
            {renderPage()}
            
            
          </main>
        </div>
      </div>
    </div>
  );
}
