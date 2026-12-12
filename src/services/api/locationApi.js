
import axiosClient from "../axios";

export async function getCountries() {
  const response = await axiosClient.get("/v1/locations/countries");
  return response.data ?? [];
}

export async function getStates(countryId) {
  const response = await axiosClient.get(
    `/v1/locations/states/${countryId}`
  );
  return response.data ?? [];
}

export async function getDistricts(stateId) {
  const response = await axiosClient.get(
    `/v1/locations/districts/${stateId}`
  );
  return response.data ?? [];
}

export async function getTownships(districtId) {
  const response = await axiosClient.get(
    `/v1/locations/townships/${districtId}`
  );
  return response.data ?? [];
}

export async function getWards(townshipId) {
  const response = await axiosClient.get(
    `/v1/locations/wards/${townshipId}`
  );
  return response.data ?? [];
}
