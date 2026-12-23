import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

/**
 * Helper to unwrap standard backend response arrays.
 * Handles:
 * - response.data.data.items
 * - response.data.data.jobs / response.data.data.applications
 * - response.data.data (if array)
 * - response.data.items / response.data.jobs
 * - response.data (if array)
 */
function extractArray(response) {
  if (!response) return [];
  const payload = response.data;
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.jobs)) return payload.data.jobs;
  if (Array.isArray(payload?.data?.applications)) return payload.data.applications;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.jobs)) return payload.jobs;
  if (Array.isArray(payload?.applications)) return payload.applications;
  return [];
}

export const projectService = {
  getJobs: async (params = {}) => {
    try {
      const response = await axiosInstance.get(API_PATHS.JOBS.GET_JOBS, {
        params: { status: "posted", ...params },
      });
      return extractArray(response);
    } catch (error) {
      console.warn("Live jobs endpoint error:", error.message);
      throw error;
    }
  },

  getMyJobs: async (params = {}) => {
    try {
      const response = await axiosInstance.get(API_PATHS.JOBS.GET_MY_JOBS, {
        params,
      });
      return extractArray(response);
    } catch (error) {
      console.warn("Live user contracted jobs endpoint error:", error.message);
      throw error;
    }
  },

  getApplications: async (params = {}) => {
    try {
      const response = await axiosInstance.get(
        API_PATHS.APPLICATIONS.GET_APPLICATIONS,
        { params }
      );
      return extractArray(response);
    } catch (error) {
      console.warn("Live applications endpoint error:", error.message);
      throw error;
    }
  },

  applyForJob: async (jobId, bidAmount, coverLetter = "", estimatedDeliveryDays = 7) => {
    try {
      const response = await axiosInstance.post(
        API_PATHS.APPLICATIONS.ADD_APPLICATION,
        {
          jobId,
          bidAmount,
          coverLetter,
          estimatedDeliveryDays,
        }
      );
      return response.data;
    } catch (error) {
      console.warn("Error submitting application:", error.message);
      throw error;
    }
  },

  getAssignmentById: async (assignmentId) => {
    const response = await axiosInstance.get(
      API_PATHS.ASSIGNMENTS.GET_ASSIGNMENT_BY_ID(encodeURIComponent(assignmentId))
    );
    return response.data?.data ?? response.data;
  },

  acceptInvitation: async (assignmentId) => {
    const response = await axiosInstance.patch(
      API_PATHS.ASSIGNMENTS.ACCEPT_INVITATION(assignmentId),
      {}
    );
    return response.data?.data ?? response.data;
  },

  declineInvitation: async (assignmentId) => {
    const response = await axiosInstance.patch(
      API_PATHS.ASSIGNMENTS.DECLINE_INVITATION(assignmentId),
      {}
    );
    return response.data?.data ?? response.data;
  },

  submitAssignment: async (assignmentId) => {
    const response = await axiosInstance.patch(
      API_PATHS.ASSIGNMENTS.SUBMIT_ASSIGNMENT(assignmentId),
      {}
    );
    return response.data?.data ?? response.data;
  },

  cancelAssignment: async (assignmentId) => {
    const response = await axiosInstance.patch(
      API_PATHS.ASSIGNMENTS.CANCEL_ASSIGNMENT(assignmentId),
      {}
    );
    return response.data?.data ?? response.data;
  },

  getAssignmentGallery: async (assignmentId) => {
    const response = await axiosInstance.get(API_PATHS.ASSIGNMENTS.GALLERY(assignmentId));
    const data = response.data?.data ?? response.data;
    return data?.gallery ?? data?.items ?? (Array.isArray(data) ? data : []);
  },

  uploadAssignmentGalleryFile: async (assignmentId, file) => {
    const formData = new FormData();
    formData.append("files", file);
    formData.append("stage", "progress");
    formData.append("caption", file.name);
    const response = await axiosInstance.post(
      API_PATHS.ASSIGNMENTS.GALLERY(assignmentId),
      formData,
      { headers: { "Content-Type": "multipart/form-data" } }
    );
    const data = response.data?.data ?? response.data;
    const uploaded = Array.isArray(data?.uploaded) ? data.uploaded[0] : data?.uploaded;
    const galleryItem = Array.isArray(data?.gallery) ? data.gallery[0] : data?.gallery;
    return uploaded ?? galleryItem ?? data;
  },
};
