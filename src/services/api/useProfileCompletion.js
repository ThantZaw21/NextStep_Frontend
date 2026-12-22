import { useEffect, useState } from "react";
import axiosClient from "../axios";

export default function useProfileCompletion(authToken, pathname) {
  const [completion, setCompletion] = useState(null);
  const [completionToken, setCompletionToken] = useState(null);
  const [showPopupToken, setShowPopupToken] = useState(null);
  const [loadingToken, setLoadingToken] = useState(null);

  useEffect(() => {
    if (!authToken) {
      return;
    }

    let active = true;

    const checkProfile = async () => {
      try {
        setLoadingToken(authToken);

        const response = await axiosClient.get("/profile/completion");
        const completionData = response?.data ?? response;

        if (
          !completionData ||
          typeof completionData.is_complete !== "boolean" ||
          !Array.isArray(completionData.missing_sections)
        ) {
          throw new Error("Invalid profile completion response.");
        }

        if (!active) return;

        setCompletion(completionData);
        setCompletionToken(authToken);

        if (
          !completionData.is_complete &&
          completionData.missing_sections.length > 0
        ) {
          const alreadyShown = sessionStorage.getItem(
            "profile_completion_shown",
          );

          if (!alreadyShown) {
            setShowPopupToken(authToken);
            sessionStorage.setItem("profile_completion_shown", "true");
          }
        } else {
          setShowPopupToken(null);
          sessionStorage.removeItem("profile_completion_shown");
        }
      } catch (error) {
        if (active) {
          console.error("Profile completion check failed:", error);
        }
      } finally {
        if (active) {
          setLoadingToken(null);
        }
      }
    };

    checkProfile();
    window.addEventListener("profile-updated", checkProfile);

    return () => {
      active = false;
      window.removeEventListener("profile-updated", checkProfile);
    };
  }, [authToken, pathname]);

  const closePopup = () => {
    setShowPopupToken(null);
  };

  return {
    completion: completionToken === authToken ? completion : null,
    showPopup: Boolean(authToken) && showPopupToken === authToken,
    loading: Boolean(authToken) && loadingToken === authToken,
    closePopup,
  };
}
