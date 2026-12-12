import axiosClient from "../axios";

const applicationService = {
  // Get all applicants for the company.
  getCompanyApplicants: () => axiosClient.get("/v1/company/applicants"),

  // Get shortlisted applicants for the company.
  getShortlistedApplicants: () =>
    axiosClient.get("/v1/company/shortlisted-applicants"),

  // Get a shortlisted applicant's private profile photo.
  getCompanyApplicantPhoto: (applicationId) =>
    axiosClient.get(`/v1/company/applicants/${applicationId}/photo`, {
      responseType: "blob",
    }),

  // Update an applicant's recruitment status.
  updateApplicantStatus: (applicationId, status) =>
    axiosClient.patch(`/v1/company/applicants/${applicationId}/status`, {
      status,
    }),
};

export default applicationService;
