import React, { useState } from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { LEARN_ARTICLES } from '../lib/seedData';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';

export const LearnPage: React.FC = () => {
  const { navigate } = useApp();
  const [selectedId, setSelectedId] = useState<string>(LEARN_ARTICLES[0].id);
  const active = LEARN_ARTICLES.find((a) => a.id === selectedId) || LEARN_ARTICLES[0];

  return (
    <div className="space-y-10">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-[#1F7558] mb-2">Climate Awareness & Methodology</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0D332A] tracking-tight mb-3">
          Learn how emissions are measured and reduced
        </h1>
        <p className="text-base text-[#4A5F56] leading-relaxed">
          Explore concise guides explaining India-specific electricity factors, transport benchmarks, waste methane diversion, and honest tree plantation stewardship.
        </p>
      </div>

      {/* Article Selector + Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-3">
          {LEARN_ARTICLES.map((article) => {
            const isSelected = article.id === active.id;
            return (
              <button
                key={article.id}
                type="button"
                onClick={() => setSelectedId(article.id)}
                className={`w-full text-left p-5 rounded-xl border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-white border-[#124438] shadow-sm'
                    : 'bg-white/70 border-[#D6DFD8] hover:border-[#8BA897]'
                }`}
              >
                <p className="text-xs text-[#4A5F56] mb-1.5">
                  {article.category} <span aria-hidden="true">·</span> {article.readTime}
                </p>
                <h2 className="font-display text-base font-semibold text-[#0D332A] leading-snug">
                  {article.title}
                </h2>
              </button>
            );
          })}
        </div>

        <article className="lg:col-span-8 gp-card overflow-hidden">
          <div className="aspect-[16/9] w-full overflow-hidden bg-[#EBF0EC]">
            <SafeImage
              src={active.imageUrl}
              alt={active.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="p-6 sm:p-10">
            <div className="flex items-center gap-2 text-xs text-[#4A5F56] mb-3">
              <BookOpen className="w-3.5 h-3.5 text-[#124438]" />
              <span>{active.category}</span>
              <span aria-hidden="true">·</span>
              <span>{active.readTime}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D332A] tracking-tight mb-4">
              {active.title}
            </h2>
            <p className="text-base text-[#2E4638] leading-relaxed font-medium mb-6">
              {active.summary}
            </p>

            <div className="space-y-4 text-[15px] text-[#3B5244] leading-[1.7] mb-8">
              {active.body.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="rounded-xl bg-[#EFF4F1] border border-[#D6DFD8] p-6 mb-6">
              <h3 className="font-display text-base font-semibold text-[#0D332A] mb-3">
                Key Takeaways
              </h3>
              <ul className="space-y-2 text-sm text-[#2E4638] list-disc pl-5">
                {active.keyTakeaways.map((point, idx) => (
                  <li key={idx}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6 border-t border-[#D6DFD8]">
              <p className="text-xs text-[#4A5F56]">Source: {active.sourceNote}</p>
              <button
                type="button"
                onClick={() => navigate('emission-factors')}
                className="gp-btn-primary text-sm"
              >
                Explore Emission Factors
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </div>

      {/* Quick Emission Comparison Reference */}
      <div className="gp-card p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#0D332A] mb-2">
          Quick Reference: Everyday Carbon Intensity Benchmarks
        </h2>
        <p className="text-sm text-[#4A5F56] mb-6">
          Illustrative baseline factors used across GreenPulse calculators. Always check regional and reporting-year metadata inside the Emission Factor Calculator.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-[#D6DFD8] text-xs font-semibold text-[#4A5F56]">
                <th className="py-3 pr-4">Activity</th>
                <th className="py-3 px-4">Unit</th>
                <th className="py-3 px-4 text-right">Factor (kg CO₂e)</th>
                <th className="py-3 pl-4">Source / Region</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBF0EC]">
              <tr>
                <td className="py-3 pr-4 font-medium text-[#132620]">Grid electricity</td>
                <td className="py-3 px-4 text-[#4A5F56]">kWh</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">0.727</td>
                <td className="py-3 pl-4 text-[#4A5F56]">CEA India v20.0 (2024)</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#132620]">Petrol (direct combustion)</td>
                <td className="py-3 px-4 text-[#4A5F56]">litre</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">2.2428</td>
                <td className="py-3 pl-4 text-[#4A5F56]">India GHG Program / IPCC</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#132620]">Diesel (direct combustion)</td>
                <td className="py-3 px-4 text-[#4A5F56]">litre</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">2.680</td>
                <td className="py-3 pl-4 text-[#4A5F56]">IPCC 2006 Reference</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#132620]">Electric metro rail</td>
                <td className="py-3 px-4 text-[#4A5F56]">passenger-km</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">0.028</td>
                <td className="py-3 pl-4 text-[#4A5F56]">Indian Metro Disclosures</td>
              </tr>
              <tr>
                <td className="py-3 pr-4 font-medium text-[#132620]">Municipal water & sewage</td>
                <td className="py-3 px-4 text-[#4A5F56]">1,000 litres (m³)</td>
                <td className="py-3 px-4 text-right font-mono tabular-nums">0.420</td>
                <td className="py-3 pl-4 text-[#4A5F56]">UK DESNZ 2024 Benchmark</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
