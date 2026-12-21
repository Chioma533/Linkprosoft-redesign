import { ArrowUpRight, ChevronDown, Eye, Loader2, Search, Users } from "lucide-react";
import { formatStatusLabel } from "../../../../utils/status";

const FinanceEscrowPanel = ({ stats, records, isLoading, searchQuery, onSearchChange }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {stats.map((card) => {
        const Icon = card.icon || Users;
        return <div key={card.id} className={`${card.bgColor || "bg-white"} rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between border-none shadow-xs`}>
          <div className="flex items-center justify-between gap-2"><span className={`text-xs sm:text-[13px] font-medium tracking-tight ${card.bgColor ? "text-rose-700" : "text-gray-500"}`}>{card.title}</span><div className="p-1"><Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${card.iconColor} stroke-[1.8]`} /></div></div>
          <div className="mt-3 mb-2"><span className={`text-2xl sm:text-[28px] font-bold tracking-tight block leading-none ${card.bgColor ? "text-rose-950" : "text-gray-900"}`}>{card.value}</span></div>
          <div className="mt-1 flex items-center gap-1 text-xs font-semibold text-emerald-500"><ArrowUpRight className="w-3.5 h-3.5 stroke-[2.5]" /><span>{card.trend}</span></div>
        </div>;
      })}
    </div>
    <div className="bg-white rounded-3xl p-5 sm:p-7 mt-6 shadow-xs border-none">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">Escrow Transactions</h3>
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="relative flex-1 sm:flex-initial"><Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" /><input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search ID, User Job" className="pl-9 pr-4 py-2 bg-gray-50/90 focus:bg-gray-100/80 rounded-full text-xs font-medium text-gray-700 outline-none border-none w-full sm:w-56 transition-all placeholder:text-gray-400" /></div>
          <div className="relative"><select className="px-4 py-2 pr-8 bg-gray-50/90 hover:bg-gray-100/80 rounded-full text-xs font-semibold text-gray-600 border-none outline-none appearance-none cursor-pointer"><option>All Status</option><option>Held</option></select><ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" /></div>
          <button className="bg-[#016EA6] hover:bg-[#015582] text-white font-bold text-xs px-4.5 py-2 rounded-full cursor-pointer transition-all border-none">Apply filter</button>
        </div>
      </div>
      <div className="hidden md:block overflow-x-auto"><table className="w-full text-left border-none">
        <thead><tr className="border-none text-xs font-semibold text-gray-400"><th className="py-3.5 px-3">ESC ID</th><th className="py-3.5 px-3">Job</th><th className="py-3.5 px-3">Client</th><th className="py-3.5 px-3">Professional</th><th className="py-3.5 px-3">Amount</th><th className="py-3.5 px-3">Date funded</th><th className="py-3.5 px-3">Status</th><th className="py-3.5 px-3 text-right">View</th></tr></thead>
        <tbody className="border-none">{isLoading ? <tr><td colSpan="8" className="text-center py-12 text-gray-400 text-xs font-medium"><div className="flex items-center justify-center gap-2"><Loader2 className="w-5 h-5 animate-spin text-[#016EA6]" /><span>Loading escrow transactions...</span></div></td></tr> : records.length === 0 ? <tr><td colSpan="8" className="text-center py-12 text-gray-400 text-xs font-medium">No escrow records found.</td></tr> : records.map((item, index) => <tr key={index} className="admin-hover-row admin-transaction-row border-none hover:bg-gray-50/70 rounded-2xl transition-colors group cursor-pointer"><td className="py-3.5 px-3 text-xs sm:text-sm font-bold text-gray-800">{item.id}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{item.job}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{item.client}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-700">{item.professional}</td><td className="py-3.5 px-3 text-xs sm:text-sm font-extrabold text-gray-900">{item.amount}</td><td className="py-3.5 px-3 text-xs font-semibold text-gray-600">{item.date}</td><td className="py-3.5 px-3"><span className="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-[#FFF4E5] text-[#FF9800]">{formatStatusLabel(item.status)}</span></td><td className="py-3.5 px-3 text-right"><button className="p-1.5 text-gray-400 hover:text-[#016EA6] rounded-lg transition-colors cursor-pointer border-none"><Eye className="w-4 h-4" /></button></td></tr>)}</tbody>
      </table></div>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 pt-2 border-none"><span className="text-xs font-medium text-gray-500">Showing page 1 of 5 pages</span><div className="flex items-center gap-1.5"><button className="w-6 h-6 rounded bg-[#1E1B4B] text-white font-bold text-xs flex items-center justify-center border-none">1</button><button className="w-6 h-6 rounded text-gray-500 font-semibold text-xs flex items-center justify-center border-none">2</button><button className="w-6 h-6 rounded text-gray-500 font-semibold text-xs flex items-center justify-center border-none">3</button><span className="text-xs text-gray-400 px-1">...</span><button className="w-6 h-6 rounded text-gray-500 font-semibold text-xs flex items-center justify-center border-none">5</button></div></div>
    </div>
  </div>
);

export default FinanceEscrowPanel;
