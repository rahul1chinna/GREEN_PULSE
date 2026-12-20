import React, { useMemo, useState } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { RotateCcw, Save, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateCarbonBreakdown,
  DEFAULT_CARBON_INPUTS,
  formatKg,
  formatTonnes,
  getReductionSuggestions,
} from '../lib/emissionFactors';
import type { CarbonInputs, DietType } from '../types';

type CalcTab = 'electricity' | 'transport' | 'food' | 'water' | 'waste';

const CATEGORY_COLORS = {
  Electricity: '#124438',
  Transport: '#1A6D82',
  Food: '#1F7558',
  Water: '#C47B16',
  Waste: '#B85A3A',
};

const TABS: { id: CalcTab; label: string }[] = [
  { id: 'electricity', label: 'Electricity' },
  { id: 'transport', label: 'Transportation' },
  { id: 'food', label: 'Food' },
  { id: 'water', label: 'Water' },
  { id: 'waste', label: 'Waste' },
];

export const CarbonCalculatorPage: React.FC = () => {
  const { carbonRecords, saveCarbonRecord, deleteCarbonRecord, user, isDemoMode, navigate } = useApp();
  const [activeTab, setActiveTab] = useState<CalcTab>('electricity');
  const [inputs, setInputs] = useState<CarbonInputs>(() => {
    const latest = carbonRecords[carbonRecords.length - 1];
    if (latest) {
      return {
        reportingPeriod: new Date().toISOString().slice(0, 7),
        electricityKwh: latest.electricityKwh,
        electricityBillInr: latest.electricityBillInr,
        gridFactor: latest.gridFactor,
        petrolLitres: latest.petrolLitres,
        dieselLitres: latest.dieselLitres,
        cngKg: latest.cngKg,
        twoWheelerKm: latest.twoWheelerKm,
        carKm: latest.carKm,
        busKm: latest.busKm,
        metroTrainKm: latest.metroTrainKm,
        airShortKm: latest.airShortKm,
        airLongKm: latest.airLongKm,
        evKwh: latest.evKwh,
        vegMeals: latest.vegMeals,
        nonVegMeals: latest.nonVegMeals,
        dairyLitres: latest.dairyLitres,
        foodWasteKg: latest.foodWasteKg,
        dietType: latest.dietType,
        waterLitres: latest.waterLitres,
        generalWasteKg: latest.generalWasteKg,
        recycledWasteKg: latest.recycledWasteKg,
        organicWasteKg: latest.organicWasteKg,
        plasticWasteKg: latest.plasticWasteKg,
        segregatesWaste: latest.segregatesWaste,
        notes: '',
      };
    }
    return DEFAULT_CARBON_INPUTS;
  });
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);

  const setNum = (field: keyof CarbonInputs, raw: string) => {
    const num = raw === '' ? 0 : Math.max(0, Number(raw));
    setInputs((prev) => ({ ...prev, [field]: Number.isFinite(num) ? num : 0 }));
  };

  const breakdown = useMemo(() => calculateCarbonBreakdown(inputs), [inputs]);
  const suggestions = useMemo(() => getReductionSuggestions(breakdown, inputs), [breakdown, inputs]);

  const pieData = useMemo(() => {
    const items = [
      { name: 'Electricity', value: breakdown.electricityKg, color: CATEGORY_COLORS.Electricity },
      { name: 'Transport', value: breakdown.transportKg, color: CATEGORY_COLORS.Transport },
      { name: 'Food', value: breakdown.foodKg, color: CATEGORY_COLORS.Food },
      { name: 'Water', value: breakdown.waterKg, color: CATEGORY_COLORS.Water },
      { name: 'Waste', value: breakdown.wasteKg, color: CATEGORY_COLORS.Waste },
    ];
    return items.filter((i) => i.value > 0);
  }, [breakdown]);

  const comparisonData = useMemo(() => {
    const recent = carbonRecords.slice(-5).map((r) => ({
      period: r.reportingPeriod,
      totalKg: Math.round(r.totalKg * 10) / 10,
    }));
    return [
      ...recent.filter((r) => r.period !== inputs.reportingPeriod),
      { period: `${inputs.reportingPeriod}*`, totalKg: Math.round(breakdown.totalKg * 10) / 10 },
    ];
  }, [breakdown.totalKg, carbonRecords, inputs.reportingPeriod]);

  const previousMonth = useMemo(() => {
    const earlier = carbonRecords.filter((r) => r.reportingPeriod < inputs.reportingPeriod);
    return earlier.length > 0 ? earlier[earlier.length - 1] : null;
  }, [carbonRecords, inputs.reportingPeriod]);

  const monthDeltaPct = useMemo(() => {
    if (!previousMonth || previousMonth.totalKg <= 0) return null;
    return ((breakdown.totalKg - previousMonth.totalKg) / previousMonth.totalKg) * 100;
  }, [breakdown.totalKg, previousMonth]);

  const handleSave = async () => {
    if (!user && !isDemoMode) {
      navigate('auth');
      return;
    }
    setSaving(true);
    try {
      const existingMatch = editingId
        ? editingId
        : carbonRecords.find((r) => r.reportingPeriod === inputs.reportingPeriod)?.id;
      const ok = await saveCarbonRecord(inputs, breakdown, existingMatch);
      if (ok) {
        setEditingId(undefined);
      }
    } finally {
      setSaving(false);
    }
  };

  const loadRecordForEdit = (recordId: string) => {
    const r = carbonRecords.find((item) => item.id === recordId);
    if (!r) return;
    setEditingId(r.id);
    setInputs({
      reportingPeriod: r.reportingPeriod,
      electricityKwh: r.electricityKwh,
      electricityBillInr: r.electricityBillInr,
      gridFactor: r.gridFactor,
      petrolLitres: r.petrolLitres,
      dieselLitres: r.dieselLitres,
      cngKg: r.cngKg,
      twoWheelerKm: r.twoWheelerKm,
      carKm: r.carKm,
      busKm: r.busKm,
      metroTrainKm: r.metroTrainKm,
      airShortKm: r.airShortKm,
      airLongKm: r.airLongKm,
      evKwh: r.evKwh,
      vegMeals: r.vegMeals,
      nonVegMeals: r.nonVegMeals,
      dairyLitres: r.dairyLitres,
      foodWasteKg: r.foodWasteKg,
      dietType: r.dietType,
      waterLitres: r.waterLitres,
      generalWasteKg: r.generalWasteKg,
      recycledWasteKg: r.recycledWasteKg,
      organicWasteKg: r.organicWasteKg,
      plasticWasteKg: r.plasticWasteKg,
      segregatesWaste: r.segregatesWaste,
      notes: r.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setEditingId(undefined);
    setInputs(DEFAULT_CARBON_INPUTS);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            Carbon Footprint Calculator
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Dynamic monthly calculator using Total Emissions = Activity Data × Emission Factor.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button type="button" onClick={handleReset} className="gp-btn-secondary text-sm py-2 px-3.5">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="gp-btn-primary text-sm py-2 px-4"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : editingId ? 'Update Month' : 'Save Month'}
          </button>
        </div>
      </div>

      {/* Main Split: Inputs (7) | Live Results (5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* Reporting Period Bar */}
          <div className="gp-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <label htmlFor="reporting-period" className="block text-sm font-semibold text-[#132620]">
                Reporting Month
              </label>
              <p className="text-xs text-[#4A5F56]">Choose which month to record or update.</p>
            </div>
            <input
              id="reporting-period"
              type="month"
              value={inputs.reportingPeriod}
              onChange={(e) => {
                setEditingId(undefined);
                setInputs((p) => ({ ...p, reportingPeriod: e.target.value }));
              }}
              className="gp-input sm:w-48 font-mono tabular-nums"
            />
          </div>

          {/* Section Tabs */}
          <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#EBF0EC] rounded-xl" role="tablist">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 min-w-[92px] py-2 px-3 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56] hover:text-[#132620]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Section Inputs */}
          <div className="gp-card p-6 sm:p-7 space-y-5">
            {activeTab === 'electricity' && (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0D332A]">Electricity Consumption</h2>
                  <p className="text-xs text-[#4A5F56] mt-1">
                    Default grid factor uses CEA India CO₂ Baseline Database v20.0 (0.727 kg CO₂/kWh).
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="elec-kwh" className="block text-sm font-medium text-[#132620] mb-1.5">
                      Monthly Consumption (kWh)
                    </label>
                    <input
                      id="elec-kwh"
                      type="number"
                      min={0}
                      max={100000}
                      value={inputs.electricityKwh || ''}
                      onChange={(e) => setNum('electricityKwh', e.target.value)}
                      className="gp-input font-mono tabular-nums"
                      placeholder="e.g. 220"
                    />
                  </div>
                  <div>
                    <label htmlFor="elec-bill" className="block text-sm font-medium text-[#132620] mb-1.5">
                      Electricity Bill (₹, optional reference)
                    </label>
                    <input
                      id="elec-bill"
                      type="number"
                      min={0}
                      value={inputs.electricityBillInr || ''}
                      onChange={(e) => setNum('electricityBillInr', e.target.value)}
                      className="gp-input font-mono tabular-nums"
                      placeholder="e.g. 1800"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="elec-factor" className="block text-sm font-medium text-[#132620] mb-1.5">
                    Grid Emission Factor (kg CO₂/kWh)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="elec-factor"
                      type="number"
                      step="0.001"
                      min={0}
                      max={5}
                      value={inputs.gridFactor}
                      onChange={(e) => setNum('gridFactor', e.target.value)}
                      className="gp-input font-mono tabular-nums sm:w-44"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setInputs((p) => ({ ...p, gridFactor: 0.727 }))}
                        className="px-3 py-2 rounded-lg border border-[#C5D3C9] text-xs font-medium text-[#124438] hover:bg-[#EBF0EC] cursor-pointer whitespace-nowrap"
                      >
                        India CEA (0.727)
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputs((p) => ({ ...p, gridFactor: 0.0 }))}
                        className="px-3 py-2 rounded-lg border border-[#C5D3C9] text-xs font-medium text-[#124438] hover:bg-[#EBF0EC] cursor-pointer whitespace-nowrap"
                      >
                        Solar (0.000)
                      </button>
                      <button
                        type="button"
                        onClick={() => setInputs((p) => ({ ...p, gridFactor: 0.207 }))}
                        className="px-3 py-2 rounded-lg border border-[#C5D3C9] text-xs font-medium text-[#124438] hover:bg-[#EBF0EC] cursor-pointer whitespace-nowrap"
                      >
                        UK Avg (0.207)
                      </button>
                    </div>
                  </div>
                </div>
                <div className="pt-4 border-t border-[#EBF0EC] flex items-center justify-between text-sm">
                  <span className="text-[#4A5F56]">Calculated Electricity CO₂e</span>
                  <span className="font-mono font-semibold text-[#0D332A] tabular-nums">
                    {inputs.electricityKwh} × {inputs.gridFactor} = {formatKg(breakdown.electricityKg)}
                  </span>
                </div>
              </>
            )}

            {activeTab === 'transport' && (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0D332A]">Transportation</h2>
                  <p className="text-xs text-[#4A5F56] mt-1">
                    Avoid double-counting: enter either fuel litres OR vehicle km for the same personal vehicle trips.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="t-petrol" className="block text-sm font-medium text-[#132620] mb-1">
                      Petrol (litres)
                    </label>
                    <input id="t-petrol" type="number" min={0} value={inputs.petrolLitres || ''} onChange={(e) => setNum('petrolLitres', e.target.value)} className="gp-input font-mono tabular-nums" />
                    <span className="text-[11px] text-[#4A5F56]">2.2428 kg CO₂/L</span>
                  </div>
                  <div>
                    <label htmlFor="t-diesel" className="block text-sm font-medium text-[#132620] mb-1">
                      Diesel (litres)
                    </label>
                    <input id="t-diesel" type="number" min={0} value={inputs.dieselLitres || ''} onChange={(e) => setNum('dieselLitres', e.target.value)} className="gp-input font-mono tabular-nums" />
                    <span className="text-[11px] text-[#4A5F56]">2.68 kg CO₂/L</span>
                  </div>
                  <div>
                    <label htmlFor="t-cng" className="block text-sm font-medium text-[#132620] mb-1">
                      CNG (kg)
                    </label>
                    <input id="t-cng" type="number" min={0} value={inputs.cngKg || ''} onChange={(e) => setNum('cngKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                    <span className="text-[11px] text-[#4A5F56]">2.75 kg CO₂/kg</span>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EBF0EC]">
                  <div>
                    <label htmlFor="t-2w" className="block text-sm font-medium text-[#132620] mb-1">Two-Wheeler Travel (km)</label>
                    <input id="t-2w" type="number" min={0} value={inputs.twoWheelerKm || ''} onChange={(e) => setNum('twoWheelerKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="t-car" className="block text-sm font-medium text-[#132620] mb-1">Car Travel (km, if fuel not entered)</label>
                    <input id="t-car" type="number" min={0} value={inputs.carKm || ''} onChange={(e) => setNum('carKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="t-bus" className="block text-sm font-medium text-[#132620] mb-1">Bus Travel (km)</label>
                    <input id="t-bus" type="number" min={0} value={inputs.busKm || ''} onChange={(e) => setNum('busKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="t-metro" className="block text-sm font-medium text-[#132620] mb-1">Metro & Train Travel (km)</label>
                    <input id="t-metro" type="number" min={0} value={inputs.metroTrainKm || ''} onChange={(e) => setNum('metroTrainKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="t-air-s" className="block text-sm font-medium text-[#132620] mb-1">Domestic Flights (km)</label>
                    <input id="t-air-s" type="number" min={0} value={inputs.airShortKm || ''} onChange={(e) => setNum('airShortKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="t-air-l" className="block text-sm font-medium text-[#132620] mb-1">International Flights (km)</label>
                    <input id="t-air-l" type="number" min={0} value={inputs.airLongKm || ''} onChange={(e) => setNum('airLongKm', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="t-ev" className="block text-sm font-medium text-[#132620] mb-1">
                      EV Charging Outside Home Meter (kWh)
                    </label>
                    <input id="t-ev" type="number" min={0} value={inputs.evKwh || ''} onChange={(e) => setNum('evKwh', e.target.value)} className="gp-input font-mono tabular-nums sm:w-56" />
                    <p className="text-[11px] text-[#4A5F56] mt-1">Leave at 0 if home charging is already on your household electricity bill.</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-[#EBF0EC] flex items-center justify-between text-sm">
                  <span className="text-[#4A5F56]">Calculated Transport CO₂e</span>
                  <span className="font-mono font-semibold text-[#0D332A] tabular-nums">{formatKg(breakdown.transportKg)}</span>
                </div>
              </>
            )}

            {activeTab === 'food' && (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0D332A]">Food Consumption</h2>
                  <p className="text-xs text-[#4A5F56] mt-1">
                    Estimated using Poore & Nemecek (2018) adapted meal averages and FAO dairy/food-waste benchmarks.
                  </p>
                </div>
                <div>
                  <label htmlFor="f-diet" className="block text-sm font-medium text-[#132620] mb-1.5">Primary Dietary Habit</label>
                  <select
                    id="f-diet"
                    value={inputs.dietType}
                    onChange={(e) => setInputs((p) => ({ ...p, dietType: e.target.value as DietType }))}
                    className="gp-input sm:w-64"
                  >
                    <option value="vegan">Vegan</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="mixed">Mixed (Occasional Non-Veg)</option>
                    <option value="high-meat">Frequent Meat Consumption</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="f-veg" className="block text-sm font-medium text-[#132620] mb-1">Vegetarian Meals / Month</label>
                    <input id="f-veg" type="number" min={0} value={inputs.vegMeals || ''} onChange={(e) => setNum('vegMeals', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="f-nonveg" className="block text-sm font-medium text-[#132620] mb-1">Non-Vegetarian Meals / Month</label>
                    <input id="f-nonveg" type="number" min={0} value={inputs.nonVegMeals || ''} onChange={(e) => setNum('nonVegMeals', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="f-dairy" className="block text-sm font-medium text-[#132620] mb-1">Dairy Consumption (litres/month)</label>
                    <input id="f-dairy" type="number" min={0} value={inputs.dairyLitres || ''} onChange={(e) => setNum('dairyLitres', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="f-waste" className="block text-sm font-medium text-[#132620] mb-1">Avoidable Food Waste (kg/month)</label>
                    <input id="f-waste" type="number" min={0} value={inputs.foodWasteKg || ''} onChange={(e) => setNum('foodWasteKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                </div>
                <div className="pt-4 border-t border-[#EBF0EC] flex items-center justify-between text-sm">
                  <span className="text-[#4A5F56]">Calculated Food CO₂e</span>
                  <span className="font-mono font-semibold text-[#0D332A] tabular-nums">{formatKg(breakdown.foodKg)}</span>
                </div>
              </>
            )}

            {activeTab === 'water' && (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0D332A]">Water Consumption</h2>
                  <p className="text-xs text-[#4A5F56] mt-1">
                    Uses documented UK DESNZ 2024 municipal water supply & sewage treatment benchmark (0.42 kg CO₂e per 1,000 litres / m³). Water heating is already accounted under Electricity.
                  </p>
                </div>
                <div>
                  <label htmlFor="w-litres" className="block text-sm font-medium text-[#132620] mb-1.5">
                    Monthly Water Consumption (litres)
                  </label>
                  <input
                    id="w-litres"
                    type="number"
                    min={0}
                    step="100"
                    value={inputs.waterLitres || ''}
                    onChange={(e) => setNum('waterLitres', e.target.value)}
                    className="gp-input font-mono tabular-nums sm:w-64"
                    placeholder="e.g. 12000"
                  />
                  <p className="text-xs text-[#4A5F56] mt-2">
                    Reference: An urban household of 3 typically uses 9,000–16,000 litres (9–16 m³) per month.
                  </p>
                </div>
                <div className="pt-4 border-t border-[#EBF0EC] flex items-center justify-between text-sm">
                  <span className="text-[#4A5F56]">Calculated Water CO₂e</span>
                  <span className="font-mono font-semibold text-[#0D332A] tabular-nums">
                    {(inputs.waterLitres / 1000).toFixed(1)} m³ × 0.42 = {formatKg(breakdown.waterKg)}
                  </span>
                </div>
              </>
            )}

            {activeTab === 'waste' && (
              <>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#0D332A]">Waste Management</h2>
                  <p className="text-xs text-[#4A5F56] mt-1">
                    Separate dry recyclables and composted wet waste from landfill general waste to avoid double-counting.
                  </p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="ws-gen" className="block text-sm font-medium text-[#132620] mb-1">General Landfill Waste (kg)</label>
                    <input id="ws-gen" type="number" min={0} value={inputs.generalWasteKg || ''} onChange={(e) => setNum('generalWasteKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="ws-rec" className="block text-sm font-medium text-[#132620] mb-1">Recycled Dry Waste (kg)</label>
                    <input id="ws-rec" type="number" min={0} value={inputs.recycledWasteKg || ''} onChange={(e) => setNum('recycledWasteKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="ws-org" className="block text-sm font-medium text-[#132620] mb-1">Composted Organic Waste (kg)</label>
                    <input id="ws-org" type="number" min={0} value={inputs.organicWasteKg || ''} onChange={(e) => setNum('organicWasteKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                  <div>
                    <label htmlFor="ws-plas" className="block text-sm font-medium text-[#132620] mb-1">Single-Use Plastic Waste (kg)</label>
                    <input id="ws-plas" type="number" min={0} value={inputs.plasticWasteKg || ''} onChange={(e) => setNum('plasticWasteKg', e.target.value)} className="gp-input font-mono tabular-nums" />
                  </div>
                </div>
                <label className="flex items-start gap-3 p-4 rounded-xl bg-[#EFF4F1] border border-[#D6DFD8] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inputs.segregatesWaste}
                    onChange={(e) => setInputs((p) => ({ ...p, segregatesWaste: e.target.checked }))}
                    className="mt-1 h-4 w-4 accent-[#124438]"
                  />
                  <div>
                    <span className="text-sm font-medium text-[#132620]">I segregate wet and dry waste at source</span>
                    <p className="text-xs text-[#4A5F56] mt-0.5">
                      Applies a 15% landfill methane-reduction adjustment on general waste due to cleaner stream separation.
                    </p>
                  </div>
                </label>
                <div>
                  <label htmlFor="ws-notes" className="block text-sm font-medium text-[#132620] mb-1">Notes (optional)</label>
                  <input
                    id="ws-notes"
                    type="text"
                    maxLength={500}
                    value={inputs.notes}
                    onChange={(e) => setInputs((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="e.g. Summer AC usage higher in May"
                    className="gp-input"
                  />
                </div>
                <div className="pt-4 border-t border-[#EBF0EC] flex items-center justify-between text-sm">
                  <span className="text-[#4A5F56]">Calculated Waste CO₂e</span>
                  <span className="font-mono font-semibold text-[#0D332A] tabular-nums">{formatKg(breakdown.wasteKg)}</span>
                </div>
              </>
            )}
          </div>

          {/* Suggestions Card */}
          <div className="gp-card p-6">
            <h3 className="font-display text-lg font-semibold text-[#0D332A] mb-3">
              Suggestions to reduce your footprint
            </h3>
            <ul className="space-y-2.5 text-sm text-[#354C42] list-disc pl-5">
              {suggestions.map((s, idx) => (
                <li key={idx} className="leading-relaxed">{s}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right Live Results Panel */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0D332A] via-[#124438] to-[#1A5969] text-white border border-[#124438]">
            <p className="text-xs text-[#F0B45A] font-medium mb-1">Total Monthly Carbon Footprint</p>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-4xl font-semibold tabular-nums">
                {breakdown.totalKg.toLocaleString('en-IN', { maximumFractionDigits: 1 })}
              </span>
              <span className="text-sm text-white/80">kg CO₂e / month</span>
            </div>
            <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-white/75">Annual Estimate</p>
                <p className="font-mono text-lg font-semibold tabular-nums">
                  {formatTonnes(breakdown.annualEstKg)} / yr
                </p>
              </div>
              <div>
                <p className="text-xs text-white/75">vs Previous Month</p>
                <p className="font-mono text-lg font-semibold tabular-nums text-[#F0B45A]">
                  {monthDeltaPct === null
                    ? 'Baseline'
                    : `${monthDeltaPct > 0 ? '+' : ''}${monthDeltaPct.toFixed(1)}%`}
                </p>
              </div>
            </div>
          </div>

          {/* Breakdown Chart & Share List */}
          <div className="gp-card p-6">
            <h3 className="font-display text-base font-semibold text-[#0D332A] mb-4">
              Category Contribution
            </h3>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={82}
                    paddingAngle={2}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown) => `${Number(value).toFixed(1)} kg CO₂e`}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #d6dfd8',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
              {[
                { name: 'Electricity', val: breakdown.electricityKg, color: CATEGORY_COLORS.Electricity },
                { name: 'Transport', val: breakdown.transportKg, color: CATEGORY_COLORS.Transport },
                { name: 'Food', val: breakdown.foodKg, color: CATEGORY_COLORS.Food },
                { name: 'Water', val: breakdown.waterKg, color: CATEGORY_COLORS.Water },
                { name: 'Waste', val: breakdown.wasteKg, color: CATEGORY_COLORS.Waste },
              ].map((row) => {
                const pct = breakdown.totalKg > 0 ? (row.val / breakdown.totalKg) * 100 : 0;
                return (
                  <div key={row.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-[#132620]">{row.name}</span>
                      <span className="font-mono text-[#4A5F56] tabular-nums">
                        {row.val.toFixed(1)} kg · {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EBF0EC] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, pct)}%`, backgroundColor: row.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Comparison Chart */}
          <div className="gp-card p-6">
            <h3 className="font-display text-base font-semibold text-[#0D332A] mb-1">
              Comparison With Previous Months
            </h3>
            <p className="text-xs text-[#4A5F56] mb-4">Asterisk (*) indicates current unsaved/draft calculation.</p>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    formatter={(value: unknown) => `${Number(value).toFixed(1)} kg CO₂e`}
                    contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }}
                  />
                  <Bar dataKey="totalKg" fill="#1A6D82" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Monthly History */}
      {carbonRecords.length > 0 && (
        <div className="gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-4">
            Saved Monthly Records
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#D6DFD8] text-xs font-semibold text-[#4A5F56]">
                  <th className="py-2.5 pr-4">Month</th>
                  <th className="py-2.5 px-3 text-right">Electricity</th>
                  <th className="py-2.5 px-3 text-right">Transport</th>
                  <th className="py-2.5 px-3 text-right">Food</th>
                  <th className="py-2.5 px-3 text-right">Water</th>
                  <th className="py-2.5 px-3 text-right">Waste</th>
                  <th className="py-2.5 px-3 text-right">Total (kg)</th>
                  <th className="py-2.5 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF0EC]">
                {carbonRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-[#F5F7F4]">
                    <td className="py-3 pr-4 font-mono font-medium text-[#132620] tabular-nums">{r.reportingPeriod}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{r.electricityKg.toFixed(1)}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{r.transportKg.toFixed(1)}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{r.foodKg.toFixed(1)}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{r.waterKg.toFixed(1)}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">{r.wasteKg.toFixed(1)}</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-[#0D332A] tabular-nums">{r.totalKg.toFixed(1)}</td>
                    <td className="py-3 pl-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => loadRecordForEdit(r.id)}
                        className="text-xs font-semibold text-[#124438] hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCarbonRecord(r.id)}
                        className="text-xs text-[#B42318] hover:text-red-800 inline-flex items-center align-middle cursor-pointer"
                        aria-label={`Delete ${r.reportingPeriod} record`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
