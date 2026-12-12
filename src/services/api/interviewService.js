import axiosClient from "../axios";

export const getMyInterviews = async () => {
  return await axiosClient.get("/v1/candidate/interviews");
};