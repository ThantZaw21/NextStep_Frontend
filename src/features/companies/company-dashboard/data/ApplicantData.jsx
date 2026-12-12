
const initialApplicants = [
  {
    id: 1,
    job_application_id: 1,
    name: "Aung Kyaw",
    email: "aungkyaw@example.com",
    position: "Frontend Developer",
    experience: "2 years",
    location: "Yangon",
    appliedAt: "2 days ago",
    status: "Submitted",
    skills: ["React", "JavaScript", "Tailwind CSS"],
    match: 92,
  },
  {
    id: 2,
    job_application_id: 2,
    name: "Su Myat",
    email: "sumyat@example.com",
    position: "UI/UX Designer",
    experience: "3 years",
    location: "Mandalay",
    appliedAt: "3 days ago",
    status: "Shortlisted",
    skills: ["Figma", "UI Design", "Prototyping"],
    match: 95,
  },
  {
    id: 3,
    job_application_id: 3,
    name: "Min Thu",
    email: "minthu@example.com",
    position: "Backend Developer",
    experience: "1 year",
    location: "Yangon",
    appliedAt: "4 days ago",
    status: "Rejected",
    skills: ["PHP", "Laravel", "MySQL"],
    match: 68,
  },
  {
    id: 4,
    job_application_id: 4,
    name: "Ei Phyu",
    email: "eiphyu@example.com",
    position: "Frontend Developer",
    experience: "Fresh Graduate",
    location: "Naypyidaw",
    appliedAt: "5 days ago",
    status: "Interview",
    skills: ["HTML", "CSS", "JavaScript"],
    match: 85,
  },
  {
    id: 5,
    job_application_id: 5,
    name: "Kyaw Zin",
    email: "kyawzin@example.com",
    position: "Backend Developer",
    experience: "4 years",
    location: "Yangon",
    appliedAt: "1 week ago",
    status: "Submitted",
    skills: ["Laravel", "Node.js", "PostgreSQL"],
    match: 89,
  },
  {
    id: 6,
    job_application_id: 6,
    name: "May Thiri",
    email: "maythiri@example.com",
    position: "UI/UX Designer",
    experience: "2 years",
    location: "Yangon",
    appliedAt: "1 week ago",
    status: "Shortlisted",
    skills: ["Figma", "Adobe XD", "Research"],
    match: 91,
  },
];

// --------------------------------------------------
// Shared Applicant State
// --------------------------------------------------

let applicants = [...initialApplicants];

// --------------------------------------------------
// Shared Interview State
// Matches the interviews database table
// --------------------------------------------------

let interviews = [];

// --------------------------------------------------
// Applicant Functions
// --------------------------------------------------

// Get all applicants
export const getApplicants = () => applicants;

// Get applicant by ID
export const getApplicantById = (id) =>
  applicants.find(
    (applicant) => applicant.id === Number(id),
  );

// Get applicant by job application ID
export const getApplicantByApplicationId = (applicationId) =>
  applicants.find(
    (applicant) =>
      applicant.job_application_id === Number(applicationId),
  );

// Update applicant
export const updateApplicant = (id, updates) => {
  applicants = applicants.map((applicant) =>
    applicant.id === Number(id)
      ? { ...applicant, ...updates }
      : applicant,
  );

  return getApplicantById(id);
};

// --------------------------------------------------
// Interview Functions
// --------------------------------------------------

// Get all interviews
export const getInterviews = () => interviews;

// Get interview by interview ID
export const getInterviewById = (id) =>
  interviews.find(
    (interview) => interview.id === Number(id),
  );

// Get interview by job application ID
export const getInterviewByApplicant = (applicationId) =>
  interviews.find(
    (interview) =>
      interview.job_application_id === Number(applicationId),
  );

// Create or reschedule an interview
export const saveInterview = (interviewData) => {
  const existingInterview = getInterviewByApplicant(
    interviewData.job_application_id,
  );

  // Preserve the existing interview ID when rescheduling.
  const newInterview = {
    id: existingInterview?.id ?? Date.now(),
    ...interviewData,
  };

  if (existingInterview) {
    interviews = interviews.map((interview) =>
      interview.id === existingInterview.id
        ? newInterview
        : interview,
    );
  } else {
    interviews = [...interviews, newInterview];
  }

  return newInterview;
};

// Update interview
export const updateInterview = (id, updates) => {
  interviews = interviews.map((interview) =>
    interview.id === Number(id)
      ? { ...interview, ...updates }
      : interview,
  );

  return getInterviewById(id);
};

// Delete interview
export const deleteInterview = (id) => {
  interviews = interviews.filter(
    (interview) => interview.id !== Number(id),
  );
};
