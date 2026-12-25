import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";
import { profileService } from "./profileService";
import mediaService from "./mediaService";

const dataOf = (response) => response.data?.data ?? response.data;
const getAvatarUrl = (...sources) => {
  for (const source of sources) {
    const url =
      source?.avatarUrl ||
      source?.avatar_url ||
      source?.avatar ||
      source?.profileImage ||
      source?.profile_image ||
      source?.profilePicture ||
      source?.profile_picture ||
      source?.user?.avatarUrl ||
      source?.user?.avatar_url ||
      source?.user?.avatar ||
      source?.profile?.avatarUrl ||
      source?.profile?.avatar_url ||
      source?.profile?.avatar;
    if (typeof url === "string" && url.trim()) return url;
  }
  return null;
};

export const messagingService = {
  async createThread(participantId) {
    return dataOf(await axiosInstance.post(API_PATHS.MESSAGING.THREADS, { participantId }));
  },
  async createThreadForPublicProfile(slug) {
    return dataOf(await axiosInstance.post(API_PATHS.MESSAGING.THREADS_BY_PUBLIC_PROFILE(slug)));
  },
  async getThreads() {
    const data = dataOf(await axiosInstance.get(API_PATHS.MESSAGING.THREADS));
    return Array.isArray(data) ? data : data.threads ?? [];
  },
  async getMessages(threadId, page = 1, limit = 20) {
    const data = dataOf(await axiosInstance.get(API_PATHS.MESSAGING.THREAD_MESSAGES(threadId), { params: { page, limit } }));
    return {
      messages: data.items ?? data.messages ?? [],
      total: data.total ?? 0,
      page: data.page ?? page,
      limit: data.limit ?? limit,
      totalPages: data.totalPages ?? 0,
    };
  },
  async sendMessage(threadId, content, mediaIds = [], attachmentUrl = null, attachmentType = null) {
    const payload = { content };
    if (Array.isArray(mediaIds) && mediaIds.length > 0) {
      payload.mediaIds = mediaIds;
    }
    if (attachmentUrl) {
      payload.attachmentUrl = attachmentUrl;
      payload.attachmentType = attachmentType;
    }
    return dataOf(await axiosInstance.post(API_PATHS.MESSAGING.THREAD_MESSAGES(threadId), payload));
  },
  async deleteAttachment(messageId, mediaId) {
    return dataOf(await axiosInstance.delete(`/api/chat/messages/${messageId}/attachments/${mediaId}`));
  },
  async markThreadAsRead(threadId) {
    return dataOf(await axiosInstance.patch(API_PATHS.MESSAGING.THREAD_READ(threadId)));
  },
  async getUserInfo(userId) {
    const userInfo = dataOf(await axiosInstance.get(API_PATHS.MESSAGING.USER_INFO(userId)));
    const profile = await profileService.getProfileByUserId(userId);
    let avatarUrl = getAvatarUrl(userInfo, profile);
    const avatarMediaId =
      userInfo?.avatarMediaId ||
      userInfo?.avatar_media_id ||
      userInfo?.user?.avatarMediaId ||
      userInfo?.user?.avatar_media_id ||
      userInfo?.profile?.avatarMediaId ||
      userInfo?.profile?.avatar_media_id ||
      profile?.avatarMediaId ||
      profile?.avatar_media_id;

    if (!avatarUrl && avatarMediaId) {
      try {
        avatarUrl = await mediaService.getUrl(avatarMediaId);
      } catch (error) {
        console.warn("Failed to load message participant avatar:", error.message);
      }
    }

    return {
      ...profile,
      ...userInfo,
      avatarUrl,
      avatar: avatarUrl,
    };
  },
  async getApprovedContacts(limit = 50) {
    const data = dataOf(await axiosInstance.get(API_PATHS.MESSAGING.APPROVED_CONTACTS, { params: { limit } }));
    return data.contacts ?? data ?? [];
  },
  async acceptMessageRequest(threadId) {
    return dataOf(await axiosInstance.patch(API_PATHS.MESSAGING.ACCEPT_REQUEST(threadId)));
  },
  async declineMessageRequest(threadId) {
    return dataOf(await axiosInstance.patch(API_PATHS.MESSAGING.DECLINE_REQUEST(threadId)));
  },
};
