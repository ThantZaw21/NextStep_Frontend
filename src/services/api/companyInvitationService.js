import axiosClient from "../axios";

const companyInvitationService = {
  // Send a recruiter invitation to a specific company.
  inviteRecruiter: (companyId, email) =>
    axiosClient.post(`/v1/companies/${companyId}/invitations`, {
      email,
    }),

  // Accept a recruiter invitation using its invitation token.
  acceptInvitation: (token) =>
    axiosClient.post("/v1/companies/invitations/accept", {
      token,
    }),

  // Retrieve pending invitations for a company.
  getPendingInvitations: (companyId) =>
    axiosClient.get(`/v1/companies/${companyId}/invitations/pending`),
};

export default companyInvitationService;
