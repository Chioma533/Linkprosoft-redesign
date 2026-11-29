import { Clock, DollarSign, Info, Landmark, Percent, Save, Sliders, Star } from "lucide-react";

const AdminSettingsForms = ({ values, onChange, onSave, isLoading, isSaving }) => {
  const field = (name, value, options = {}) => (
    <input
      type="number"
      value={value}
      onChange={(event) => onChange(name, Number(event.target.value))}
      {...options}
      className={options.className || "w-full px-3 py-2 border border-gray-200 focus:border-[#016EA6] rounded-xl text-xs outline-none bg-white font-bold text-gray-800"}
    />
  );

  return (
    <div className="lg:col-span-2 space-y-6">
      <section className="bg-white border border-gray-150 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-sky-50 text-[#016EA6] rounded-xl"><Sliders className="w-4 h-4" /></div>
            <div><h3 className="text-sm font-bold text-gray-900">Verification & Badge Maintenance Thresholds</h3><p className="text-[11px] text-gray-500">Configure eligibility metrics and subscription maintenance policies</p></div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sky-50 text-[#016EA6] border border-sky-150">Configurable</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="block text-xs font-bold text-gray-600">Min. Average Rating<div className="relative mt-1.5">{field("minRating", values.minRating, { step: "0.1", min: "1", max: "5", className: "w-full pl-3 pr-8 py-2 border border-gray-200 focus:border-[#016EA6] rounded-xl text-xs outline-none bg-white font-bold text-gray-800" })}<Star className="w-3.5 h-3.5 text-amber-500 fill-current absolute right-3 top-1/2 -translate-y-1/2" /></div><span className="text-[10px] text-gray-400 block mt-1">Required for Pathway 2</span></label>
          <label className="block text-xs font-bold text-gray-600">Min. Completed Jobs<div className="mt-1.5">{field("minJobs", values.minJobs, { min: "1" })}</div><span className="text-[10px] text-gray-400 block mt-1">Successful contracts</span></label>
          <label className="block text-xs font-bold text-gray-600">Min. Genuine Reviews<div className="mt-1.5">{field("minReviews", values.minReviews, { min: "1" })}</div><span className="text-[10px] text-gray-400 block mt-1">Independent clients</span></label>
        </div>
        <div className="pt-2 border-t border-gray-100 space-y-2.5">
          {[
            ["Fraud & Self-Rating Detection Filter", "fraudProtection"],
            ["Enforce Subscription Maintenance for Professional Blue Badge", "enforceProSubscription"],
            ["Enforce Subscription Maintenance for Company Gold Badge", "enforceCompanySubscription"],
          ].map(([label, key]) => <label key={key} className="flex items-center justify-between text-xs font-semibold text-gray-700 cursor-pointer"><span>{label}</span><input type="checkbox" checked={values[key]} onChange={(event) => onChange(key, event.target.checked)} className="rounded border-gray-300 text-[#016EA6] focus:ring-[#016EA6]" /></label>)}
          <div className="flex items-center justify-between text-xs font-semibold text-gray-700 bg-gray-50/70 p-2.5 rounded-xl border border-gray-150"><span className="flex items-center gap-1.5"><Landmark className="w-3.5 h-3.5 text-[#73777D]" />Government Agency Verification Policy</span><span className="text-[10px] font-bold text-[#73777D] bg-white px-2 py-0.5 rounded border border-gray-200">Institutionally Validated (Exempt from Subscriptions)</span></div>
        </div>
      </section>

      <section className="bg-white border border-gray-100 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-50 pb-4 mb-4">Fee Structure</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-bold text-gray-500">Platform Commission Fee (%)<div className="relative mt-2">{field("commissionRate", values.commissionRate, { className: "w-full pl-3 pr-10 py-2.5 border border-gray-200 focus:border-[#016EA6] rounded-xl text-xs outline-none bg-white font-bold text-gray-800" })}<Percent className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" /></div><span className="text-[10px] text-gray-400 block mt-1.5 font-medium">Charged on every completed contract release.</span></label>
          <label className="block text-xs font-bold text-gray-500">Minimum Wallet Payout ($)<div className="relative mt-2">{field("payoutMin", values.payoutMin, { className: "w-full pl-8 pr-3 py-2.5 border border-gray-200 focus:border-[#016EA6] rounded-xl text-xs outline-none bg-white font-bold text-gray-800" })}<DollarSign className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" /></div><span className="text-[10px] text-gray-400 block mt-1.5 font-medium">Minimum threshold required to request withdrawal.</span></label>
        </div>
      </section>

      <section className="bg-white border border-gray-100 rounded-2xl p-5">
        <h3 className="text-sm font-bold text-gray-900 border-b border-gray-50 pb-4 mb-4">Security Parameters</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block text-xs font-bold text-gray-500">Admin Session Auto-Expiry (Hours)<div className="relative mt-2">{field("sessionExpiry", values.sessionExpiry, { className: "w-full pl-3 pr-10 py-2.5 border border-gray-200 focus:border-[#016EA6] rounded-xl text-xs outline-none bg-white font-bold text-gray-800" })}<Clock className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2" /></div><span className="text-[10px] text-gray-400 block mt-1.5 font-medium">Force logout inactive administrators after time limit.</span></label>
          <div className="flex flex-col justify-end"><button onClick={onSave} disabled={isLoading || isSaving} className="w-full py-2.5 bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-2 cursor-pointer shadow-xs disabled:cursor-not-allowed disabled:opacity-60"><Save className="w-4 h-4" />{isSaving ? "Saving..." : "Save Global Configuration"}</button></div>
        </div>
        <div className="flex gap-2.5 p-3 bg-blue-50/50 rounded-xl text-[10px] text-[#016EA6] font-semibold leading-relaxed mt-5"><Info className="w-4 h-4 shrink-0 mt-0.5" /><span>Saving updates will audit-log your admin reference ID and immediately apply these parameters across verification evaluators and live platform modules.</span></div>
      </section>
    </div>
  );
};

export default AdminSettingsForms;
