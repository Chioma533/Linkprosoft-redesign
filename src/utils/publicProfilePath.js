const getPublicProfileSlug = (professional) => {
  if (typeof professional === "string") return professional;
  if (!professional || typeof professional !== "object") return "";

  const profile =
    professional.profile ||
    professional.publicProfile ||
    professional.public_profile;
  const user = professional.user;
  const userProfile =
    user?.profile || user?.publicProfile || user?.public_profile;

  return (
    professional.publicSlug ||
    professional.public_slug ||
    professional.slug ||
    profile?.publicSlug ||
    profile?.public_slug ||
    profile?.slug ||
    user?.publicSlug ||
    user?.public_slug ||
    user?.slug ||
    userProfile?.publicSlug ||
    userProfile?.public_slug ||
    userProfile?.slug ||
    ""
  );
};

export const getPublicProfilePath = (professional) => {
  const slug = getPublicProfileSlug(professional);
  if (typeof slug !== "string" || !slug.trim()) return null;
  return `/${encodeURIComponent(slug.trim())}`;
};
