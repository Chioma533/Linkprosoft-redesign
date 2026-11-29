import React from "react";
import { FiCheck, FiStar } from "react-icons/fi";
import { formatPaymentCurrency } from "../paymentFormatting";

export const ProgressSteps = ({ paymentStarted = false, escrowFunded = false }) => {
  const steps = [
    { label: "Job posted", done: true },
    { label: "Offers received", done: true },
    { label: "Payment submitted", done: paymentStarted },
    { label: "Work in progress", done: escrowFunded },
  ];
  return <div className="flex items-start rounded-2xl bg-white px-6 py-6">{steps.map(({ label, done }, index) => <React.Fragment key={label}>
    <div className="flex flex-1 flex-col items-center gap-1.5 text-center"><span className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] ${done ? "bg-[#016EA6] text-white" : "bg-[#e2eef3] text-[#b0c9d4]"}`}>{done && <FiCheck className="h-3 w-3" strokeWidth={3} />}</span><span className="whitespace-nowrap text-[0.68rem] text-[#404040]">{label}</span></div>
    {index < steps.length - 1 && <span className={`mt-2.5 h-px flex-1 ${index < steps.filter((step) => step.done).length - 1 ? "bg-[#016EA6]" : "bg-[#d9e8ee]"}`} />}
  </React.Fragment>)}</div>;
};

export const EscrowBanner = () => <div className="flex items-center gap-5 rounded-2xl bg-[#e8f4fb] px-6 py-4">
  <img src="/secure_wallet_illustration.png" alt="Escrow wallet illustration" className="h-[60px] w-[60px] shrink-0 object-contain" />
  <div className="min-w-0 flex-1"><p className="text-[0.9rem] font-medium text-[#1c1c1c]">What is Escrow Wallet?</p><p className="mt-0.5 max-w-[440px] text-[0.72rem] leading-[1.5] text-[#404040]">An escrow wallet is a secure account where money is temporarily held by the platform until both parties fulfill the agreed terms of a transaction.</p></div>
  <button type="button" className="hidden shrink-0 rounded-full bg-white px-5 py-2 text-[0.72rem] font-medium text-[#016EA6] transition hover:bg-[#f0f8fd] sm:block">Learn more</button>
</div>;

export const JobSummaryCard = ({ job }) => <article className="overflow-hidden rounded-2xl border border-[#e9ebec] bg-white">
  <div className="p-4"><div className="flex items-center gap-3"><img src="/professional_avatar.png" alt="Employer" className="h-10 w-10 rounded-full object-cover" /><div><h3 className="text-[0.93rem] font-semibold text-[#1a1a1a]">{job.title || "Job Request"}</h3><p className="text-[0.68rem] text-[#016EA6]">{job.createdAt ? "Active request" : "Posted recently"}</p></div></div><p className="mt-3 line-clamp-4 text-[0.71rem] leading-[1.5] text-[#666]">{job.description || "Custom job requirements."}</p></div>
  <div className="flex items-center justify-between border-t border-[#f0f2f3] px-4 py-2.5"><span className="text-[0.93rem] font-medium text-[#1e1e1e]">{formatPaymentCurrency(job.budget || 0)}</span><span className="text-[0.68rem] text-[#6b6b6b]">Job Posted</span></div>
</article>;

export const AcceptedOfferCard = ({ offer }) => {
  const ratingCount = Math.min(Math.max(Number(offer.rating || 5), 1), 5);
  const reviewCount = offer.reviews || offer.reviewCount || 12;
  return <article className="overflow-hidden rounded-2xl border border-[#e9ebec] bg-white">
    <div className="p-4"><div className="flex items-center justify-between gap-2"><div className="flex items-center gap-3"><img src="/professional_avatar.png" alt={offer.name || "Specialist"} className="h-10 w-10 rounded-full object-cover" /><div><h3 className="text-[0.93rem] font-semibold text-[#1a1a1a]">{offer.name || "Specialist"}</h3><p className="text-[0.68rem] text-[#016EA6]">{offer.role || "Professional"}</p></div></div><span className="flex items-center gap-1 rounded-full bg-[#eaf5fb] px-2.5 py-1 text-[0.62rem] font-medium text-[#016EA6]">Verified <span className="text-[#f4b942]">★</span></span></div>
      <div className="mt-3 flex items-center gap-0.5 text-[#f4b942]">{Array.from({ length: ratingCount }, (_, index) => <FiStar key={index} className="h-3.5 w-3.5 fill-current" />)}<span className="ml-1.5 text-[0.68rem] text-[#555]">({reviewCount} reviews)</span></div>
      <p className="mt-2.5 line-clamp-3 text-[0.71rem] leading-[1.5] text-[#666]">{offer.summary || offer.coverLetter || "Hello, I can handle this project successfully and deliver top quality workmanship."}</p>
    </div>
    <div className="flex items-center justify-between border-t border-[#f0f2f3] px-4 py-2.5"><span className="text-[0.93rem] font-medium text-[#1e1e1e]">{formatPaymentCurrency(offer.numericPrice || offer.price)}</span><span className="text-[0.68rem] text-[#6b6b6b]">Offer Accepted</span></div>
  </article>;
};
