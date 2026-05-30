import { useState, useEffect, useCallback } from "react";
import api from "../utils/api";

/* ── useLiveClock ──────────────────────────────────────────────── */
export function useLiveClock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

/* ── useStudents ───────────────────────────────────────────────── */
export function useStudents(params = {}) {
  const [students, setStudents] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [total,    setTotal]    = useState(0);

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/students", { params: { ...params, ...overrides } });
      setStudents(data.students);
      setTotal(data.total);
    } catch (e) {
      setError(e.response?.data?.message || "Failed to fetch students");
    } finally {
      setLoading(false);
    }
  }, []);  // eslint-disable-line

  useEffect(() => { fetch(); }, []);

  return { students, loading, error, total, refetch: fetch };
}

/* ── useAttendance ─────────────────────────────────────────────── */
export function useAttendance(params = {}) {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(false);

  const fetch = useCallback(async (overrides = {}) => {
    setLoading(true);
    try {
      const { data } = await api.get("/attendance", { params: { ...params, ...overrides } });
      setLogs(data.logs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, []);
  return { logs, loading, refetch: fetch };
}

/* ── useDashboard ──────────────────────────────────────────────── */
export function useDashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/dashboard/stats")
      .then(({ data }) => setStats(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading };
}

/* ── useToast ──────────────────────────────────────────────────── */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const show = (msg, type = "info") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 3500);
  };

  return { toasts, show };
}
