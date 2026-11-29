import { FiStar, FiZap } from "react-icons/fi";

const MatchedProfessionals = ({ candidates, isLoading, invitingId, onInvite }) => (
  <section className="bg-white p-6 rounded-3xl border border-gray-100/50 shadow-sm space-y-4">
    <div className="flex items-center justify-between"><div><h3 className="text-base font-bold text-gray-900 flex items-center gap-2"><FiZap className="w-4 h-4 text-[#016EA6]" /><span>Skill-Matched Professionals</span></h3><p className="text-xs text-gray-400">Ranked by skill compatibility, rating, availability, and response performance.</p></div><span className="text-xs font-bold text-[#016EA6] bg-sky-50 px-3 py-1 rounded-full">{candidates.length} Candidates Found</span></div>
    {isLoading ? <div className="py-10 text-center text-xs text-gray-400">Loading matched professionals...</div> : candidates.length ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">{candidates.map((candidate) => {
      const name = candidate.user?.firstName && candidate.user?.lastName ? `${candidate.user.firstName} ${candidate.user.lastName}` : candidate.name || "Professional";
      const score = candidate.matchResult?.totalScore ?? 85;
      const tier = candidate.matchResult?.matchTier ?? "Strong Match";
      const candidateId = candidate.id || candidate.userId;
      const isInviting = invitingId === candidateId;
      return <article key={candidateId} className="p-4 rounded-2xl border border-gray-100 hover:border-[#016EA6] bg-gray-50/50 transition-all flex flex-col justify-between">
        <div className="space-y-3"><div className="flex items-start justify-between gap-2"><div className="flex items-center gap-3"><div className="w-10 h-10 rounded-full bg-[#016EA6]/10 text-[#016EA6] flex items-center justify-center font-bold text-sm shrink-0">{name.charAt(0)}</div><div><h4 className="text-xs font-bold text-gray-900">{name}</h4><span className="text-[10px] text-gray-500 font-medium block">{candidate.profession || "Specialist"}</span></div></div>
          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${score >= 80 ? "bg-emerald-50 text-emerald-700" : score >= 65 ? "bg-sky-50 text-[#016EA6]" : "bg-gray-100 text-gray-600"}`}>{score}% {tier}</span></div>
          <div className="flex items-center gap-3 text-[10px] text-gray-500"><span className="flex items-center gap-1 text-amber-500 font-bold"><FiStar className="w-3 h-3 fill-current" />{candidate.avgRating || candidate.rating || "4.8"}</span><span>•</span><span>{candidate.hourlyRate ? `₦${Number(candidate.hourlyRate).toLocaleString()}/hr` : "Hourly"}</span>{candidate.user?.location && <><span>•</span><span className="truncate max-w-[100px]">{candidate.user.location}</span></>}</div>
          {candidate.bio && <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">{candidate.bio}</p>}
        </div>
        <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between"><span className="text-[10px] text-gray-400 capitalize font-medium">Status: {candidate.availabilityStatus || "Available"}</span><button onClick={() => onInvite(candidate)} disabled={isInviting} className="px-3.5 py-1.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-full text-xs font-bold transition-all cursor-pointer disabled:opacity-50">{isInviting ? "Inviting..." : "Invite to Job"}</button></div>
      </article>;
    })}</div> : <div className="py-8 text-center bg-gray-50 rounded-2xl"><p className="text-xs text-gray-400">No matching professionals found for this skill yet.</p></div>}
  </section>
);

export default MatchedProfessionals;
