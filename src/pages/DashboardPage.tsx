import React, { useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, CheckCircle2, Trees } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatTonnes } from '../lib/emissionFactors';
import { ECO_TIPS } from '../lib/seedData';

const COLORS = ['#124438', '#1A6D82', '#1F7558', '#C47B16', '#B85A3A'];

export const DashboardPage: React.FC = () => {
  const {
    profile,
    carbonRecords,
    ecoActivities,
    userGoals,
    treeLogs,
    dataLoading,
    navigate,
    completeEcoActivity,
  } = useApp();

  const latest = carbonRecords[carbonRecords.length - 1] || null;
  const baseline = carbonRecords[0] || null;

  const reducedKg = useMemo(() => {
    if (!baseline || !latest || baseline.id === latest.id) return 0;
    return Math.max(0, baseline.totalKg - latest.totalKg);
  }, [baseline, latest]);

  const totalTrees = useMemo(() => treeLogs.reduce((s, t) => s + t.count, 0), [treeLogs]);
  const completedGoals = userGoals.filter((g) => g.status === 'completed').length;

  // Transparent composite sustainability indicator computed purely from real user data
  const sustainabilityScore = useMemo(() => {
    if (carbonRecords.length === 0 && ecoActivities.length === 0 && treeLogs.length === 0) return 0;
    let pts = 25;
    if (latest) {
      pts += latest.segregatesWaste ? 15 : 0;
      if (baseline && baseline.totalKg > 0 && latest.totalKg < baseline.totalKg) {
        const dropPct = ((baseline.totalKg - latest.totalKg) / baseline.totalKg) * 100;
        pts += Math.min(25, Math.round(dropPct));
      }
    }
    pts += Math.min(20, ecoActivities.length * 4);
    pts += Math.min(15, totalTrees * 2);
    return Math.min(100, pts);
  }, [baseline, carbonRecords.length, ecoActivities.length, latest, totalTrees]);

  const trendData = useMemo(
    () =>
      carbonRecords.map((r) => ({
        month: r.reportingPeriod,
        totalKg: Math.round(r.totalKg * 10) / 10,
      })),
    [carbonRecords]
  );

  const categoryPie = useMemo(() => {
    if (!latest) return [];
    return [
      { name: 'Electricity', value: latest.electricityKg, color: COLORS[0] },
      { name: 'Transport', value: latest.transportKg, color: COLORS[1] },
      { name: 'Food', value: latest.foodKg, color: COLORS[2] },
      { name: 'Water', value: latest.waterKg, color: COLORS[3] },
      { name: 'Waste', value: latest.wasteKg, color: COLORS[4] },
    ].filter((d) => d.value > 0);
  }, [latest]);

  const today = new Date().toISOString().slice(0, 10);
  const dailyTip = ECO_TIPS[0];
  const dailyChallenge = ECO_TIPS.find((t) => t.challengeType === 'weekly') || ECO_TIPS[2];
  const tipDone = ecoActivities.some((a) => a.tipId === dailyTip.id && a.completedDate === today);

  if (dataLoading) {
    return (
      <div className="space-y-6">
        <div className="h-9 w-64 rounded-lg bg-[#E4ECE7] animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-[#E4ECE7] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1">
            Welcome, {profile?.name?.split(' ')[0] || 'Member'}
          </h1>
          <p className="text-sm text-[#4A5F56]">
            {latest
              ? `Latest reporting period: ${latest.reportingPeriod} · Target reduction: ${profile?.sustainabilityTargetPct ?? 15}%`
              : 'Log your first monthly carbon footprint calculation to unlock live insights.'}
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <button type="button" onClick={() => navigate('reports')} className="gp-btn-secondary text-sm py-2 px-4">
            Reports
          </button>
          <button type="button" onClick={() => navigate('calculator')} className="gp-btn-primary text-sm py-2 px-4">
            Calculate Month
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 6 Top Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Monthly Carbon Footprint</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0D332A] mt-1.5 tabular-nums">
            {latest ? `${latest.totalKg.toFixed(1)} kg` : '—'}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">
            {latest ? `Period ${latest.reportingPeriod}` : 'No records yet'}
          </p>
        </div>

        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Annual Estimate</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0D332A] mt-1.5 tabular-nums">
            {latest ? `${formatTonnes(latest.annualEstKg)}/yr` : '—'}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">Projected from latest month</p>
        </div>

        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Emissions Reduced</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#124438] mt-1.5 tabular-nums">
            {reducedKg.toFixed(1)} kg
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">
            {baseline && latest && baseline.id !== latest.id ? `vs ${baseline.reportingPeriod} baseline` : 'Add 2+ months to track'}
          </p>
        </div>

        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Eco Actions Completed</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0D332A] mt-1.5 tabular-nums">
            {ecoActivities.length}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">
            {ecoActivities.reduce((s, a) => s + a.points, 0)} reward pts logged
          </p>
        </div>

        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Trees Planted</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0D332A] mt-1.5 tabular-nums">
            {totalTrees}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">Across {treeLogs.length} logged drives</p>
        </div>

        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Activity Index (0–100)</p>
          <p className="font-mono text-2xl sm:text-3xl font-semibold text-[#0D332A] mt-1.5 tabular-nums">
            {sustainabilityScore}
          </p>
          <p className="text-xs text-[#4A5F56] mt-1">From reductions, actions & logs</p>
        </div>
      </div>

      {/* Main Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 gp-card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-[#0D332A]">Monthly Emission Graph</h2>
              <p className="text-xs text-[#4A5F56]">Total CO₂e recorded per month (kg).</p>
            </div>
            <button type="button" onClick={() => navigate('progress')} className="text-xs font-semibold text-[#124438] hover:underline cursor-pointer">
              Details →
            </button>
          </div>
          <div className="h-64 w-full">
            {trendData.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3">
                <p className="text-sm text-[#4A5F56]">No carbon records saved yet.</p>
                <button type="button" onClick={() => navigate('calculator')} className="gp-btn-primary text-xs">
                  Log First Month
                </button>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <defs>
                    <linearGradient id="dashArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#124438" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#124438" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(1)} kg CO₂e`} contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="totalKg" stroke="#124438" strokeWidth={2.5} fill="url(#dashArea)" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-1">Category-Wise Emissions</h2>
          <p className="text-xs text-[#4A5F56] mb-4">{latest ? latest.reportingPeriod : 'No data logged'}</p>
          {categoryPie.length === 0 ? (
            <div className="h-56 flex items-center justify-center text-sm text-[#4A5F56]">
              Save a monthly record to view breakdown.
            </div>
          ) : (
            <>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={categoryPie} dataKey="value" nameKey="name" innerRadius={48} outerRadius={74} paddingAngle={2}>
                      {categoryPie.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: unknown) => `${Number(v).toFixed(1)} kg CO₂e`} contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                {categoryPie.map((c) => (
                  <div key={c.name} className="flex items-center justify-between px-2 py-1 rounded bg-[#F5F7F4]">
                    <span className="text-[#354C42]">{c.name}</span>
                    <span className="font-mono font-semibold text-[#132620] tabular-nums">{c.value.toFixed(1)} kg</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tips / Challenge / Tree Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="gp-card p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#1F7558] mb-1.5">Daily Eco Tip</p>
            <h3 className="font-display text-base font-semibold text-[#0D332A] mb-2">{dailyTip.title}</h3>
            <p className="text-sm text-[#4A5F56] leading-relaxed">{dailyTip.estimatedImpact}</p>
          </div>
          <button
            type="button"
            disabled={tipDone}
            onClick={() =>
              void completeEcoActivity({
                tipId: dailyTip.id,
                activityName: dailyTip.title,
                category: dailyTip.category,
                challengeType: dailyTip.challengeType,
                points: dailyTip.points,
                completedDate: today,
              })
            }
            className={tipDone ? 'gp-btn-secondary w-full text-sm cursor-default' : 'gp-btn-primary w-full text-sm'}
          >
            <CheckCircle2 className="w-4 h-4" />
            {tipDone ? 'Completed Today' : 'Mark Complete'}
          </button>
        </div>

        <div className="gp-card p-6 flex flex-col justify-between gap-4 bg-[#E8F4F6] border-[#C2DFE5]">
          <div>
            <p className="text-xs font-semibold text-[#1A6D82] mb-1.5">Current Weekly Challenge</p>
            <h3 className="font-display text-base font-semibold text-[#0D332A] mb-2">{dailyChallenge.title}</h3>
            <p className="text-sm text-[#244A54] leading-relaxed">{dailyChallenge.description}</p>
          </div>
          <button type="button" onClick={() => navigate('eco-tips')} className="gp-btn-secondary w-full text-sm">
            Open Eco Tips Hub
          </button>
        </div>

        <div className="gp-card p-6 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-[#1F7558]">Tree Plantation Summary</p>
              <Trees className="w-4 h-4 text-[#124438]" />
            </div>
            <p className="font-mono text-3xl font-semibold text-[#0D332A] tabular-nums">{totalTrees}</p>
            <p className="text-xs text-[#4A5F56] mt-1">
              {treeLogs.filter((t) => t.survivalStatus === 'healthy').reduce((s, t) => s + t.count, 0)} verified healthy across {treeLogs.length} drives.
            </p>
          </div>
          <button type="button" onClick={() => navigate('tree-log')} className="gp-btn-secondary w-full text-sm">
            Manage Tree Log
          </button>
        </div>
      </div>

      {/* Goals & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="gp-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#0D332A]">
              Sustainability Goals ({completedGoals}/{userGoals.length})
            </h2>
            <button type="button" onClick={() => navigate('progress')} className="text-xs font-semibold text-[#124438] hover:underline cursor-pointer">
              Manage →
            </button>
          </div>
          {userGoals.length === 0 ? (
            <p className="text-sm text-[#4A5F56]">No personal goals set yet.</p>
          ) : (
            <div className="space-y-4">
              {userGoals.slice(0, 4).map((g) => {
                const pct = Math.min(100, Math.round((g.currentProgress / Math.max(1, g.targetValue)) * 100));
                return (
                  <div key={g.id}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-medium text-[#132620] truncate pr-2">{g.goalName}</span>
                      <span className="font-mono text-[#4A5F56] tabular-nums shrink-0">{pct}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#EBF0EC] overflow-hidden">
                      <div className="h-full bg-[#124438] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-4">Recent Activities</h2>
          {ecoActivities.length === 0 && treeLogs.length === 0 ? (
            <p className="text-sm text-[#4A5F56]">Completed eco actions and plantation updates will appear here.</p>
          ) : (
            <div className="divide-y divide-[#EBF0EC] text-sm">
              {ecoActivities.slice(0, 3).map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#132620] truncate">{a.activityName}</span>
                  <span className="text-xs font-mono text-[#4A5F56] shrink-0 tabular-nums">{a.completedDate}</span>
                </div>
              ))}
              {treeLogs.slice(0, 2).map((t) => (
                <div key={t.id} className="py-2.5 flex items-center justify-between gap-3">
                  <span className="text-[#132620] truncate">Planted {t.count} × {t.species.split('(')[0].trim()}</span>
                  <span className="text-xs font-mono text-[#4A5F56] shrink-0 tabular-nums">{t.plantationDate}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
