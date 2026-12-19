import { useState } from "react";
import { toast } from "react-hot-toast";
import { FiMail, FiStar, FiBookmark } from "react-icons/fi";
import VerificationBadge from "../../../components/common/VerificationBadge";
import { useDashboardStore } from "../../../store/dashboardStore";
import { useMessagingStore } from "../../../store/messagingStore";
import InviteToProjectModal from "./InviteToProjectModal";
import {
  formatProfessionalCurrency,
  getProfessionalInitials,
  getProfessionalName,
} from "../../../utils/employerProfessionals";

const ProfessionalBrowseCard = ({ professional, variant = "desktop" }) => {
  const { setActiveTab } = useDashboardStore();
  const { startConversation } = useMessagingStore();
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  const name = getProfessionalName(professional);
  const initials = getProfessionalInitials(name);
  const recipientUserId =
    professional.userId || professional.user_id || professional.user?.id || null;
  const verificationUser = {
    ...professional,
    verification_status:
      professional.isVerified ||
      professional.verification_status ||
      professional.verificationStatus,
    role: professional.role || "professional",
  };

  const handleMessage = async () => {
    if (isStartingChat) return;
    if (!recipientUserId) {
      toast.error("Unable to start a conversation with this professional.");
      return;
    }

    setIsStartingChat(true);
    try {
      await startConversation({
        id: recipientUserId,
        fullName: name,
        role: professional.role || "professional",
        professionalType:
          professional.professionalType || professional.professional_type || null,
        avatar: professional.avatarUrl || professional.avatar || null,
      });
      setActiveTab("messages");
    } catch (error) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Could not start conversation. Please try again."
      );
    } finally {
      setIsStartingChat(false);
    }
  };

  if (variant === "mobile") {
    return (
      <div className="bg-white p-5 rounded-3xl border border-gray-100/50 shadow-sm flex flex-col gap-4 relative">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-[#016EA6]/10 text-[#016EA6] flex items-center justify-center font-extrabold text-sm relative shrink-0">
              {professional.avatarUrl ? (
                <img src={professional.avatarUrl} alt={`${name} avatar`} className="w-full h-full object-cover rounded-full" />
              ) : initials}
              <VerificationBadge user={verificationUser} variant="avatar" size="sm" className="absolute -bottom-1 -right-1" />
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5">
                <h4 className="font-bold text-gray-900 text-sm leading-snug">{name}</h4>
                <VerificationBadge user={verificationUser} size="sm" />
              </div>
              <div className="text-[11px] text-[#016EA6] font-semibold">{professional.profession || professional.role || "Professional"}</div>
              <div className="text-[10px] text-gray-400 font-medium flex items-center gap-1.5">
                <span className="text-amber-500 flex items-center gap-0.5"><FiStar className="w-3 h-3 fill-current" />{professional.rating || "5.0"}</span>
                <span>•</span>
                <span>{professional.successRate || 95}% Success</span>
              </div>
            </div>
          </div>
          <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer shrink-0"><FiBookmark className="w-4 h-4" /></button>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed font-medium line-clamp-3">{professional.bio || professional.description || "No bio provided"}</p>
        <div className="flex items-center justify-between border-t border-gray-50/80 pt-3 mt-1">
          <div>
            <span className="text-[10px] text-gray-400 block font-medium">Starting rate</span>
            <span className="text-sm font-extrabold text-gray-800">{formatProfessionalCurrency(professional.hourlyRate || professional.rate || 10000)}/hr</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleMessage}
              disabled={isStartingChat}
              className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-600 hover:text-gray-900 rounded-full text-xs font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <FiMail className="w-3.5 h-3.5" />
              <span>{isStartingChat ? "Opening…" : "Message"}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsInviteModalOpen(true)}
              className="px-5 py-2 bg-[#EBF3FA] hover:bg-[#016EA6]/10 text-[#016EA6] rounded-full text-xs font-bold transition-all cursor-pointer"
            >
              Invite
            </button>
          </div>
        </div>
        <InviteToProjectModal
          isOpen={isInviteModalOpen}
          onClose={() => setIsInviteModalOpen(false)}
          professional={professional}
          professionalName={name}
        />
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-3xl border border-gray-100/50 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow duration-300">
      <div>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-[#016EA6]/10 text-[#016EA6] flex items-center justify-center font-extrabold text-sm relative shrink-0">
            {professional.avatarUrl ? (
              <img src={professional.avatarUrl} alt={`${name} avatar`} className="w-full h-full object-cover rounded-full" />
            ) : initials}
            <VerificationBadge user={verificationUser} variant="avatar" size="sm" className="absolute -bottom-1 -right-1" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="font-bold text-gray-900 text-sm leading-tight">{name}</h3>
              <VerificationBadge user={verificationUser} size="sm" />
            </div>
            <span className="text-[10px] text-gray-400 font-bold">{professional.profession || professional.role || "Professional"}</span>
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 text-[10px] font-bold text-gray-500">
          <span className="flex items-center gap-1 text-amber-500"><FiStar className="w-3.5 h-3.5 fill-current" /><span>{professional.rating || "5.0"} ({professional.reviewCount || 0} reviews)</span></span>
          <span>•</span>
          <span className="text-emerald-600 font-extrabold">{professional.successRate || 95}% Success</span>
        </div>
        <p className="text-xs text-gray-400 mt-4 leading-relaxed line-clamp-3 font-medium">{professional.bio || professional.description || "No bio provided"}</p>
        <div className="flex flex-wrap gap-1.5 mt-4">
          {professional.skills?.map((skill) => typeof skill === "string" ? skill : skill.name).map((skillName, index) => (
            <span key={`${skillName}-${index}`} className="px-2.5 py-1 bg-slate-50 text-gray-500 rounded-lg text-[9px] font-bold">{skillName}</span>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-50">
        <button
          type="button"
          onClick={handleMessage}
          disabled={isStartingChat}
          className="flex-1 py-2.5 border border-gray-100 hover:bg-gray-50 text-gray-500 hover:text-gray-900 rounded-full text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <FiMail className="w-3.5 h-3.5" />
          <span>{isStartingChat ? "Opening…" : "Message"}</span>
        </button>
        <button
          type="button"
          onClick={() => setIsInviteModalOpen(true)}
          className="flex-1 py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all cursor-pointer shadow-sm text-center"
        >
          Invite to Project
        </button>
      </div>
      <InviteToProjectModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        professional={professional}
        professionalName={name}
      />
    </div>
  );
};

export default ProfessionalBrowseCard;
