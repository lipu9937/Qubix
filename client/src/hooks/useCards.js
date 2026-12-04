import useFetch from "./useFetch";

// Cards managed in the admin dashboard. Returns [] while loading or when the admin deleted them all.
export default function useCards(endpoint) {
  const { data } = useFetch(endpoint);
  return Array.isArray(data) ? data : [];
}
