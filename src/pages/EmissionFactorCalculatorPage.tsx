import React, { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AUTHORITATIVE_EMISSION_FACTORS, formatKg, formatTonnes } from '../lib/emissionFactors';
import type { EmissionCategory, EmissionFactorItem } from '../types';

const CATEGORIES: EmissionCategory[] = [
  'Electricity',
  'Petrol',
  'Diesel',
  'CNG',
  'Public Transportation',
  'Air Travel',
  'Food',
  'Water',
  'Waste',
  'Other Activities',
];

export const EmissionFactorCalculatorPage: React.FC = () => {
  const { customFactors, addCustomFactor, deleteCustomFactor, user, isDemoMode, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<EmissionCategory>('Electricity');
  const [selectedFactorId, setSelectedFactorId] = useState<string>(AUTHORITATIVE_EMISSION_FACTORS[0].id);
  const [quantity, setQuantity] = useState<number>(100);
  const [overrideFactor, setOverrideFactor] = useState<string>('');

  // Custom factor creator state
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [newActivity, setNewActivity] = useState('');
  const [newUnit, setNewUnit] = useState('unit');
  const [newFactorVal, setNewFactorVal] = useState('');
  const [newRegion, setNewRegion] = useState('India');
  const [newSource, setNewSource] = useState('');
  const [newYear, setNewYear] = useState('2024');
  const [savingCustom, setSavingCustom] = useState(false);

  const allFactors = useMemo<EmissionFactorItem[]>(
    () => [...AUTHORITATIVE_EMISSION_FACTORS, ...customFactors],
    [customFactors]
  );

  const categoryFactors = useMemo(
    () => allFactors.filter((f) => f.category === selectedCategory),
    [allFactors, selectedCategory]
  );

  const activeFactor = useMemo(() => {
    return (
      categoryFactors.find((f) => f.id === selectedFactorId) ||
      categoryFactors[0] ||
      AUTHORITATIVE_EMISSION_FACTORS[0]
    );
  }, [categoryFactors, selectedFactorId]);

  const effectiveFactor = useMemo(() => {
    const parsed = Number(overrideFactor);
    if (overrideFactor.trim() !== '' && Number.isFinite(parsed) && parsed >= 0) {
      return parsed;
    }
    return activeFactor.emissionFactor;
  }, [activeFactor.emissionFactor, overrideFactor]);

  const calculatedKg = Math.max(0, quantity) * effectiveFactor;

  const handleCategoryChange = (cat: EmissionCategory) => {
    setSelectedCategory(cat);
    const first = allFactors.find((f) => f.category === cat);
    if (first) setSelectedFactorId(first.id);
    setOverrideFactor('');
    if (cat === 'Petrol') setQuantity(25);
    else if (cat === 'Electricity') setQuantity(100);
    else if (cat === 'Water') setQuantity(12);
    else setQuantity(10);
  };

  const handleSaveCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user && !isDemoMode) {
      navigate('auth');
      return;
    }
    const factorNum = Number(newFactorVal);
    if (!newActivity.trim() || !newUnit.trim() || !Number.isFinite(factorNum) || factorNum < 0) return;

    setSavingCustom(true);
    try {
      const ok = await addCustomFactor({
        category: selectedCategory,
        activity: newActivity.trim(),
        unit: newUnit.trim(),
        emissionFactor: factorNum,
        geographicalRegion: newRegion.trim() || 'India',
        source: newSource.trim() || 'User-provided documentation',
        reportingYear: Number(newYear) || 2024,
        scope: 'Scope 3',
        methodology: 'Custom user-entered factor.',
        limitations: 'User-entered; verify against official registry before external disclosure.',
        doubleCountingNote: 'Ensure no overlap with standard activity categories.',
      });
      if (ok) {
        setShowCustomForm(false);
        setNewActivity('');
        setNewFactorVal('');
        setNewSource('');
      }
    } finally {
      setSavingCustom(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            Emission Factor Calculator
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Inspect authoritative India-specific and international conversion factors, override values transparently, or save custom factors to your account.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCustomForm((v) => !v)}
          className="gp-btn-secondary text-sm self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Custom Factor
        </button>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#124438] text-white border-[#124438]'
                  : 'bg-white text-[#354C42] border-[#D6DFD8] hover:border-[#8BA897]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Optional Custom Factor Drawer */}
      {showCustomForm && (
        <form onSubmit={(e) => void handleSaveCustom(e)} className="gp-card p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#0D332A]">
            Save Custom Emission Factor ({selectedCategory})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Activity Name</label>
              <input
                type="text"
                required
                value={newActivity}
                onChange={(e) => setNewActivity(e.target.value)}
                placeholder="e.g. Campus Diesel Generator"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Unit</label>
              <input
                type="text"
                required
                value={newUnit}
                onChange={(e) => setNewUnit(e.target.value)}
                placeholder="e.g. litre, kWh, kg"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Factor (kg CO₂e / unit)</label>
              <input
                type="number"
                required
                step="0.0001"
                min="0"
                value={newFactorVal}
                onChange={(e) => setNewFactorVal(e.target.value)}
                placeholder="e.g. 2.68"
                className="gp-input font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Geographical Region</label>
              <input
                type="text"
                required
                value={newRegion}
                onChange={(e) => setNewRegion(e.target.value)}
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Source Citation</label>
              <input
                type="text"
                required
                value={newSource}
                onChange={(e) => setNewSource(e.target.value)}
                placeholder="e.g. Utility Disclosure PDF"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Reporting Year</label>
              <input
                type="number"
                required
                min="1990"
                max="2100"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                className="gp-input font-mono tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setShowCustomForm(false)} className="gp-btn-secondary text-sm">
              Cancel
            </button>
            <button type="submit" disabled={savingCustom} className="gp-btn-primary text-sm">
              {savingCustom ? 'Saving...' : 'Save Factor'}
            </button>
          </div>
        </form>
      )}

      {/* Interactive Calculator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 gp-card p-6 sm:p-7 space-y-6">
          <div>
            <label htmlFor="ef-select" className="block text-sm font-medium text-[#132620] mb-1.5">
              Select Activity & Emission Factor
            </label>
            <select
              id="ef-select"
              value={activeFactor.id}
              onChange={(e) => {
                setSelectedFactorId(e.target.value);
                setOverrideFactor('');
              }}
              className="gp-input"
            >
              {categoryFactors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.activity} ({f.emissionFactor} kg CO₂e/{f.unit}) {f.isCustom ? '[Custom]' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor="ef-qty" className="block text-sm font-medium text-[#132620] mb-1.5">
                Quantity Consumed ({activeFactor.unit})
              </label>
              <input
                id="ef-qty"
                type="number"
                min={0}
                step="any"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(0, Number(e.target.value) || 0))}
                className="gp-input font-mono tabular-nums"
              />
            </div>

            <div>
              <label htmlFor="ef-override" className="block text-sm font-medium text-[#132620] mb-1.5">
                Custom Factor Override (optional)
              </label>
              <input
                id="ef-override"
                type="number"
                min={0}
                step="0.0001"
                value={overrideFactor}
                onChange={(e) => setOverrideFactor(e.target.value)}
                placeholder={`Default: ${activeFactor.emissionFactor}`}
                className="gp-input font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Calculation Formula Display */}
          <div className="rounded-xl bg-gradient-to-br from-[#0D332A] via-[#124438] to-[#1A5969] text-white p-6">
            <p className="text-xs text-[#F0B45A] font-medium mb-2">Formula Calculation</p>
            <p className="font-mono text-sm sm:text-base text-white/95 tabular-nums mb-4">
              {quantity.toLocaleString('en-IN')} {activeFactor.unit} × {effectiveFactor} kg CO₂e/{activeFactor.unit}
            </p>
            <div className="flex flex-wrap items-baseline justify-between gap-4 pt-4 border-t border-white/15">
              <div>
                <p className="text-xs text-white/75">Calculated CO₂ Equivalent</p>
                <p className="font-mono text-3xl font-semibold tabular-nums">{formatKg(calculatedKg)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-white/75">In Metric Tonnes</p>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#F0B45A]">{formatTonnes(calculatedKg)}</p>
              </div>
            </div>
          </div>

          {/* Transparency & Metadata */}
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm border-b border-[#EBF0EC] pb-4">
              <div>
                <p className="text-xs text-[#4A5F56]">Region</p>
                <p className="font-medium text-[#132620] mt-0.5">{activeFactor.geographicalRegion}</p>
              </div>
              <div>
                <p className="text-xs text-[#4A5F56]">Reporting Year</p>
                <p className="font-mono font-medium text-[#132620] mt-0.5 tabular-nums">{activeFactor.reportingYear}</p>
              </div>
              <div>
                <p className="text-xs text-[#4A5F56]">GHG Protocol Scope</p>
                <p className="font-medium text-[#132620] mt-0.5">{activeFactor.scope}</p>
              </div>
            </div>

            <div className="text-sm space-y-3">
              <div>
                <p className="font-semibold text-[#132620]">Source of Emission Factor</p>
                <p className="text-[#4A5F56] mt-0.5">
                  {activeFactor.source}
                  {overrideFactor.trim() !== '' && ' (Note: currently overridden by custom value entered above.)'}
                </p>
              </div>
              <div>
                <p className="font-semibold text-[#132620]">Calculation Explanation</p>
                <p className="text-[#4A5F56] mt-0.5">{activeFactor.methodology}</p>
              </div>
              <div>
                <p className="font-semibold text-[#132620]">Assumptions & Limitations</p>
                <p className="text-[#4A5F56] mt-0.5">{activeFactor.limitations}</p>
              </div>
              <div className="p-4 rounded-xl bg-[#EFF4F1] border border-[#D6DFD8]">
                <p className="font-semibold text-[#0D332A] text-xs mb-1">Double-Counting Guard</p>
                <p className="text-xs text-[#354C42]">{activeFactor.doubleCountingNote}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Reference Table for Category */}
        <div className="lg:col-span-5 space-y-6">
          <div className="gp-card p-6">
            <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-1">
              {selectedCategory} Reference Registry
            </h2>
            <p className="text-xs text-[#4A5F56] mb-4">
              Click any factor row to load it into the calculator.
            </p>
            <div className="divide-y divide-[#EBF0EC]">
              {categoryFactors.map((f) => {
                const isSelected = f.id === activeFactor.id;
                return (
                  <div
                    key={f.id}
                    className={`py-3.5 px-2.5 rounded-lg transition-colors ${
                      isSelected ? 'bg-[#EBF0EC]' : 'hover:bg-[#F5F7F4]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFactorId(f.id);
                          setOverrideFactor('');
                        }}
                        className="text-left flex-1 cursor-pointer"
                      >
                        <p className="text-sm font-medium text-[#132620] leading-snug">{f.activity}</p>
                        <p className="text-xs text-[#4A5F56] mt-1">
                          {f.geographicalRegion} <span aria-hidden="true">·</span> {f.reportingYear}
                          {f.isCustom && (
                            <>
                              {' '}
                              <span aria-hidden="true">·</span> Custom
                            </>
                          )}
                        </p>
                      </button>
                      <div className="text-right shrink-0 flex flex-col items-end gap-1">
                        <span className="font-mono text-sm font-semibold text-[#0D332A] tabular-nums">
                          {f.emissionFactor}
                        </span>
                        <span className="text-[11px] text-[#4A5F56]">kg/{f.unit}</span>
                        {f.isCustom && (
                          <button
                            type="button"
                            onClick={() => void deleteCustomFactor(f.id)}
                            className="text-[#B42318] hover:text-red-800 mt-1 cursor-pointer"
                            aria-label="Delete custom factor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="gp-card p-6 bg-[#EFF4F1]">
            <h3 className="font-display text-base font-semibold text-[#0D332A] mb-2">
              Worked Examples
            </h3>
            <div className="space-y-3 text-xs text-[#354C42] font-mono tabular-nums">
              <div className="pb-2 border-b border-[#D6DFD8]">
                <span className="font-sans font-medium text-[#132620] block mb-0.5">India Grid Electricity (CEA v20.0)</span>
                100 kWh × 0.727 kg CO₂/kWh = 72.7 kg CO₂
              </div>
              <div>
                <span className="font-sans font-medium text-[#132620] block mb-0.5">Petrol Direct Combustion</span>
                25 litres × 2.2428 kg CO₂/litre = 56.07 kg CO₂
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
