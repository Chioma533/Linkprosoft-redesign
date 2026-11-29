import {
  ChevronRight,
  Lock,
  RotateCcw,
  Split,
  Wallet,
} from "lucide-react";
import { toast } from "react-hot-toast";

const PartyCard = ({ name, role, onView }) => (
  <div className="bg-gray-50/70 rounded-2xl p-4 border-none text-center space-y-2">
    <img
      src={
        role === "Client"
          ? "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
          : "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"
      }
      alt={role}
      className="w-12 h-12 rounded-full object-cover mx-auto"
    />
    <div>
      <div className="flex items-center justify-center gap-1.5">
        <h5 className="text-xs font-bold text-gray-800">{name}</h5>
        <span className="text-[10px] font-bold text-[#016EA6] bg-blue-50 px-2 py-0.5 rounded">
          {role}
        </span>
      </div>
      <p className="text-[10px] text-gray-400 font-medium truncate mt-0.5">
        samuel293@gmail.com
      </p>
      <p className="text-[10px] text-gray-500 font-bold mt-1">12 jobs posted</p>
    </div>
    <button
      onClick={onView}
      className="w-full py-2 bg-[#016EA6] hover:bg-[#015582] text-white font-bold text-xs rounded-xl transition-all cursor-pointer border-none"
    >
      View Profile
    </button>
  </div>
);

const ResolutionAction = ({ icon: Icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="w-full bg-gray-50/70 hover:bg-gray-100 rounded-2xl p-4 flex items-center justify-between cursor-pointer transition-colors border-none text-left"
  >
    <div className="flex items-center gap-3">
      <div className="p-2 bg-white rounded-xl text-gray-700 shadow-xs">
        <Icon className="w-4 h-4" />
      </div>
      <span className="text-xs font-bold text-gray-800">{label}</span>
    </div>
    <ChevronRight className="w-4 h-4 text-gray-400" />
  </button>
);

const DisputeSidePanel = ({
  onSelectParty,
  onOpenResolution,
}) => (
  <div className="lg:col-span-5 space-y-5">
    <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-4">
      <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">
        Parties Involved
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <PartyCard
          name="Samuel Owoniyi"
          role="Client"
          onView={() =>
            onSelectParty({
              name: "Samuel Owoniyi",
              role: "Client",
              email: "samuel293@gmail.com",
            })
          }
        />
        <PartyCard
          name="Samuel Owoniyi"
          role="Professional"
          onView={() =>
            onSelectParty({
              name: "Samuel Owoniyi",
              role: "Professional",
              email: "samuel293@gmail.com",
            })
          }
        />
      </div>
    </div>

    <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">
          Escrow Status
        </h3>
        <span className="bg-[#E6F9F0] text-[#00CC66] font-bold text-xs px-3 py-1 rounded-full">
          Locked
        </span>
      </div>
      <div className="bg-[#016EA6] rounded-2xl p-5 text-white flex items-center justify-between shadow-md relative overflow-hidden">
        <div>
          <span className="text-xs text-white/80 font-medium block">Money hold</span>
          <span className="text-2xl sm:text-3xl font-extrabold block mt-1">
            ₦540,000
          </span>
        </div>
        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-white shrink-0">
          <Lock className="w-7 h-7 stroke-[2]" />
        </div>
      </div>
      <p className="text-[11px] font-medium text-gray-400">
        Funded Jan 5, 2024 ● Paid with card: Visa ****4242
      </p>
    </div>

    <div className="bg-white rounded-3xl p-5 sm:p-6 border-none shadow-xs space-y-4">
      <h3 className="font-extrabold text-gray-900 text-base sm:text-lg tracking-tight">
        Resolution Actions
      </h3>
      <div className="space-y-3">
        <ResolutionAction
          icon={Wallet}
          label="Release Escrow"
          onClick={() => onOpenResolution("release")}
        />
        <ResolutionAction
          icon={RotateCcw}
          label="Refund Client"
          onClick={() => onOpenResolution("refund")}
        />
        <ResolutionAction
          icon={Split}
          label="Split Money"
          onClick={() => onOpenResolution("split")}
        />
        <ResolutionAction
          icon={Lock}
          label="Keep Escrow on Hold"
          onClick={() => toast.success("Dispute status kept on hold.")}
        />
      </div>
    </div>
  </div>
);

export default DisputeSidePanel;
