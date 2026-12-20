import React from 'react';
import { ArrowRight, BarChart3, Calculator, FileDown, Scale, Trees } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LEARN_ARTICLES } from '../lib/seedData';
import { SafeImage } from '../components/SafeImage';

export const HomePage: React.FC = () => {
  const { navigate, enterDemoMode, user, isDemoMode } = useApp();
  const isActiveSession = Boolean(user || isDemoMode);

  return (
    <div className="bg-[#F5F7F4]">
      {/* Hero Section */}
      <section className="gp-container pt-10 pb-16 lg:pt-14 lg:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-[#1A6D82] mb-4">
              Carbon Footprint & Sustainability Platform
            </p>
            <h1
              className="font-display font-bold text-[#0D332A] tracking-tight leading-[1.08] mb-5"
              style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.75rem)', textWrap: 'balance' }}
            >
              Measure your impact. Build a <span className="text-[#1F7558]">greener future.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#425850] leading-relaxed max-w-xl mb-8">
              Track household electricity, transport, food, water, and waste emissions with transparent India-specific emission factors. Log native tree plantations, complete daily eco actions, and download audit-ready sustainability reports.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => navigate('calculator')}
                className="gp-btn-primary py-3 px-6 text-base"
              >
                Open Carbon Calculator
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => (isActiveSession ? navigate('dashboard') : enterDemoMode())}
                className="gp-btn-secondary py-3 px-6 text-base"
              >
                {isActiveSession ? 'Go to My Dashboard' : 'Explore Demo Dashboard'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[300px] lg:min-h-[420px]">
            <div className="relative h-full w-full rounded-2xl overflow-hidden border border-[#D6DFD8]">
              <SafeImage
                src="/src/assets/images/hero_greenpulse_canopy_1797789513729.jpg"
                alt="Sunlit emerald mountain forest canopy with soft morning mist"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D332A]/88 via-[#0D332A]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 text-white">
                <p className="text-xs font-medium text-[#F0B45A] mb-1.5">
                  All-India Weighted Grid Baseline · CEA Version 20.0 (FY 2023–24)
                </p>
                <p className="font-mono text-2xl sm:text-3xl font-semibold tabular-nums">
                  0.727 kg CO₂ / kWh
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Key Reference Strip */}
        <div className="mt-12 pt-8 border-t border-[#D6DFD8] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <div className="font-mono text-2xl font-semibold text-[#124438] tabular-nums">5 Domains</div>
            <div className="text-sm text-[#4A5F56] mt-1">Electricity, transport, food, water, waste</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-[#1A6D82] tabular-nums">22+ Factors</div>
            <div className="text-sm text-[#4A5F56] mt-1">Cited CEA, IPCC & DESNZ 2024 sources</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-[#C47B16] tabular-nums">PDF & CSV</div>
            <div className="text-sm text-[#4A5F56] mt-1">Downloadable monthly & annual reports</div>
          </div>
          <div>
            <div className="font-mono text-2xl font-semibold text-[#B85A3A] tabular-nums">Per-User Sync</div>
            <div className="text-sm text-[#4A5F56] mt-1">Cloud Firestore records & local demo mode</div>
          </div>
        </div>
      </section>

      {/* Core Capabilities — Asymmetric Bento Layout */}
      <section className="gp-container py-16 border-t border-[#D6DFD8]">
        <div className="max-w-2xl mb-12">
          <h2 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-3">
            Built for transparent climate accounting
          </h2>
          <p className="text-base text-[#4A5F56] leading-relaxed">
            Every calculation shows its formula, regional factor, reporting year, and double-counting guidance—so you understand the numbers behind your footprint.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <button
            type="button"
            onClick={() => navigate('calculator')}
            className="md:col-span-7 gp-card p-7 text-left hover:border-[#1F7558] cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#E0EFE8] text-[#124438] flex items-center justify-center">
                <Calculator className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-[#1F7558] group-hover:translate-x-0.5 transition-transform">
                Open →
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold text-[#0D332A] mb-2">
              01. Advanced Carbon Footprint Calculator
            </h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed max-w-lg">
              Enter electricity kWh, petrol/diesel/CNG or public transit distance, dietary habits, water usage, and segregated waste. Instant dynamic charts update monthly and annual CO₂e totals as you type.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('emission-factors')}
            className="md:col-span-5 gp-card p-7 text-left hover:border-[#1A6D82] cursor-pointer group"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-10 h-10 rounded-xl bg-[#E8F4F6] text-[#1A6D82] flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <span className="text-sm font-medium text-[#1A6D82] group-hover:translate-x-0.5 transition-transform">
                Open →
              </span>
            </div>
            <h3 className="font-display text-xl font-semibold text-[#0D332A] mb-2">
              02. Emission Factor Calculator
            </h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed">
              Inspect exact activity units, regions, sources, and limitations—or define custom emission factors saved to your account.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('progress')}
            className="md:col-span-4 gp-card p-7 text-left hover:border-[#C47B16] cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FCF3E3] text-[#B86F0E] flex items-center justify-center mb-5">
              <BarChart3 className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#0D332A] mb-2">
              03. Progress & Goals Tracker
            </h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed">
              Compare monthly reductions, maintain eco-action streaks, and track personal goals with milestone badges.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('tree-log')}
            className="md:col-span-4 gp-card p-7 text-left hover:border-[#1F7558] cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#E0EFE8] text-[#1F7558] flex items-center justify-center mb-5">
              <Trees className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#0D332A] mb-2">
              04. Tree Plantation Log
            </h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed">
              Record species, native classification, location, photographs, and survival status without inflated offset claims.
            </p>
          </button>

          <button
            type="button"
            onClick={() => navigate('reports')}
            className="md:col-span-4 gp-card p-7 text-left hover:border-[#B85A3A] cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-[#FAF0EB] text-[#B85A3A] flex items-center justify-center mb-5">
              <FileDown className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#0D332A] mb-2">
              05. Reports & Data Export
            </h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed">
              Generate monthly and annual sustainability summaries with full methodology tables in PDF or CSV format.
            </p>
          </button>
        </div>
      </section>

      {/* Climate Awareness / Learn Preview */}
      <section className="gp-container py-16 border-t border-[#D6DFD8]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-2">
              Climate awareness & methodology guides
            </h2>
            <p className="text-base text-[#4A5F56]">
              Plain-language explanations of grid intensity, transport modes, native forestry, and waste diversion.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('learn')}
            className="gp-btn-secondary self-start sm:self-auto"
          >
            View All Guides
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LEARN_ARTICLES.slice(0, 3).map((article) => (
            <button
              key={article.id}
              type="button"
              onClick={() => navigate('learn')}
              className="gp-card overflow-hidden text-left flex flex-col hover:border-[#1A6D82] cursor-pointer group"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#EBF0EC]">
                <SafeImage
                  src={article.imageUrl}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-[#1A6D82] font-medium mb-2">
                  {article.category} <span aria-hidden="true" className="text-[#8BA897]">·</span> <span className="text-[#4A5F56] font-normal">{article.readTime}</span>
                </p>
                <h3 className="font-display text-lg font-semibold text-[#0D332A] mb-2">
                  {article.title}
                </h3>
                <p className="text-sm text-[#4A5F56] leading-relaxed">
                  {article.summary}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="gp-container py-12">
        <div className="rounded-2xl bg-gradient-to-br from-[#0D332A] via-[#124438] to-[#1A5969] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mb-3">
              Start tracking your monthly carbon baseline today
            </h2>
            <p className="text-sm sm:text-base text-white/85 leading-relaxed">
              Create a free account to keep your carbon records, custom emission factors, goals, and tree plantation logs securely synced across sessions.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="px-6 py-3 rounded-xl bg-[#C47B16] text-white font-semibold text-sm hover:bg-[#A4640E] transition-colors cursor-pointer whitespace-nowrap"
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={enterDemoMode}
              className="px-6 py-3 rounded-xl border border-white/30 text-white font-semibold text-sm hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              Try Demo Mode
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
