import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { searchService } from "../api/services/searchService";

export default function useEmployerProfessionals(globalSearchQuery) {
  const [professionals, setProfessionals] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(0);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [minTimePassed, setMinTimePassed] = useState(false);
  const [searchQuery, setSearchQuery] = useState(globalSearchQuery || "");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [selectedSort, setSelectedSort] = useState("Sort by: Newest");
  const [selectedSkills, setSelectedSkills] = useState([]);
  const [skillSuggestions, setSkillSuggestions] = useState([]);
  const isFirstMount = useRef(true);

  useEffect(() => {
    if (globalSearchQuery) setSearchQuery(globalSearchQuery);
  }, [globalSearchQuery]);

  const getSortBy = useCallback(() => {
    if (selectedSort === "Sort by: Rating High → Low") return "rating_desc";
    if (selectedSort === "Sort by: Rate Low → High") return "rate_asc";
    if (selectedSort === "Sort by: Rate High → Low") return "rate_desc";
    return "recent_desc";
  }, [selectedSort]);

  const fetchProfessionals = useCallback(
    async (isInitial = false) => {
      if (isInitial) setIsInitialLoading(true);
      else setIsSearching(true);
      setError(null);
      try {
        const params = {
          profession: searchQuery.trim() || undefined,
          skills: selectedSkills.length ? selectedSkills.join(",") : undefined,
          sortBy: getSortBy(),
          page,
          limit,
        };
        const filteredParams = Object.fromEntries(
          Object.entries(params).filter(([, value]) => value !== undefined),
        );
        const response =
          await searchService.searchProfessionalsByProfession(filteredParams);
        const payload = response?.data ?? response;
        const items = Array.isArray(payload?.professionals)
          ? payload.professionals
          : Array.isArray(payload?.items)
            ? payload.items
            : Array.isArray(payload)
              ? payload
              : [];
        setProfessionals(items);
        setTotal(payload?.meta?.total || payload?.total || items.length);
        setTotalPages(payload?.meta?.pages || payload?.totalPages || 1);
        setPage(payload?.meta?.page || payload?.page || page);
      } catch (requestError) {
        setError(requestError.message || "Something went wrong");
        toast.error(requestError.message || "Failed to load professionals");
      } finally {
        if (isInitial) setIsInitialLoading(false);
        else setIsSearching(false);
      }
    },
    [getSortBy, limit, page, searchQuery, selectedSkills],
  );

  useEffect(() => {
    const timer = setTimeout(() => setMinTimePassed(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    fetchProfessionals(isFirstMount.current);
    isFirstMount.current = false;
  }, [fetchProfessionals]);

  useEffect(() => {
    if (!searchQuery || searchQuery.length < 2) {
      setSkillSuggestions([]);
      return;
    }
    searchService
      .getSkillSuggestions(searchQuery, 10)
      .then((response) => {
        if (response.success) setSkillSuggestions(response.data.skills || []);
      })
      .catch((requestError) =>
        console.error("Failed to fetch skill suggestions", requestError),
      );
  }, [searchQuery]);

  const locationFiltered = professionals.filter((professional) => {
    const location = (professional.location || "").toLowerCase();
    return (
      selectedLocation === "All Locations" ||
      location.includes(selectedLocation.toLowerCase())
    );
  });

  const handleSkillSelect = (skillId) => {
    setSelectedSkills((current) =>
      current.includes(skillId) ? current : [...current, skillId],
    );
    setSearchQuery("");
    setSkillSuggestions([]);
  };

  return {
    professionals,
    total,
    page,
    limit,
    setPage,
    totalPages,
    isInitialLoading,
    isSearching,
    error,
    minTimePassed,
    searchQuery,
    setSearchQuery,
    selectedLocation,
    setSelectedLocation,
    selectedSort,
    setSelectedSort,
    selectedSkills,
    setSelectedSkills,
    skillSuggestions,
    locationFiltered,
    fetchProfessionals,
    handleSkillSelect,
  };
}
