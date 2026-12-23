import CaseIcon from "../../../components/icons/CaseIcon.jsx";
import { useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronLeft, FiChevronRight, FiCreditCard, FiFileText, FiHome, FiMenu, FiSearch, FiX } from "react-icons/fi";
import ThemeSwitcher from "../../../components/common/ThemeSwitcher";
import Logo from "../../../assets/images/linkprosoft-logo.webp";

export const PublicProfessionalPagination = ({ currentPage, totalPages, onPageChange }) => {
  const pages = [];
  if (totalPages <= 5) {
    for (let page = 1; page <= totalPages; page++) pages.push(page);
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push("...");
    for (let page = Math.max(2, currentPage - 1); page <= Math.min(totalPages - 1, currentPage + 1); page++) pages.push(page);
    if (currentPage < totalPages - 2) pages.push("...");
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
      <span className="text-xs text-gray-500 font-medium"><span className="sm:hidden text-gray-700 font-semibold">Page {currentPage} of {totalPages}</span><span className="hidden sm:inline">Showing page {currentPage} of {totalPages} pages</span></span>
      <div className="flex items-center gap-1.5">
        <button id="public-job-pagination-prev-btn" onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="w-8 h-8 rounded-full border border-gray-100 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all cursor-pointer"><FiChevronLeft className="w-3.5 h-3.5" /></button>
        {pages.map((page, index) => page === "..." ? <span key={`ellipsis-${index}`} className="px-1 text-xs text-gray-400">...</span> : <button key={page} id={`public-job-pagination-page-${page}-btn`} onClick={() => onPageChange(page)} className={`w-8 h-8 rounded-full text-xs font-bold transition-all cursor-pointer ${currentPage === page ? "bg-[#016EA6] text-white shadow-sm" : "border border-gray-100 text-gray-500 hover:bg-gray-50"}`}>{page}</button>)}
        <button id="public-job-pagination-next-btn" onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="w-8 h-8 rounded-full border border-gray-100 text-gray-500 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-all cursor-pointer"><FiChevronRight className="w-3.5 h-3.5" /></button>
      </div>
    </div>
  );
};

export const PublicProfessionalNavbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const links = [{ id: "browse-jobs", label: "Browse Jobs", path: "/professionals" }, { id: "community", label: "Community", path: "/community" }];
  return (
    <nav className="relative w-full bg-white border-b border-gray-100 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div className="flex items-center justify-between h-16">
        <Link to="/professionals" className="hidden md:flex items-center shrink-0 hover:opacity-90 transition-opacity"><img src={Logo} alt="Linkprosoft" className="w-9 h-9 rounded-lg object-cover" /></Link>
        <div className="hidden md:flex items-center gap-4 lg:gap-6">{links.map((link) => <Link key={link.id} to={link.path} id={`public-nav-${link.id}`} className={`text-sm font-semibold tracking-wide transition-colors whitespace-nowrap pb-1 ${link.id === "browse-jobs" ? "text-[#016EA6] border-b-2 border-[#016EA6]" : "text-gray-600 hover:text-[#016EA6]"}`}>{link.label}</Link>)}</div>
        <div className="hidden md:flex items-center gap-3"><ThemeSwitcher /><Link to="/login" id="public-nav-login-btn" className="text-sm font-semibold text-gray-700 hover:text-[#016EA6] transition-colors px-4 py-2 rounded-full hover:bg-gray-50">Sign In</Link><Link to="/signup" id="public-nav-signup-btn" className="text-sm font-bold text-white bg-[#016EA6] hover:bg-[#015a8c] transition-colors px-5 py-2 rounded-full shadow-sm">Get Started</Link></div>
        <div className="flex md:hidden items-center justify-between w-full h-full">
          <div className="flex items-center gap-3"><button id="public-mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-1.5 text-gray-600 hover:text-gray-900 transition-colors rounded-lg hover:bg-gray-50" aria-label="Toggle Menu">{mobileMenuOpen ? <FiX className="w-6 h-6 text-gray-700" /> : <FiMenu className="w-6 h-6 text-gray-700" />}</button><ThemeSwitcher /><h1 className="text-base font-bold text-gray-900 tracking-tight">Browse Jobs</h1></div>
          <div className="flex items-center gap-2"><Link to="/login" id="public-mobile-login-btn" className="text-xs font-semibold text-gray-700 hover:text-[#016EA6] transition-colors px-3 py-1.5 rounded-full border border-gray-200 hover:border-[#016EA6]/40">Sign In</Link><Link to="/signup" id="public-mobile-signup-btn" className="text-xs font-bold text-white bg-[#016EA6] hover:bg-[#015a8c] transition-colors px-3 py-1.5 rounded-full">Get Started</Link></div>
        </div>
      </div></div>
      {mobileMenuOpen && <div className="md:hidden absolute left-0 right-0 top-full z-50 bg-white border-t border-gray-100 shadow-lg flex flex-col p-6 gap-4">{links.map((link) => <Link key={link.id} to={link.path} onClick={() => setMobileMenuOpen(false)} className={`text-base font-medium hover:text-[#016EA6] transition-colors ${link.id === "browse-jobs" ? "text-[#016EA6]" : "text-gray-700"}`}>{link.label}</Link>)}<div className="h-px bg-gray-100 my-1" /><div className="flex flex-col gap-3"><Link to="/login" onClick={() => setMobileMenuOpen(false)} className="text-sm font-semibold text-center text-gray-700 border border-gray-200 rounded-full py-2.5 hover:text-[#016EA6] hover:border-[#016EA6]/40 transition-colors">Sign In</Link><Link to="/signup" onClick={() => setMobileMenuOpen(false)} className="text-sm font-bold text-center text-white bg-[#016EA6] hover:bg-[#015a8c] rounded-full py-2.5 transition-colors">Get Started</Link></div></div>}
    </nav>
  );
};

export const PublicProfessionalBottomNav = () => {
  const items = [
    { id: "overview", label: "Overview", icon: FiHome, path: "/login" },
    { id: "browse-jobs", label: "Browse jobs", icon: FiSearch, path: "/professionals" },
    { id: "my-jobs", label: "My Jobs", icon: CaseIcon, path: "/login" },
    { id: "applications", label: "Applications", icon: FiFileText, path: "/login" },
    { id: "wallet", label: "Wallet", icon: FiCreditCard, path: "/login" },
  ];
  return <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-100 shadow-lg md:hidden"><nav className="flex items-center justify-around py-2 px-2 max-w-md mx-auto">{items.map((item) => { const Icon = item.icon; const active = item.id === "browse-jobs"; return <Link key={item.id} to={item.path} id={`public-mobile-bottom-nav-${item.id}`} className={`flex flex-col items-center justify-center flex-1 py-1 px-1 transition-all duration-150 cursor-pointer ${active ? "text-[#016EA6] font-semibold" : "text-gray-400 hover:text-gray-600 font-normal"}`}><Icon className={`w-5 h-5 transition-transform duration-150 ${active ? "scale-110 text-[#016EA6]" : "text-gray-400"}`} /><span className="text-[10px] mt-1 tracking-tight truncate max-w-full">{item.label}</span></Link>; })}</nav><div className="pb-1 pt-0.5 flex justify-center"><div className="w-32 h-1 bg-gray-900/80 rounded-full" /></div></div>;
};
