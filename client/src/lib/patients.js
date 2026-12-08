import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api, { errMsg } from "./api";

export const fullName = (p) => `${p.firstName ?? ""} ${p.lastName ?? ""}`.trim();
export const when = (d) => (d ? new Date(d).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }) : "");

// Patients the signed-in user can see (the server filters therapists to their own cases).
export function usePatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const fetchAll = useCallback(() => api.get("/patients").then((r) => setPatients(r.data))
    .catch((e) => toast.error(errMsg(e, "Could not load patients")))
    .finally(() => setLoading(false)), []);
  useEffect(() => { fetchAll(); }, [fetchAll]);
  const load = () => { setLoading(true); fetchAll(); };
  return { patients, loading, load };
}
