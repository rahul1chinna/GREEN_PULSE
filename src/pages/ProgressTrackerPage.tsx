import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, CheckCircle2, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { UserGoal } from '../types';

type TimeView = 'daily' | 'weekly' | 'monthly' | 'annual';

const PRESET_GOALS = [
  { goalName: 'Reduce electricity consumption by 15%', category: 'Electricity', targetValue: 15, unit: '%' },
  { goalName: 'Reduce transportation emissions by 10%', category: 'Transportation', targetValue: 10, unit: '%' },
  { goalName: 'Plant 10 native trees', category: 'Tree Plantation', targetValue: 10, unit: 'trees' },
  { goalName: 'Complete 20 eco-friendly activities', category: 'Eco Actions', targetValue: 20, unit: 'actions' },
];

export const ProgressTrackerPage: React.FC = () => {
  const { carbonRecords, ecoActivities, userGoals, addGoal, updateGoal, deleteGoal, treeLogs, user, isDemoMode, navigate } = useApp();
  const [timeView, setTimeView] = useState<TimeView>('monthly');
  const [showGoalForm, setShowGoalForm] = useState(false);

  const [goalName, setGoalName] = useState('');
  const [category, setCategory] = useState('Electricity');
  const [targetValue, setTargetValue] = useState('15');
  const [currentProgress, setCurrentProgress] = useState('0');
  const [unit, setUnit] = useState('%');
  const [deadline, setDeadline] = useState(() => {
    const d = new Date();
    d.setMonth(d.getMonth() + 3);
    return d.toISOString().slice(0, 10);
  });
  const [savingGoal, setSavingGoal] = useState(false);

  const latest = carbonRecords[carbonRecords.length - 1] || null;
  const baseline = carbonRecords[0] || null;

  const totalReductionKg = useMemo(() => {
    if (!baseline || !latest || baseline.id === latest.id) return 0;
    return Math.max(0, baseline.totalKg - latest.totalKg);
  }, [baseline, latest]);

  const reductionPct = useMemo(() => {
    if (!baseline || !latest || baseline.id === latest.id || baseline.totalKg <= 0) return 0;
    return ((baseline.totalKg - latest.totalKg) / baseline.totalKg) * 100;
  }, [baseline, latest]);

  const ecoStreak = useMemo(() => {
    const unique = Array.from(new Set(ecoActivities.map((a) => a.completedDate))).sort((a, b) => b.localeCompare(a));
    if (unique.length === 0) return 0;
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 60; i++) {
      const key = cursor.toISOString().slice(0, 10);
      if (unique.includes(key)) {
        streak++;
        cursor.setDate(cursor.getDate() - 1);
      } else if (i === 0) {
        cursor.setDate(cursor.getDate() - 1);
      } else {
        break;
      }
    }
    return streak;
  }, [ecoActivities]);

  const emissionSeriesData = useMemo(() => {
    if (timeView === 'annual') {
      const yearly = new Map<string, number>();
      carbonRecords.forEach((r) => {
        const y = r.reportingPeriod.slice(0, 4);
        yearly.set(y, (yearly.get(y) || 0) + r.totalKg);
      });
      return Array.from(yearly.entries()).map(([label, val]) => ({
        label,
        totalKg: Math.round(val * 10) / 10,
      }));
    }
    return carbonRecords.map((r) => ({
      label: r.reportingPeriod,
      totalKg: Math.round(r.totalKg * 10) / 10,
    }));
  }, [carbonRecords, timeView]);

  const actionSeriesData = useMemo(() => {
    const days = timeView === 'daily' ? 7 : 28;
    const map = new Map<string, number>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = timeView === 'daily' ? d.toISOString().slice(5, 10) : `W${Math.floor((days - 1 - i) / 7) + 1}`;
      if (!map.has(key)) map.set(key, 0);
    }
    ecoActivities.forEach((a) => {
      const diffMs = Date.now() - new Date(a.completedDate).getTime();
      const diffDays = Math.floor(diffMs / 86400000);
      if (diffDays >= 0 && diffDays < days) {
        const key = timeView === 'daily' ? a.completedDate.slice(5, 10) : `W${Math.floor((days - 1 - diffDays) / 7) + 1}`;
        map.set(key, (map.get(key) || 0) + 1);
      }
    });
    return Array.from(map.entries()).map(([label, actions]) => ({ label, actions }));
  }, [ecoActivities, timeView]);

  const isEmissionView = timeView === 'monthly' || timeView === 'annual';
  const activeSeriesCount = isEmissionView ? emissionSeriesData.length : actionSeriesData.length;

  const categoryComparisonData = useMemo(
    () =>
      carbonRecords.slice(-6).map((r) => ({
        period: r.reportingPeriod,
        Electricity: Math.round(r.electricityKg),
        Transport: Math.round(r.transportKg),
        Food: Math.round(r.foodKg),
        Waste: Math.round(r.wasteKg + r.waterKg),
      })),
    [carbonRecords]
  );

  const completedGoalsCount = userGoals.filter((g) => g.status === 'completed').length;
  const totalTrees = treeLogs.reduce((s, t) => s + t.count, 0);

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user && !isDemoMode) {
      navigate('auth');
      return;
    }
    setSavingGoal(true);
    try {
      const ok = await addGoal({
        goalName,
        category,
        targetValue: Math.max(1, Number(targetValue) || 1),
        currentProgress: Math.max(0, Number(currentProgress) || 0),
        unit: unit.trim() || '%',
        deadline,
      });
      if (ok) {
        setShowGoalForm(false);
        setGoalName('');
        setCurrentProgress('0');
      }
    } finally {
      setSavingGoal(false);
    }
  };

  const bumpGoalProgress = async (g: UserGoal, delta: number) => {
    await updateGoal(g.id, { currentProgress: Math.max(0, Math.round((g.currentProgress + delta) * 10) / 10) });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            My Progress Tracker
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Monitor carbon reductions, eco-action streaks, and personal sustainability milestones.
          </p>
        </div>
        <button type="button" onClick={() => setShowGoalForm((v) => !v)} className="gp-btn-primary text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          New Goal
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Carbon Reduced vs Baseline</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {totalReductionKg.toFixed(1)} kg
          </p>
          <p className="text-xs text-[#1F7558] mt-1 tabular-nums">
            {baseline && latest && baseline.id !== latest.id
              ? `${reductionPct >= 0 ? '−' : '+'}${Math.abs(reductionPct).toFixed(1)}% vs ${baseline.reportingPeriod}`
              : 'Save 2+ months to compare'}
          </p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Eco Actions Completed</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">{ecoActivities.length}</p>
          <p className="text-xs text-[#4A5F56] mt-1 tabular-nums">Streak: {ecoStreak} days</p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Goals Achieved</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {completedGoalsCount} / {userGoals.length}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">Active milestones</p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Trees Planted</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">{totalTrees}</p>
          <p className="text-xs text-[#4A5F56] mt-1">{treeLogs.length} logged drives</p>
        </div>
      </div>

      {/* Add Goal Drawer */}
      {showGoalForm && (
        <form onSubmit={(e) => void handleAddGoal(e)} className="gp-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[#0D332A]">Set a Sustainability Goal</h2>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_GOALS.map((preset) => (
                <button
                  key={preset.goalName}
                  type="button"
                  onClick={() => {
                    setGoalName(preset.goalName);
                    setCategory(preset.category);
                    setTargetValue(String(preset.targetValue));
                    setUnit(preset.unit);
                  }}
                  className="text-[11px] px-2.5 py-1 rounded-md border border-[#C5D3C9] bg-[#F5F7F4] hover:bg-[#E0EFE8] text-[#124438] cursor-pointer"
                >
                  {preset.category}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-[#132620] mb-1">Goal Description *</label>
              <input
                type="text"
                required
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="e.g. Reduce electricity consumption by 15%"
                className="gp-input"
                maxLength={140}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Target Value *</label>
              <input
                type="number"
                required
                min={1}
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="gp-input font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Unit</label>
              <input
                type="text"
                required
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="%, trees, actions"
                className="gp-input"
                maxLength={24}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Target Date *</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="gp-input font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs text-[#4A5F56]">
              <label htmlFor="goal-start">Initial progress:</label>
              <input
                id="goal-start"
                type="number"
                min={0}
                value={currentProgress}
                onChange={(e) => setCurrentProgress(e.target.value)}
                className="gp-input w-24 py-1.5 font-mono tabular-nums"
              />
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setShowGoalForm(false)} className="gp-btn-secondary text-sm">
                Cancel
              </button>
              <button type="submit" disabled={savingGoal} className="gp-btn-primary text-sm">
                {savingGoal ? 'Saving...' : 'Save Goal'}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Timeframe Chart */}
      <div className="gp-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#0D332A]">
              {timeView === 'monthly' || timeView === 'annual'
                ? 'Carbon Footprint Trend (kg CO₂e)'
                : 'Eco-Action Completion History'}
            </h2>
            <p className="text-xs text-[#4A5F56]">Switch timeframe to inspect actions or emission trends.</p>
          </div>
          <div className="flex p-1 bg-[#EBF0EC] rounded-lg self-start">
            {(['daily', 'weekly', 'monthly', 'annual'] as TimeView[]).map((tv) => (
              <button
                key={tv}
                type="button"
                onClick={() => setTimeView(tv)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize cursor-pointer transition-colors ${
                  timeView === tv ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56] hover:text-[#132620]'
                }`}
              >
                {tv}
              </button>
            ))}
          </div>
        </div>

        <div className="h-64 w-full">
          {activeSeriesCount === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-[#4A5F56]">
              Save your first monthly carbon calculation to visualize trends here.
            </div>
          ) : isEmissionView ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={emissionSeriesData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="gpAreaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1F7558" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1F7558" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(1)} kg CO₂e`} contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                <Area type="monotone" dataKey="totalKg" stroke="#124438" strokeWidth={2.5} fill="url(#gpAreaFill)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actionSeriesData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                <Bar dataKey="actions" fill="#C47B16" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Category Comparison */}
      {categoryComparisonData.length > 0 && (
        <div className="gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-1">
            Category-Wise Monthly Comparison
          </h2>
          <p className="text-xs text-[#4A5F56] mb-5">Stacked kg CO₂e across electricity, transport, food, and waste/water.</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryComparisonData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                <XAxis dataKey="period" tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="Electricity" stackId="a" fill="#124438" />
                <Bar dataKey="Transport" stackId="a" fill="#1A6D82" />
                <Bar dataKey="Food" stackId="a" fill="#1F7558" />
                <Bar dataKey="Waste" stackId="a" fill="#B85A3A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Personal Sustainability Goals */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0D332A]">Personal Sustainability Goals</h2>
        {userGoals.length === 0 ? (
          <div className="gp-card p-8 text-center">
            <Award className="w-9 h-9 text-[#8BA897] mx-auto mb-2" />
            <p className="text-sm text-[#4A5F56] mb-4">No goals configured yet. Set a measurable reduction or plantation target.</p>
            <button type="button" onClick={() => setShowGoalForm(true)} className="gp-btn-primary text-sm">
              Create First Goal
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {userGoals.map((g) => {
              const pct = Math.min(100, Math.round((g.currentProgress / Math.max(1, g.targetValue)) * 100));
              const done = g.status === 'completed';
              return (
                <div key={g.id} className="gp-card p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <p className="text-xs text-[#4A5F56]">
                        {g.category} <span aria-hidden="true">·</span> Due {g.deadline}
                      </p>
                      <button
                        type="button"
                        onClick={() => void deleteGoal(g.id)}
                        className="text-[#6B8273] hover:text-[#B42318] cursor-pointer"
                        aria-label="Delete goal"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#0D332A] flex items-center gap-2">
                      {done && <CheckCircle2 className="w-4 h-4 text-[#124438] shrink-0" />}
                      {g.goalName}
                    </h3>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1.5 font-mono tabular-nums">
                        <span className="text-[#354C42]">
                          {g.currentProgress} / {g.targetValue} {g.unit}
                        </span>
                        <span className="font-semibold text-[#0D332A]">{pct}%</span>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[#EBF0EC] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${done ? 'bg-[#124438]' : 'bg-[#2C7A56]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#EBF0EC]">
                    <span className="text-xs font-medium text-[#4A5F56]">
                      {done ? 'Achievement unlocked' : 'Update progress'}
                    </span>
                    {!done && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void bumpGoalProgress(g, -1)}
                          className="px-2.5 py-1 rounded-md border border-[#C5D3C9] text-xs font-semibold hover:bg-[#EBF0EC] cursor-pointer"
                        >
                          −1
                        </button>
                        <button
                          type="button"
                          onClick={() => void bumpGoalProgress(g, 1)}
                          className="px-2.5 py-1 rounded-md border border-[#C5D3C9] text-xs font-semibold hover:bg-[#EBF0EC] cursor-pointer"
                        >
                          +1
                        </button>
                        <button
                          type="button"
                          onClick={() => void updateGoal(g.id, { currentProgress: g.targetValue, status: 'completed' })}
                          className="px-2.5 py-1 rounded-md bg-[#124438] text-white text-xs font-semibold hover:bg-[#124438] cursor-pointer"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
