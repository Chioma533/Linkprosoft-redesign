import React from "react";
import { Link } from "react-router-dom";
import {
  Briefcase,
  Calendar,
  Bell,
  CheckSquare,
  FileText,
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
import Logo from "../../../public/temp_figma_mockups/linkprosoft-logo.png";
import { useAuthStore } from "../../store/authStore";
import { useDashboardStore } from "../../store/dashboardStore";
import {
  formatUnreadBadgeCount,
  getUnreadNotificationsCount,
} from "../../utils/dashboardNavbar";

const DashboardSidebar = ({ activeTab, onTabChange, isOpen, onClose }) => {
  const { user } = useAuthStore();
  const { notifications = [], unreadCount } = useDashboardStore();
  const role = user?.role || "professional";
  const unreadNotificationsCount = getUnreadNotificationsCount(notifications, unreadCount);
  const unreadBadgeText = formatUnreadBadgeCount(unreadNotificationsCount);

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
          { id: "browse-professionals", name: "Browse Professionals", icon: TieIcon },
          { id: "messages", name: "Messages", icon: Message02Icon },
          { id: "wallet", name: "Wallet", icon: WalletIcon },
          { id: "settings", name: "Settings", icon: Settings },
        ]
      : [
          { id: "overview", name: "Overview", icon: HomeIcon },
          { id: "browse-jobs", name: "Browse jobs", icon: Search },
          { id: "my-jobs", name: "My jobs", icon: CaseIcon },
          { id: "applications", name: "Applications", icon: FileText },
          { id: "schedule", name: "Schedule", icon: Calendar },
          { id: "wallet", name: "Wallet", icon: WalletIcon },
          { id: "settings", name: "Settings", icon: Settings },
        ];
  const activeDesktopIndex = desktopMenuItems.findIndex(
    (item) => item.id === activeTab
  );
  const desktopIndicatorOffset = 24 + Math.max(activeDesktopIndex, 0) * 54;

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

  return (
    <div
      className={`dashboard-sidebar bg-[#f9f9f9] border-r border-[#E6F1F6] flex flex-col h-screen transition-all duration-300 ease-in-out z-50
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
        className={`py-6 flex items-center transition-all duration-300 ${
          isOpen ? "px-6 justify-between" : "px-3 justify-center"
        }`}
      >
        <Link
          to={role === "employer" ? "/home" : "/professional/home"}
          className="flex items-center gap-3"
          aria-label="Go to home"
        >
          <img
            src={Logo}
            className="w-10 h-10 rounded-full object-contain shrink-0"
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
        className={`relative hidden md:flex md:flex-col flex-1 py-6 space-y-1.5 overflow-y-auto transition-all duration-300 ${
          role === "professional" && activeTab === "project-details"
            ? "professional-project-sidebar-nav"
            : ""
        } ${isOpen ? "px-4" : "px-2"}`}
        aria-label="Main navigation"
      >
        {activeDesktopIndex >= 0 && (
          <div
            className="absolute left-1 right-1 rounded-xl bg-[#016EA6] shadow-md shadow-[#016EA6]/10 transition-all duration-500 ease-out z-0"
            style={{
              top: `${desktopIndicatorOffset}px`,
              height: "48px",
            }}
          />
        )}
        {desktopMenuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`relative z-10 w-full flex items-center justify-start rounded-xl text-sm font-medium transition-all duration-300 group cursor-pointer
            py-3.5 gap-3 ${isOpen ? "px-4" : "px-3.5"}
            ${isActive ? "text-white" : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"}`}
              title={!isOpen ? item.name : undefined}
            >
              <Icon
                className={`w-5 h-5 shrink-0 transition-transform duration-200 ${
                  isActive ? "scale-110" : "group-hover:scale-110"
                }`}
              />
              <span
                className={`transition-all duration-300 whitespace-nowrap overflow-hidden ${
                  isOpen ? "opacity-100 max-w-50" : "opacity-0 max-w-0 pointer-events-none"
                }`}
              >
                {item.name}
              </span>
            </button>
          );
        })}
      </nav>

      <nav
        className={`relative flex md:hidden flex-1 py-6 space-y-1.5 overflow-y-auto transition-all duration-300 ${
          isOpen ? "px-4" : "px-2"
        }`}
        aria-label="Account navigation"
      >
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
          className="bg-[#016EA6] hover:bg-[#061EA6] text-white rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center justify-start gap-2 shadow-sm transition-all duration-300 hover:shadow-md active:scale-[0.98] cursor-pointer w-full px-4 py-3"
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
