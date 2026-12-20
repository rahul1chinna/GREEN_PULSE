import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Flame, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ECO_TIPS } from '../lib/seedData';
import type { EcoTipCategory } from '../types';

const TIP_CATEGORIES: ('All' | EcoTipCategory)[] = [
  'All',
  'Electricity Conservation',
  'Water Conservation',
  'Sustainable Transportation',
  'Plastic Reduction',
  'Waste Management',
  'Sustainable Food Choices',
  'Tree Plantation',
  'Renewable Energy',
];

function computeStreak(dates: string[]): number {
  const unique = Array.from(new Set(dates)).sort((a, b) => b.localeCompare(a));
  if (unique.length === 0) return 0;
  let streak = 0;
  const cursor = new Date();
  for (let i = 0; i < 60; i++) {
    const key = cursor.toISOString().slice(0, 10);
    if (unique.includes(key)) {
      streak++;
      cursor.setDate(cursor.getDate() - 1);
    } else if (i === 0) {
      // allow streak to count starting yesterday if today not yet logged
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export const EcoTipsPage: React.FC = () => {
  const { carbonRecords, ecoActivities, completeEcoActivity, removeEcoActivity, user, isDemoMode, navigate } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<'All' | EcoTipCategory>('All');
  const [busyTipId, setBusyTipId] = useState<string | null>(null);

  const today = new Date().toISOString().slice(0, 10);

  // Identify top emitting category from latest saved record for personalized recommendations
  const highestCategory = useMemo(() => {
    const latest = carbonRecords[carbonRecords.length - 1];
    if (!latest) return null;
    const pairs = [
      { key: 'electricity', label: 'Electricity', val: latest.electricityKg },
      { key: 'transport', label: 'Transportation', val: latest.transportKg },
      { key: 'food', label: 'Food', val: latest.foodKg },
      { key: 'waste', label: 'Waste', val: latest.wasteKg },
      { key: 'water', label: 'Water', val: latest.waterKg },
    ].sort((a, b) => b.val - a.val);
    return pairs[0];
  }, [carbonRecords]);

  const completedTodayIds = useMemo(
    () => new Set(ecoActivities.filter((a) => a.completedDate === today).map((a) => a.tipId)),
    [ecoActivities, today]
  );

  const completedAllIds = useMemo(() => new Set(ecoActivities.map((a) => a.tipId)), [ecoActivities]);

  const totalPoints = useMemo(() => ecoActivities.reduce((sum, a) => sum + a.points, 0), [ecoActivities]);
  const streak = useMemo(() => computeStreak(ecoActivities.map((a) => a.completedDate)), [ecoActivities]);

  const badges = useMemo(() => {
    return [
      { label: 'First Action', unlocked: ecoActivities.length >= 1 },
      { label: 'Steady Habit (5 actions)', unlocked: ecoActivities.length >= 5 },
      { label: '100+ Eco Points', unlocked: totalPoints >= 100 },
      { label: '3-Day Streak', unlocked: streak >= 3 },
    ];
  }, [ecoActivities.length, streak, totalPoints]);

  const dailyChallenge = ECO_TIPS.find((t) => t.challengeType === 'daily') || ECO_TIPS[0];
  const weeklyChallenge = ECO_TIPS.find((t) => t.challengeType === 'weekly') || ECO_TIPS[2];

  const filteredTips = useMemo(() => {
    if (selectedCategory === 'All') return ECO_TIPS;
    return ECO_TIPS.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const personalizedTips = useMemo(() => {
    if (!highestCategory) return ECO_TIPS.slice(0, 2);
    const matching = ECO_TIPS.filter((t) => t.triggerCategory === highestCategory.key);
    return matching.length > 0 ? matching.slice(0, 2) : ECO_TIPS.slice(0, 2);
  }, [highestCategory]);

  const handleComplete = async (tipId: string) => {
    if (!user && !isDemoMode) {
      navigate('auth');
      return;
    }
    const tip = ECO_TIPS.find((t) => t.id === tipId);
    if (!tip) return;
    setBusyTipId(tipId);
    try {
      await completeEcoActivity({
        tipId: tip.id,
        activityName: tip.title,
        category: tip.category,
        challengeType: tip.challengeType,
        points: tip.points,
        completedDate: today,
      });
    } finally {
      setBusyTipId(null);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            Eco Tips & Daily Actions
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Evidence-based sustainability habits tailored to your highest emission categories.
          </p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Actions Completed</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {ecoActivities.length}
          </p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Action Streak</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums flex items-center gap-2">
            {streak} days
            <Flame className="w-5 h-5 text-amber-600" />
          </p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Reward Points</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {totalPoints} pts
          </p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Badges Unlocked</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums flex items-center gap-2">
            {badges.filter((b) => b.unlocked).length} / {badges.length}
            <Award className="w-5 h-5 text-[#124438]" />
          </p>
        </div>
      </div>

      {/* Daily & Weekly Challenges */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            label: 'Daily Eco Challenge',
            item: dailyChallenge,
            cardClass: 'bg-[#FCF3E3] border-[#ECD09D]',
            kickerClass: 'text-[#A4640E]',
            btnClass: 'gp-btn-amber w-full',
          },
          {
            label: 'Weekly Sustainability Challenge',
            item: weeklyChallenge,
            cardClass: 'bg-[#E8F4F6] border-[#C2DFE5]',
            kickerClass: 'text-[#1A6D82]',
            btnClass: 'gp-btn-primary w-full',
          },
        ].map(({ label, item, cardClass, kickerClass, btnClass }) => {
          const doneToday = completedTodayIds.has(item.id);
          return (
            <div key={label} className={`gp-card p-6 ${cardClass} flex flex-col justify-between gap-4`}>
              <div>
                <p className={`text-xs font-semibold ${kickerClass} mb-1.5`}>
                  {label} <span aria-hidden="true">·</span> +{item.points} pts
                </p>
                <h2 className="font-display text-xl font-semibold text-[#0D332A] mb-2">
                  {item.title}
                </h2>
                <p className="text-sm text-[#354C42] leading-relaxed">{item.description}</p>
                <p className="text-xs text-[#4A5F56] mt-3">{item.estimatedImpact}</p>
              </div>
              <button
                type="button"
                disabled={busyTipId === item.id || doneToday}
                onClick={() => void handleComplete(item.id)}
                className={doneToday ? 'gp-btn-secondary w-full cursor-default' : btnClass}
              >
                <CheckCircle2 className="w-4 h-4" />
                {doneToday ? 'Completed Today' : 'Mark Challenge Completed'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Personalized Focus Strip */}
      {highestCategory && (
        <div className="gp-card p-6">
          <p className="text-xs font-medium text-[#1F7558] mb-1">
            Personalized based on your latest footprint ({highestCategory.label}: {highestCategory.val.toFixed(1)} kg CO₂e)
          </p>
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-4">
            Recommended priority actions for {highestCategory.label.toLowerCase()}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {personalizedTips.map((tip) => (
              <div key={tip.id} className="p-4 rounded-xl bg-[#F5F7F4] border border-[#D6DFD8] flex flex-col justify-between gap-3">
                <div>
                  <h3 className="text-sm font-semibold text-[#132620] mb-1">{tip.title}</h3>
                  <p className="text-xs text-[#4A5F56] leading-relaxed">{tip.estimatedImpact}</p>
                </div>
                <button
                  type="button"
                  disabled={busyTipId === tip.id}
                  onClick={() => void handleComplete(tip.id)}
                  className="text-xs font-semibold text-[#124438] hover:underline self-start cursor-pointer"
                >
                  {completedAllIds.has(tip.id) ? 'Log again →' : 'Mark completed →'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {TIP_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer whitespace-nowrap ${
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

      {/* Tips Library Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTips.map((tip) => {
          const done = completedTodayIds.has(tip.id);
          return (
            <div key={tip.id} className="gp-card p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs text-[#4A5F56] mb-2">
                  {tip.category} <span aria-hidden="true">·</span> {tip.difficulty} <span aria-hidden="true">·</span> {tip.points} pts
                </p>
                <h3 className="font-display text-base font-semibold text-[#0D332A] mb-2 leading-snug">
                  {tip.title}
                </h3>
                <p className="text-sm text-[#4A5F56] leading-relaxed mb-3">{tip.description}</p>
                <div className="text-xs text-[#2E4638] space-y-1.5 pt-3 border-t border-[#EBF0EC]">
                  <p>
                    <strong className="text-[#0D332A]">Benefit:</strong> {tip.benefit}
                  </p>
                  <p>
                    <strong className="text-[#0D332A]">Estimated impact:</strong> {tip.estimatedImpact}
                  </p>
                  <p className="text-[11px] text-[#5D7567]">Basis: {tip.impactBasis}</p>
                </div>
              </div>
              <button
                type="button"
                disabled={busyTipId === tip.id || done}
                onClick={() => void handleComplete(tip.id)}
                className={done ? 'gp-btn-secondary w-full text-sm cursor-default' : 'gp-btn-primary w-full text-sm'}
              >
                <CheckCircle2 className="w-4 h-4" />
                {done ? 'Completed Today' : 'Mark as Completed'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Achievement Badges + Completed History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-4">Achievement Badges</h2>
          <div className="space-y-3">
            {badges.map((b) => (
              <div
                key={b.label}
                className={`p-3.5 rounded-xl border flex items-center justify-between text-sm ${
                  b.unlocked
                    ? 'bg-[#EBF0EC] border-[#9EC5AC] text-[#0D332A]'
                    : 'bg-[#F5F7F4] border-[#D6DFD8] text-[#6B8273]'
                }`}
              >
                <span className="font-medium">{b.label}</span>
                <span className="text-xs font-semibold">{b.unlocked ? 'Unlocked' : 'In Progress'}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 gp-card p-6">
          <h2 className="font-display text-lg font-semibold text-[#0D332A] mb-4">Completed Actions History</h2>
          {ecoActivities.length === 0 ? (
            <p className="text-sm text-[#4A5F56]">No eco actions logged yet. Complete any tip above to start your streak.</p>
          ) : (
            <div className="divide-y divide-[#EBF0EC]">
              {ecoActivities.slice(0, 10).map((act) => (
                <div key={act.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                  <div className="min-w-0">
                    <p className="font-medium text-[#132620] truncate">{act.activityName}</p>
                    <p className="text-xs text-[#4A5F56]">
                      {act.category} <span aria-hidden="true">·</span> {act.completedDate} <span aria-hidden="true">·</span> +{act.points} pts
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void removeEcoActivity(act.id)}
                    className="text-xs text-[#4A5F56] hover:text-[#B42318] inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    aria-label="Undo action"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Undo
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
