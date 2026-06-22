import React, { useState, useEffect } from 'react';
import { Search, ArrowUpDown, Sparkles } from 'lucide-react';
import { AppDetail, Category, SiteSettings } from '../types';
import { AppCard } from '../components/AppCard';

interface SearchResultsProps {
  apps: AppDetail[];
  categories: Category[];
  selectedCategory: string | null;
  setSelectedCategory: (cat: string | null) => void;
  onSelectApp: (app: AppDetail) => void;
  settings: SiteSettings | null;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  apps,
  categories,
  selectedCategory,
  setSelectedCategory,
  onSelectApp,
  settings
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'priority' | 'rating' | 'name'>('priority');
  const [filteredApps, setFilteredApps] = useState<AppDetail[]>([]);

  // Unique list of all tags for filtering
  const allTags = Array.from(new Set(apps.flatMap(app => app.tags)));

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleCategoryClick = (catSlug: string | null) => {
    setSelectedCategory(catSlug);
  };

  // Perform search filtering and sorting logic
  useEffect(() => {
    let result = apps.filter(app => app.status === 'active');

    // 1. Filter by keyword search term
    if (searchTerm.trim() !== '') {
      const query = searchTerm.toLowerCase().trim();
      result = result.filter(app => 
        app.name.toLowerCase().includes(query) || 
        app.description.toLowerCase().includes(query)
      );
    }

    // 2. Filter by Category slug
    if (selectedCategory) {
      result = result.filter(app => 
        app.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // 3. Filter by Selected Tag cloud
    if (selectedTags.length > 0) {
      result = result.filter(app => 
        selectedTags.every(tag => app.tags.includes(tag))
      );
    }

    // 4. Sort results
    if (sortBy === 'priority') {
      result.sort((a, b) => b.priority - a.priority);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    setFilteredApps(result);
  }, [apps, searchTerm, selectedCategory, selectedTags, sortBy]);

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    setSelectedTags([]);
    setSortBy('priority');
  };

  return (
    <div className="space-y-5 pb-10 animate-fadeIn px-1">
      
      {/* Header Title */}
      <div>
        <h1 className="text-base font-black text-slate-800 uppercase tracking-wide">Search Directory</h1>
        <p className="text-[10px] text-slate-400 font-bold uppercase mt-0.5">Filter apps by categories and features</p>
      </div>

      {/* Search keyword input */}
      <div className="relative w-full shadow-sm">
        <Search className="absolute left-3.5 text-slate-400 w-4 h-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search Rummy, Teen Patti apps..."
          className="w-full h-10 pl-10 pr-4 rounded-xl text-xs outline-none bg-slate-50 border border-slate-300 focus:border-red-500/40 text-slate-800 transition-all placeholder-slate-450"
        />
      </div>

      {/* Filters options block */}
      <section className="space-y-4 p-4 rounded-xl border border-slate-200 bg-slate-50/50 shadow-sm">
        
        {/* Category list filters */}
        <div className="space-y-2">
          <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Category</label>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => handleCategoryClick(null)}
              className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-extrabold transition-all cursor-pointer ${
                selectedCategory === null 
                  ? 'bg-blue-50 border-blue-300 text-blue-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => handleCategoryClick(cat.slug)}
                className={`text-[10px] px-2.5 py-1.5 rounded-lg border font-extrabold transition-all cursor-pointer ${
                  selectedCategory === cat.slug 
                    ? 'bg-blue-50 border-blue-300 text-blue-700'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Sort and Reset actions row */}
        <div className="flex flex-wrap gap-3 items-center justify-between pt-2 border-t border-slate-200">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-extrabold uppercase">
            <ArrowUpDown size={12} className="text-slate-450" />
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="ml-1.5 h-7 px-2 rounded bg-white border border-slate-300 text-slate-700 outline-none cursor-pointer text-[10px] font-bold"
            >
              <option value="priority">Priority</option>
              <option value="rating">Ratings</option>
              <option value="name">A-Z Name</option>
            </select>
          </div>

          <button
            onClick={handleClearFilters}
            className="text-[9.5px] font-extrabold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        {/* Tags Cloud Filter */}
        {allTags.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <label className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">Feature Tags</label>
            <div className="flex flex-wrap gap-1">
              {allTags.map((tag) => {
                const isChecked = selectedTags.includes(tag);
                return (
                  <button
                    key={tag}
                    onClick={() => handleTagToggle(tag)}
                    className={`text-[9px] px-2 py-1 rounded-md border font-extrabold transition-all cursor-pointer ${
                      isChecked 
                        ? 'bg-purple-50 border-purple-350 text-purple-700' 
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300 hover:text-slate-700'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Results listings row cards */}
      <section className="space-y-3">
        <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider px-1">
          Search Results ({filteredApps.length})
        </div>

        {filteredApps.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 md:border-none md:shadow-none bg-transparent divide-y divide-slate-100 md:divide-y-0 border border-slate-100 rounded-xl overflow-hidden shadow-sm p-0">
            {filteredApps.map((app, idx) => (
              <div key={app.slug} className="bg-white md:border md:border-slate-200 md:rounded-2xl md:shadow-xs overflow-hidden">
                <AppCard
                  app={app}
                  variant="medium"
                  rank={idx + 1}
                  onSelect={onSelectApp}
                  cardStyle={settings?.cardStyle || 'default'}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center rounded-xl border border-dashed border-slate-250 bg-slate-50 p-5 flex flex-col items-center justify-center">
            <div className="p-2.5 rounded-full bg-white border border-slate-200 text-slate-450 mb-2">
              <Sparkles size={18} />
            </div>
            <span className="text-xs font-bold text-slate-500">No applications matched filters.</span>
          </div>
        )}
      </section>

    </div>
  );
};
export default SearchResults;
