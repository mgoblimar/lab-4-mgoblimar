"use client";

import { Button } from "@/components/ui/button";

interface DashboardHeaderProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  searchFilter: "all" | "category" | "product";
  setSearchFilter: (filter: "all" | "category" | "product") => void;
  view: "grid" | "rows";
  setView: (view: "grid" | "rows") => void;
  isDynamic: boolean;
  setIsDynamic: (isDynamic: boolean) => void;
  onAddCategory: () => void;
  activeCount: number;
}

export default function DashboardHeader({
  searchQuery,
  setSearchQuery,
  searchFilter,
  setSearchFilter,
  view,
  setView,
  isDynamic,
  setIsDynamic,
  onAddCategory,
  activeCount,
}: DashboardHeaderProps) {
  return (
    <header className="mb-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-[#e5dbdb] pb-8">
      <div>
        <h1 className="text-3xl font-black text-[#0c0607] tracking-tight">Inventory Manager</h1>
        <p className="text-[#7a6f70] text-sm font-medium mt-1">Manage Master Records and SKUs</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        {/* Live Preview Toggle */}
        <div 
          onClick={() => setIsDynamic(!isDynamic)}
          className={`h-11 px-4 rounded-xl border-2 flex items-center gap-3 cursor-pointer transition-all ${isDynamic ? 'bg-emerald-50 border-emerald-200 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-400'}`}
          title="Toggle Auto-Cycling Images"
        >
          <div className="flex flex-col items-start leading-none">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] mb-0.5">Live Preview</span>
            <span className="text-[10px] font-bold uppercase">{isDynamic ? 'Dynamic' : 'Static'}</span>
          </div>
          <div className={`w-8 h-5 rounded-full relative transition-colors ${isDynamic ? 'bg-emerald-500' : 'bg-slate-300'}`}>
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDynamic ? 'left-4' : 'left-1'}`}></div>
          </div>
        </div>

        {/* Search Bar */}
        <div className="flex items-center bg-white border border-[#e5dbdb] rounded-xl shadow-sm overflow-hidden h-11 w-full max-w-md lg:w-96 focus-within:border-[#ae5d67] focus-within:ring-1 focus-within:ring-[#ae5d67]/20 transition-all">
          <select 
            className="bg-[#fbf8f8] border-r border-[#e5dbdb] px-4 text-xs font-bold text-[#7a6f70] outline-none h-full cursor-pointer hover:bg-[#f0ebeb] transition-colors uppercase tracking-widest"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value as any)}
          >
            <option value="all">All</option>
            <option value="category">Category</option>
            <option value="product">SKU</option>
          </select>
          <div className="pl-3 text-[#7a6f70]">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input 
            type="text"
            placeholder={searchFilter === "category" ? "Search categories..." : searchFilter === "product" ? "Search specific SKUs..." : "Search all records..."}
            className="flex-1 px-3 text-sm font-medium outline-none h-full bg-transparent placeholder:text-[#7a6f70]"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery("")} className="pr-3 text-[#7a6f70] hover:text-[#0c0607] transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {/* View Toggle */}
        <div className="bg-[#f0ebeb] p-1 rounded-xl flex items-center gap-1 h-11">
          <button 
            onClick={() => setView("grid")}
            className={`px-3 h-full rounded-lg transition-all flex items-center ${view === "grid" ? "bg-white shadow-sm text-[#ae5d67]" : "text-[#7a6f70] hover:text-[#0c0607]"}`}
            title="Grid View"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button 
            onClick={() => setView("rows")}
            className={`px-3 h-full rounded-lg transition-all flex items-center ${view === "rows" ? "bg-white shadow-sm text-[#ae5d67]" : "text-[#7a6f70] hover:text-[#0c0607]"}`}
            title="Row View"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>

        <div className="px-5 h-11 bg-white border border-[#e5dbdb] rounded-xl shadow-sm flex items-center gap-3">
          <span className="text-[10px] font-black text-[#7a6f70] uppercase tracking-widest">Active Records</span>
          <span className="text-lg font-black text-[#0c0607]">{activeCount}</span>
        </div>
        
        <button 
          onClick={onAddCategory}
          className="bg-[#ae5d67] text-white px-6 h-11 rounded-xl font-bold text-xs uppercase tracking-widest shadow-lg hover:bg-[#ae5d67]/90 transition-all flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          New Category
        </button>
      </div>
    </header>
  );
}
