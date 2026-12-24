import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  Droplet,
  Hammer,
  Megaphone,
  MonitorCog,
  Paintbrush,
  Palette,
  Search,
  Sparkles,
  Zap,
} from "lucide-react";
import Footer from "../components/landing/Footer";
import Navbar from "../layouts/landing/Navbar";

const HOME_CATEGORIES = [
  { title: "Electrician", description: "Power your space with trusted electrical professionals.", Icon: Zap },
  { title: "Plumber", description: "Plumbing services for repairs, leaks, and installations.", Icon: Droplet },
  { title: "Carpenter", description: "Reliable carpenters for repairs, fittings, and installations.", Icon: Hammer },
  { title: "Painter", description: "Expert painters delivering smooth and precise results.", Icon: Paintbrush },
  { title: "Cleaner", description: "High-quality home and commercial cleaning services.", Icon: Sparkles },
];

const DIGITAL_CATEGORIES = [
  { title: "Web development", description: "Websites, web apps and online stores built to your brief.", label: "developers", Icon: Code2 },
  { title: "Graphic design", description: "Logos, branding and visuals that make your business stand out.", label: "designers", Icon: Palette },
  { title: "Digital marketing", description: "Social media, ads and content to grow your audience.", label: "marketers", Icon: Megaphone },
  { title: "IT support", description: "Setup, troubleshooting and tech help for homes and offices.", label: "specialists", Icon: MonitorCog },
];

const CategoriesPage = () => {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const navigate = useNavigate();
  const normalizedQuery = query.trim().toLowerCase();
  const matches = (category) =>
    `${category.title} ${category.description}`.toLowerCase().includes(normalizedQuery);
  const homeCategories = HOME_CATEGORIES.filter(matches);
  const digitalCategories = DIGITAL_CATEGORIES.filter(matches);
  const showHome = activeFilter !== "Digital services";
  const showDigital = activeFilter !== "Home & maintenance";

  const submitSearch = (event) => {
    event.preventDefault();
    if (query.trim()) navigate(`/browse-professionals?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="min-h-screen bg-white font-sans text-gray-900">
      <Navbar />
      <main>
        <section className="bg-gray-50 px-5 py-14 text-center sm:py-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center">
            <span className="rounded-full bg-sky-100 px-4 py-1.5 text-xs font-medium text-sky-700">
              Popular categories
            </span>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Everything you need, <span className="text-[var(--app-brand)]">all in one platform.</span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-500 sm:text-base">
              Browse trusted professionals across a wide range of services, from everyday repairs to specialized digital projects.
            </p>
            <form onSubmit={submitSearch} className="mt-6 flex w-full max-w-lg items-center rounded-full border border-gray-100 bg-white p-1.5 pl-4 shadow-sm">
              <Search aria-hidden="true" className="mr-2 h-4 w-4 shrink-0 text-gray-400" />
              <input
                aria-label="Search services"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search for a service, e.g. plumber"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-gray-400"
              />
              <button type="submit" className="rounded-full bg-[var(--app-brand)] px-5 py-2.5 text-xs font-medium text-white transition-colors hover:bg-sky-800">
                Search
              </button>
            </form>
            <div className="mt-4 flex flex-wrap justify-center gap-2" aria-label="Filter categories">
              {["All", "Home & maintenance", "Digital services"].map((filter) => (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-full px-4 py-1.5 text-xs transition-colors ${
                    activeFilter === filter
                      ? "bg-[var(--app-brand)] text-white"
                      : "bg-white text-gray-600 hover:bg-sky-50"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>
        </section>

        {showHome && homeCategories.length > 0 && (
          <section className="px-5 py-12 sm:py-16">
            <div className="mx-auto max-w-6xl">
              <header className="mx-auto mb-8 max-w-xl text-center">
                <span className="rounded-full bg-sky-100 px-4 py-1.5 text-xs text-sky-700">Home &amp; maintenance</span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Trusted hands for <span className="text-[var(--app-brand)]">every repair</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-gray-500">
                  Skilled tradespeople who are ID-verified, rated by real customers and ready to take your job.
                </p>
              </header>
              <div className="grid gap-3 rounded-3xl bg-sky-50 p-3 sm:grid-cols-2 sm:p-4 lg:grid-cols-3">
                {homeCategories.map(({ title, description, Icon }) => (
                  <Link key={title} to={`/browse-professionals?q=${encodeURIComponent(title)}`} className="group flex items-center gap-4 rounded-2xl bg-white p-4 transition-shadow hover:shadow-md">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-sky-100 text-sky-600">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium text-gray-900">{title}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-gray-500">{description}</span>
                    </span>
                    <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-sky-700 opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {showDigital && digitalCategories.length > 0 && (
          <section className="bg-gray-50 px-5 py-12 sm:py-16">
            <div className="mx-auto max-w-6xl">
              <header className="mx-auto mb-8 max-w-xl text-center">
                <span className="rounded-full bg-[var(--app-brand)] px-4 py-1.5 text-xs text-white">Digital services</span>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                  Digital talent, <span className="text-[var(--app-brand)]">on demand</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-gray-500">
                  Web designers, developers, marketers and IT specialists to help bring your projects to life.
                </p>
              </header>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {digitalCategories.map(({ title, description, label, Icon }) => (
                  <article key={title} className="flex min-h-44 flex-col rounded-2xl bg-white p-4 sm:p-5">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-sky-100 text-sky-700">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-medium">{title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-gray-500">{description}</p>
                    <Link to={`/browse-professionals?q=${encodeURIComponent(title)}`} className="mt-auto pt-4 text-xs font-medium text-[var(--app-brand)] hover:underline">
                      Browse {label} <span aria-hidden="true">→</span>
                    </Link>
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {homeCategories.length === 0 && digitalCategories.length === 0 && (
          <p role="status" className="px-5 py-16 text-center text-sm text-gray-500">
            No categories match “{query}”. Try a different search.
          </p>
        )}

        <section className="px-5 py-12 sm:py-16">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 rounded-3xl bg-sky-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">
                Not sure where to <span className="text-[var(--app-brand)]">start?</span>
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-gray-500">
                Post your job and let verified professionals come to you. See how hiring, escrow payments and disputes work before you commit.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link to="/signup" className="rounded-full bg-[var(--app-brand)] px-5 py-2.5 text-xs font-medium text-white hover:bg-sky-800">Post a job</Link>
              <Link to="/how-it-works" className="rounded-full bg-white px-5 py-2.5 text-xs font-medium text-gray-700 hover:bg-gray-100">See how it works</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default CategoriesPage;
