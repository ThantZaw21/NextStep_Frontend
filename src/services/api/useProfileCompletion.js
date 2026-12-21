import { useEffect, useState } from "react";
import axiosClient from "../axios";

export default function useProfileCompletion(isAuthenticated, pathname) {
  const [completion, setCompletion] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setCompletion(null);
      setShowPopup(false);
      return;
    }

    const checkProfile = async () => {
      try {
        setLoading(true);

        const response = await axiosClient.get("/profile/completion");
        const completionData = response?.data ?? response;

        if (
          !completionData ||
          typeof completionData.is_complete !== "boolean" ||
          !Array.isArray(completionData.missing_sections)
        ) {
          throw new Error("Invalid profile completion response.");
        }

        setCompletion(completionData);

        if (!completionData.is_complete) {
          const alreadyShown = sessionStorage.getItem(
            "profile_completion_shown",
          );

          if (!alreadyShown) {
            setShowPopup(true);
            sessionStorage.setItem("profile_completion_shown", "true");
          }
        } else {
          setShowPopup(false);
          sessionStorage.removeItem("profile_completion_shown");
        }
      } catch (error) {
        console.error("Profile completion check failed:", error);
      } finally {
        setLoading(false);
      }
    };

    checkProfile();
  }, [isAuthenticated, pathname]);

  const closePopup = () => {
    setShowPopup(false);
  };

  return {
    completion,
    showPopup,
    loading,
    closePopup,
  };
}
