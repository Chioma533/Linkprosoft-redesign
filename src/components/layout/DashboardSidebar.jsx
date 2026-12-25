import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  Bell,
  CheckSquare,
  LifeBuoy,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import HomeIcon from "../icons/HomeIcon";
import Message02Icon from "../icons/Message02Icon";
import CaseIcon from "../icons/CaseIcon";
import TieIcon from "../icons/TieIcon";
import WalletIcon from "../icons/WalletIcon";
import ApplicationIcon from "../icons/ApplicationIcon.jsx";
import Logo from "../../assets/images/linkprosoft-logo.webp";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import { useMessagingStore } from "../../store/messagingStore";
import { getDashboardNavigationItems } from "../../constants/dashboardNavigation";
import { searchDashboard } from "../../utils/dashboardNavbarSearch";
import {
  formatUnreadBadgeCount,
  getUnreadNotificationsCount,
} from "../../utils/dashboardNavbar";

const DashboardSidebar = ({ activeTab, onTabChange, isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    messages = [],
    notifications = [],
    unreadCount,
    jobs = [],
    myJobs = [],
    setSelectedJob,
    setGlobalSearchQuery,
  } = useDashboardStore();
  const { threads = [], setActiveThread } = useMessagingStore();
  const [searchQuery, setSearchQuery] = useState("");
  const role = user?.role || "professional";
  const unreadNotificationsCount = getUnreadNotificationsCount(notifications, unreadCount);
  const unreadBadgeText = formatUnreadBadgeCount(unreadNotificationsCount);
  const navigationItems = getDashboardNavigationItems(role);
  const searchableMessages = useMemo(
    () =>
      threads.length > 0
        ? threads.map((thread) => ({
            id: thread.id,
            threadId: thread.id,
            senderName: thread.participant?.fullName || "Conversation",
            lastMessage: thread.lastMessage || "",
          }))
        : messages,
    [threads, messages]
  );
  const searchResults = useMemo(
    () =>
      searchDashboard(
        searchQuery,
        navigationItems,
        myJobs,
        jobs,
        searchableMessages,
        notifications
      ),
    [searchQuery, navigationItems, myJobs, jobs, searchableMessages, notifications]
  );
  const hasSearchResults = Object.values(searchResults).some(
    (results) => results.length > 0
  );

  const menuItems = [
    { id: "notifications", name: "Notifications", icon: Bell, to: "/notifications" },
    {
      id: role === "employer" ? "messages" : "chat",
      name: "Messages",
      icon: Message02Icon,
    },
    { id: "profile", name: "Profile / Account", icon: UserRound },
    { id: "settings", name: "Settings", icon: Settings },
    { id: "help-support", name: "Help & Support", icon: LifeBuoy },
  ];

  const desktopMenuItems =
    role === "employer"
      ? [
          { id: "overview", name: "Overview", icon: HomeIcon },
          { id: "manage-jobs", name: "Manage jobs", icon: CaseIcon },
          { id: "manage-applications", name: "Applications", icon: ApplicationIcon, to: "/manage-jobs" },
          { id: "browse-professionals", name: "Browse Professionals", icon: TieIcon },
          { id: "messages", name: "Messages", icon: Message02Icon },
          { id: "wallet", name: "Wallet", icon: WalletIcon },
          { id: "settings", name: "Settings", icon: Settings },
        ]
      : [
          { id: "overview", name: "Overview", icon: HomeIcon },
          { id: "browse-jobs", name: "Browse jobs", icon: Search },
          { id: "my-jobs", name: "My jobs", icon: CaseIcon },
          { id: "applications", name: "Applications", icon: ApplicationIcon },
          { id: "schedule", name: "Schedule", icon: Calendar },
          { id: "wallet", name: "Wallet", icon: WalletIcon },
          { id: "settings", name: "Settings", icon: Settings },
        ];
  const handleItemClick = (item) => {
    if (item.id === "help-support") {
      onTabChange("settings");
      window.setTimeout(() => {
        document.getElementById("help-support")?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    } else if (!item.to) {
      onTabChange(item.id);
    }

    onClose?.();
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    if (searchResults.navMatches.length > 0) {
      handleSearchNavigation(searchResults.navMatches[0].id);
      return;
    }

    if (searchResults.jobMatches.length > 0) {
      handleSearchJob(searchResults.jobMatches[0]);
      return;
    }

    setGlobalSearchQuery(query);
    onTabChange(role === "employer" ? "browse-professionals" : "browse-jobs");
    onClose?.();
  };

  const handleSearchNavigation = (tabId) => {
    if (tabId === "manage-applications") {
      navigate("/manage-jobs");
    } else {
      onTabChange(tabId);
    }
    onClose?.();
  };

  const handleSearchJob = (job) => {
    setSelectedJob(job);
    onTabChange(role === "employer" ? "manage-jobs" : "project-details");
    onClose?.();
  };

  const handleSearchMessage = (message) => {
    if (message.threadId) setActiveThread(message.threadId);
    onTabChange(role === "employer" ? "messages" : "chat");
    onClose?.();
  };

  return (
    <div
      className={`dashboard-sidebar overflow-x-hidden bg-[#f9f9f9] border-r border-[#E6F1F6] md:bg-[#F8FAFC] md:border-none flex flex-col h-screen transition-all duration-300 ease-in-out z-50
        fixed inset-y-0 left-0 w-64
        md:sticky md:top-0 md:translate-x-0
        ${
          isOpen
            ? "translate-x-0 shadow-2xl md:shadow-none md:w-64"
            : "-translate-x-full md:w-16"
        }
      `}
    >
      <div
        className={`py-6 md:py-7 flex items-center transition-all duration-300 ${
          isOpen ? "px-6 justify-between md:justify-start" : "px-3 justify-center"
        }`}
      >
        <Link
          to={role === "employer" ? "/home" : "/professional/home"}
          className={`flex items-center ${isOpen ? "gap-3" : "gap-0"}`}
          aria-label="Go to home"
        >
          <img
            src={Logo}
            className="w-10 h-10 rounded-full md:rounded-none object-contain shrink-0"
            alt="Linkprosoft"
          />
          <span
            className={`font-bold text-xl tracking-tight text-gray-900 transition-all duration-300 whitespace-nowrap overflow-hidden ${
              isOpen ? "opacity-100 max-w-50" : "opacity-0 max-w-0 pointer-events-none"
            }`}
          >
            Linkprosoft
          </span>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className={`p-1 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-50 md:hidden cursor-pointer shrink-0 transition-opacity duration-300 ${
            isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          title="Collapse menu"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav
        className={`relative hidden md:flex md:flex-col flex-1 py-4 px-5 space-y-2 overflow-x-hidden overflow-y-auto transition-all duration-300 ${
          role === "professional" && activeTab === "project-details"
            ? "professional-project-sidebar-nav"
            : ""
        } ${isOpen ? "px-5" : "px-2"}`}
        aria-label="Main navigation"
      >
        {desktopMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => item.to ? navigate(item.to) : onTabChange(item.id)}
              className={`relative z-10 flex items-center rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer select-none group ${
                isOpen
                  ? "w-full gap-3 px-4 py-3"
                  : "mx-auto h-10 w-10 justify-center p-0"
              } ${
                isActive
                  ? "bg-[#016EA6] text-white shadow-xs"
                  : "text-gray-500 hover:bg-gray-100/70 hover:text-gray-900"
              }`}
              title={!isOpen ? item.name : undefined}
            >
              <Icon
                className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                  isActive ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              <span
                className={`whitespace-nowrap overflow-hidden transition-all duration-200 ${
                  isOpen ? "max-w-50 opacity-100" : "max-w-0 opacity-0"
                }`}
              >
                {item.name}
              </span>
              {isOpen && isActive && (
                <span className="ml-auto h-5 w-1 shrink-0 rounded-full bg-white" />
              )}
            </button>
          );
        })}
      </nav>

      <nav
        className={`relative flex flex-col md:hidden flex-1 py-6 space-y-1.5 overflow-x-hidden overflow-y-auto transition-all duration-300 ${
          isOpen ? "px-4" : "px-2"
        }`}
        aria-label="Account navigation"
      >
        <form onSubmit={handleSearchSubmit} className="mb-2">
          <label htmlFor="mobile-sidebar-search" className="sr-only">
            Search dashboard
          </label>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              id="mobile-sidebar-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search anything..."
              className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-3 text-xs font-medium text-gray-800 outline-none transition focus:border-[#016EA6] focus:ring-2 focus:ring-[#016EA6]/10"
            />
          </div>
          {searchQuery.trim() && (
            <div className="mt-2 max-h-64 space-y-2 overflow-y-auto rounded-xl border border-gray-100 bg-white p-2 shadow-lg">
              {!hasSearchResults ? (
                <button
                  type="submit"
                  className="w-full rounded-lg px-2 py-2 text-left text-xs font-semibold text-[#016EA6] hover:bg-sky-50"
                >
                  Search marketplace for “{searchQuery.trim()}”
                </button>
              ) : (
                <>
                  {searchResults.navMatches.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={`page-${item.id}`}
                        type="button"
                        onClick={() => handleSearchNavigation(item.id)}
                        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs font-medium text-gray-700 hover:bg-sky-50"
                      >
                        <Icon className="h-4 w-4 shrink-0 text-[#016EA6]" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                  {searchResults.jobMatches.map((job, index) => (
                    <button
                      key={`job-${job.id || job.orderId || index}`}
                      type="button"
                      onClick={() => handleSearchJob(job)}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-gray-700 hover:bg-sky-50"
                    >
                      <CaseIcon className="h-4 w-4 shrink-0 text-[#016EA6]" />
                      <span className="truncate">{job.title || job.jobTitle || "Job"}</span>
                    </button>
                  ))}
                  {searchResults.messageMatches.map((message, index) => (
                    <button
                      key={`message-${message.id || index}`}
                      type="button"
                      onClick={() => handleSearchMessage(message)}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-gray-700 hover:bg-sky-50"
                    >
                      <Message02Icon className="h-4 w-4 shrink-0 text-[#016EA6]" />
                      <span className="truncate">
                        {message.senderName || message.sender || "Message"}
                      </span>
                    </button>
                  ))}
                  {searchResults.notifMatches.length > 0 && (
                    <Link
                      to="/notifications"
                      onClick={onClose}
                      className="flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-medium text-gray-700 hover:bg-sky-50"
                    >
                      <Bell className="h-4 w-4 shrink-0 text-[#016EA6]" />
                      <span>
                        {searchResults.notifMatches.length} matching notification
                        {searchResults.notifMatches.length === 1 ? "" : "s"}
                      </span>
                    </Link>
                  )}
                </>
              )}
            </div>
          )}
        </form>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = !item.to && activeTab === item.id;
          const itemClassName = `relative z-10 w-full flex items-center justify-start rounded-xl text-sm font-medium transition-all duration-300 group
            py-3.5 gap-3 ${isOpen ? "px-4" : "px-3.5"}
            ${
              isActive
                ? "bg-[#016EA6] text-white shadow-md shadow-[#016EA6]/10"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
            }`;
          const itemContent = (
            <>
              <span className="relative shrink-0">
                <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                {item.id === "notifications" && unreadNotificationsCount > 0 && !isOpen && (
                  <span className="absolute -top-1.5 -right-2 w-2 h-2 rounded-full bg-red-500" />
                )}
              </span>
              <span
                className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${
                  isOpen ? "opacity-100 max-w-50" : "opacity-0 max-w-0 pointer-events-none"
                }`}
              >
                {item.name}
              </span>
              {item.id === "notifications" && unreadNotificationsCount > 0 && isOpen && (
                <span className="ml-auto bg-red-500 text-white text-[9px] px-2 py-0.5 rounded-full font-bold">
                  {unreadBadgeText}
                </span>
              )}
            </>
          );

          return item.to ? (
            <Link
              key={item.id}
              to={item.to}
              onClick={() => handleItemClick(item)}
              className={itemClassName}
              title={!isOpen ? item.name : undefined}
            >
              {itemContent}
            </Link>
          ) : (
            <button
              key={item.id}
              type="button"
              onClick={() => handleItemClick(item)}
              className={`${itemClassName} cursor-pointer`}
              title={!isOpen ? item.name : undefined}
            >
              {itemContent}
            </button>
          );
        })}
      </nav>

      <div
        className={`border-t border-gray-50 transition-all duration-300 flex w-full ${
          isOpen ? "p-4" : "py-4 px-2"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onTabChange("premium");
            onClose?.();
          }}
          className={`bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center shadow-sm transition-all duration-300 hover:shadow-md active:scale-[0.98] cursor-pointer ${
            isOpen
              ? "w-full justify-start gap-2 px-4 py-3"
              : "mx-auto h-10 w-10 justify-center p-0"
          }`}
          title={!isOpen ? "Linkprosoft Premium" : undefined}
        >
          <CheckSquare className="w-4 h-4 shrink-0" />
          <span
            className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${
              isOpen ? "opacity-100 max-w-50" : "opacity-0 max-w-0 pointer-events-none"
            }`}
          >
            Linkprosoft Premium
          </span>
        </button>
      </div>
    </div>
  );
};

export default DashboardSidebar;
