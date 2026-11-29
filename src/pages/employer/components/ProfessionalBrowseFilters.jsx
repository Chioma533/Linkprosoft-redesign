import { FiCalendar, FiMapPin, FiSearch } from "react-icons/fi";

const ProfessionalBrowseFilters = ({
  variant = "desktop",
  searchQuery,
  onSearchChange,
  selectedLocation,
  onLocationChange,
  selectedSort,
  onSortChange,
  skillSuggestions,
  onSkillSelect,
  isSearching,
  onFilter,
}) => {
  if (variant === "mobile") {
    return (
      <div className="flex gap-2 items-center overflow-x-auto pb-2 scrollbar-none">
        <div className="relative flex-1 min-w-[130px] shrink-0">
          <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <input type="text" placeholder="Search Jobs" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-8 pr-3 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-medium outline-none focus:border-[#016EA6]" />
        </div>
        <div className="relative shrink-0">
          <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <select value={selectedLocation} onChange={(event) => onLocationChange(event.target.value)} className="pl-8 pr-6 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-semibold text-gray-500 outline-none cursor-pointer appearance-none">
            <option>Location</option><option value="All Locations">All Locations</option><option>Lekki</option><option>Ikeja</option>
          </select>
        </div>
        <div className="relative shrink-0">
          <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-3 h-3" />
          <select value={selectedSort} onChange={(event) => onSortChange(event.target.value)} className="pl-8 pr-6 py-2 bg-white border border-[#e9e8e7] rounded-full text-[10px] font-semibold text-gray-500 outline-none cursor-pointer appearance-none">
            <option>Date posted</option><option value="Sort by: Newest">Sort by: Newest</option><option>Sort by: Rating High → Low</option><option>Sort by: Rate Low → High</option><option>Sort by: Rate High → Low</option>
          </select>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-full flex flex-col md:flex-row gap-4 items-center justify-between">
      <div className="relative w-full md:flex-1">
        <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
        <input type="text" placeholder="Search for a skill…" value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} className="w-full pl-11 pr-4 py-3 bg-white border border-[#e9e8e7] rounded-full text-xs outline-none focus:border-[#016EA6] focus:bg-white transition-all duration-200" />
        {skillSuggestions.length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white border border-gray-200 rounded-md shadow-lg z-10 w-full max-w-xs">
            {skillSuggestions.map((skill) => (
              <button key={skill.id} type="button" onClick={() => onSkillSelect(skill.id)} className="block w-full text-left px-4 py-2 text-sm cursor-pointer hover:bg-gray-100">{skill.name}</button>
            ))}
          </div>
        )}
      </div>
      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
        <select value={selectedLocation} onChange={(event) => onLocationChange(event.target.value)} className="w-full sm:w-44 pl-4 pr-8 py-2.5 bg-gray-50 border border-[#e9e8e7] rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold">
          <option>All Locations</option><option>Lekki</option><option>Ikeja</option>
        </select>
        <select value={selectedSort} onChange={(event) => onSortChange(event.target.value)} className="w-full sm:w-44 pl-4 pr-8 py-2.5 bg-gray-50 border border-[#e9e8e7] rounded-full text-xs outline-none cursor-pointer text-gray-500 font-semibold">
          <option>Sort by: Newest</option><option>Sort by: Rating High → Low</option><option>Sort by: Rate Low → High</option><option>Sort by: Rate High → Low</option>
        </select>
        <button onClick={onFilter} disabled={isSearching} className="bg-[#016EA6] hover:bg-[#061EA6] text-white px-6 py-2.5 rounded-full text-xs font-bold transition-all duration-300 cursor-pointer text-center">
          {isSearching ? "Filtering..." : "Filter"}
        </button>
      </div>
    </div>
  );
};

export default ProfessionalBrowseFilters;
