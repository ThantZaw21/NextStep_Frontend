import axiosClient from "../axios";

const profileService = {
  // Profile
  getProfile: () => axiosClient.get("/v1/profile"),

  updateProfile: (data) => axiosClient.put("/v1/profile", data),

  getCareerStatuses: () => axiosClient.get("/v1/profile/career-statuses"),

  uploadProfilePhoto: (formData) =>
    axiosClient.post("/v1/profile/photo", formData),

  getProfilePhoto: () =>
    axiosClient.get("/v1/profile/photo", {
      responseType: "blob",
      params: { updated: Date.now() },
    }),

  // Education
  getEducations: () => axiosClient.get("/v1/profile/educations"),

  createEducation: (data) => axiosClient.post("/v1/profile/educations", data),

  updateEducation: (id, data) =>
    axiosClient.put(`/v1/profile/educations/${id}`, data),

  deleteEducation: (id) => axiosClient.delete(`/v1/profile/educations/${id}`),

  // Work Experience
  getExperiences: () => axiosClient.get("/v1/profile/experiences"),

  createExperience: (data) => axiosClient.post("/v1/profile/experiences", data),

  updateExperience: (id, data) =>
    axiosClient.put(`/v1/profile/experiences/${id}`, data),

  deleteExperience: (id) => axiosClient.delete(`/v1/profile/experiences/${id}`),

  // Skills
  getSkills: () => axiosClient.get("/v1/profile/skills"),

  createSkill: (data) => axiosClient.post("/v1/profile/skills", data),

  updateSkill: (id, data) => axiosClient.put(`/v1/profile/skills/${id}`, data),

  deleteSkill: (id) => axiosClient.delete(`/v1/profile/skills/${id}`),

  getProficiencyLevels: () => axiosClient.get("/v1/profile/proficiency-levels"),

  //industry
  // Industries
  getIndustries: () => axiosClient.get("/v1/industries"),

  // Career Interests
  getCareerInterests: () => axiosClient.get("/v1/profile/career-interests"),
  updateCareerInterests: (data) =>
    axiosClient.put("/v1/profile/career-interests", data),

  // Certifications
  getCertifications: () => axiosClient.get("/v1/profile/certifications"),

  createCertification: (data) =>
    axiosClient.post("/v1/profile/certifications", data),

  updateCertification: (id, data) =>
    axiosClient.post(`/v1/profile/certifications/${id}`, data),

  deleteCertification: (id) =>
    axiosClient.delete(`/v1/profile/certifications/${id}`),

  // Certification Image
  getCertificationImage: (id) =>
    axiosClient.get(`/v1/profile/certifications/${id}/image`, {
      responseType: "blob",
    }),

  // Resume
  getResume: () => axiosClient.get("/v1/profile/resumes"),

  uploadResume: (formData) => axiosClient.post("/v1/profile/resumes", formData),

  deleteResume: (id) => axiosClient.delete(`/v1/profile/resumes/${id}`),

  downloadResume: (id) =>
    axiosClient.get(`/v1/profile/resumes/${id}/download`, {
      responseType: "blob",
    }),
};

export default profileService;
