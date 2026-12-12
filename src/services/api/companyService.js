import api from "../axios";

const companyService = {
  getMyCompanies() {
    return api.get("/v1/companies");
  },

  updateCompany(companyId, data) {
    return api.put(`/v1/companies/${companyId}`, data);
  },

  uploadCompanyLogo(companyId, file) {
    const formData = new FormData();
    formData.append("logo", file);

    return api.post(`/v1/companies/${companyId}/logo`, formData);
  },

  getCompanyRecruiters(companyId) {
    return api.get(`/v1/companies/${companyId}/recruiters`);
  },

  getCompanyRecruiterPhoto(companyId, recruiterId) {
    return api.get(
      `/v1/companies/${companyId}/recruiters/${recruiterId}/photo`,
      { responseType: "blob" },
    );
  },

  removeRecruiter(companyId, recruiterId) {
    return api.delete(`/v1/companies/${companyId}/recruiters/${recruiterId}`);
  },
};

export default companyService;
