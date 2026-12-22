import CaseIcon from "../../../components/icons/CaseIcon.jsx";
import React, { useEffect, useState } from "react";
import { X, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import axiosInstance from "../../../utils/axiosInstance";
import { API_PATHS } from "../../../utils/apiPaths";
import { jobService } from "../../../api/services/jobService";
import { useDashboardStore } from "../../../store/dashboardStore";

const extractEmployerJobs = (response) => {
  const payload = response?.data ?? response;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const InviteToProjectModal = ({ isOpen, onClose, professional, professionalName }) => {
  const { setActiveTab } = useDashboardStore();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState("");
  const [budget, setBudget] = useState("");
  const [isLoadingJobs, setIsLoadingJobs] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    let cancelled = false;

    const loadJobs = async () => {
      setIsLoadingJobs(true);
      setLoadError("");
      try {
        const res = await jobService.getMyEmployerJobs({ limit: 50 });
        if (cancelled) return;
        const allJobs = extractEmployerJobs(res);
        const openJobs = allJobs.filter(
          (job) => !job.status || ["posted", "open", "pending_payment"].includes(String(job.status).toLowerCase())
        );
        setJobs(openJobs);
        if (openJobs.length > 0) {
          const first = openJobs[0];
          setSelectedJobId(String(first.id));
          const initialBudget = Number(first.budget);
          setBudget(Number.isFinite(initialBudget) && initialBudget > 0 ? String(initialBudget) : "");
        } else {
          setSelectedJobId("");
          setBudget("");
        }
      } catch (err) {
        if (cancelled) return;
        setLoadError(err?.response?.data?.message || "Failed to load your posted jobs.");
      } finally {
        if (!cancelled) setIsLoadingJobs(false);
      }
    };

    loadJobs();
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleJobChange = (event) => {
    const nextId = event.target.value;
    setSelectedJobId(nextId);
    const chosen = jobs.find((job) => String(job.id) === String(nextId));
    const nextBudget = Number(chosen?.budget);
    setBudget(Number.isFinite(nextBudget) && nextBudget > 0 ? String(nextBudget) : "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const professionalId = professional?.id;
    if (!professionalId) {
      toast.error("Unable to identify this professional profile.");
      return;
    }
    if (!selectedJobId) {
      toast.error("Please select a job to invite this professional to.");
      return;
    }

    const parsedBudget = Number(budget);
    const payload = {
      jobId: selectedJobId,
      professionalId,
      ...(Number.isFinite(parsedBudget) && parsedBudget > 0
        ? { acceptedBudget: parsedBudget }
        : {}),
    };

    setIsSubmitting(true);
    try {
      await axiosInstance.post(API_PATHS.ASSIGNMENTS.CREATE_ASSIGNMENT, payload);
      toast.success(`Invitation sent to ${professionalName}!`);
      onClose();
    } catch (err) {
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to send invitation. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="invite-modal-title"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl relative space-y-5">
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close invite modal"
          className="absolute right-5 top-5 p-2 text-gray-400 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 pr-8">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#EBF3FA] text-[#016EA6]">
            <CaseIcon className="w-5 h-5" />
          </div>
          <div>
            <h3 id="invite-modal-title" className="text-base font-bold text-gray-900 leading-snug">
              Invite {professionalName}
            </h3>
            <p className="text-xs text-gray-500">
              Select a job posting to send a direct invitation notification.
            </p>
          </div>
        </div>

        {isLoadingJobs ? (
          <div className="py-10 flex flex-col items-center justify-center gap-2 text-gray-500">
            <Loader2 className="w-6 h-6 animate-spin text-[#016EA6]" />
            <span className="text-xs font-medium">Loading your open jobs…</span>
          </div>
        ) : loadError ? (
          <div className="rounded-2xl border border-red-100 bg-red-50 p-4 text-xs text-red-700">
            {loadError}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-slate-50 p-5 text-center space-y-3">
            <p className="text-xs text-gray-600">
              You don&apos;t have any open job postings yet. Post a job first to invite{" "}
              <span className="font-semibold text-gray-900">{professionalName}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                onClose();
                setActiveTab("manage-jobs");
              }}
              className="rounded-full bg-[#016EA6] hover:bg-[#01507B] px-5 py-2 text-xs font-bold text-white cursor-pointer"
            >
              Go to Manage Jobs
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="invite-job-select" className="block text-xs font-bold text-gray-700">
                Select Job Posting
              </label>
              <select
                id="invite-job-select"
                value={selectedJobId}
                onChange={handleJobChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-[#016EA6]"
              >
                {jobs.map((job) => (
                  <option key={job.id} value={String(job.id)}>
                    {job.title}
                    {job.budget ? ` — ₦${Number(job.budget).toLocaleString()}` : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="invite-budget-input" className="block text-xs font-bold text-gray-700">
                Offered Budget (NGN, optional)
              </label>
              <input
                id="invite-budget-input"
                type="number"
                min="1"
                step="any"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder="Leave blank to use job budget"
                className="w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 text-xs font-medium text-gray-800 outline-none focus:border-[#016EA6]"
              />
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="flex-1 rounded-full border border-gray-200 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 rounded-full bg-[#016EA6] hover:bg-[#01507B] py-2.5 text-xs font-bold text-white cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? "Sending…" : "Send Invitation"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default InviteToProjectModal;
