import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Pencil, Plus, Trash2, Trees, Upload } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SafeImage } from '../components/SafeImage';
import type { TreeClassification, TreeLog, TreeSurvivalStatus } from '../types';

const SPECIES_COLORS = ['#124438', '#1A6D82', '#1F7558', '#C47B16', '#B85A3A', '#5D8F7B'];

export const TreeLogPage: React.FC = () => {
  const { treeLogs, addTreeLog, updateTreeLog, deleteTreeLog, user, isDemoMode, navigate } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState<TreeLog | null>(null);

  const [species, setSpecies] = useState('');
  const [count, setCount] = useState('1');
  const [plantationDate, setPlantationDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('');
  const [classification, setClassification] = useState<TreeClassification>('native');
  const [organization, setOrganization] = useState('');
  const [survivalStatus, setSurvivalStatus] = useState<TreeSurvivalStatus>('healthy');
  const [growthNotes, setGrowthNotes] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const totalTrees = useMemo(() => treeLogs.reduce((s, t) => s + t.count, 0), [treeLogs]);
  const nativeCount = useMemo(
    () => treeLogs.filter((t) => t.classification === 'native').reduce((s, t) => s + t.count, 0),
    [treeLogs]
  );
  const healthyCount = useMemo(
    () => treeLogs.filter((t) => t.survivalStatus === 'healthy').reduce((s, t) => s + t.count, 0),
    [treeLogs]
  );

  const speciesData = useMemo(() => {
    const map = new Map<string, number>();
    treeLogs.forEach((t) => {
      const shortName = t.species.split('(')[0].trim();
      map.set(shortName, (map.get(shortName) || 0) + t.count);
    });
    return Array.from(map.entries()).map(([name, value], i) => ({
      name,
      value,
      color: SPECIES_COLORS[i % SPECIES_COLORS.length],
    }));
  }, [treeLogs]);

  const monthlyData = useMemo(() => {
    const map = new Map<string, number>();
    treeLogs.forEach((t) => {
      const m = t.plantationDate.slice(0, 7);
      map.set(m, (map.get(m) || 0) + t.count);
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, trees]) => ({ month, trees }));
  }, [treeLogs]);

  const resetForm = () => {
    setEditingLog(null);
    setSpecies('');
    setCount('1');
    setPlantationDate(new Date().toISOString().slice(0, 10));
    setLocation('');
    setClassification('native');
    setOrganization('');
    setSurvivalStatus('healthy');
    setGrowthNotes('');
    setPhotoUrl('');
    setPhotoFile(null);
  };

  const openNew = () => {
    resetForm();
    setShowForm(true);
  };

  const openEdit = (log: TreeLog) => {
    setEditingLog(log);
    setSpecies(log.species);
    setCount(String(log.count));
    setPlantationDate(log.plantationDate);
    setLocation(log.location);
    setClassification(log.classification);
    setOrganization(log.organization);
    setSurvivalStatus(log.survivalStatus);
    setGrowthNotes(log.growthNotes);
    setPhotoUrl(log.photoUrl);
    setPhotoFile(null);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user && !isDemoMode) {
      navigate('auth');
      return;
    }
    setSaving(true);
    try {
      const parsedCount = Math.max(1, Math.round(Number(count) || 1));
      if (editingLog) {
        const ok = await updateTreeLog(
          editingLog.id,
          {
            survivalStatus,
            growthNotes,
            count: parsedCount,
            organization,
            location,
            photoUrl,
          },
          photoFile
        );
        if (ok) {
          setShowForm(false);
          resetForm();
        }
      } else {
        const ok = await addTreeLog(
          {
            species,
            count: parsedCount,
            plantationDate,
            location,
            classification,
            organization,
            survivalStatus,
            growthNotes,
            photoUrl,
          },
          photoFile
        );
        if (ok) {
          setShowForm(false);
          resetForm();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            Tree Plantation Log
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Track species, native diversity, survival status, and multi-month growth observations.
          </p>
        </div>
        <button type="button" onClick={openNew} className="gp-btn-primary text-sm self-start sm:self-auto">
          <Plus className="w-4 h-4" />
          Log Plantation
        </button>
      </div>

      {/* Scientific Note */}
      <div className="p-4 rounded-xl bg-[#EBF0EC] border border-[#C5D3C9] text-xs sm:text-sm text-[#2B4636]">
        <strong>Scientific Accounting Note:</strong> GreenPulse does not automatically convert sapling counts into guaranteed CO₂ credits or emission offsets. Credible sequestration estimates require verified species, age, local climate zone, survival audits, and peer-reviewed methodology.
      </div>

      {/* Add / Edit Form */}
      {showForm && (
        <form onSubmit={(e) => void handleSubmit(e)} className="gp-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#0D332A]">
              {editingLog ? `Update Maintenance: ${editingLog.species}` : 'Record New Tree Plantation'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="text-sm text-[#4A5F56] hover:text-[#132620] cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Tree Species *</label>
              <input
                type="text"
                required
                disabled={Boolean(editingLog)}
                value={species}
                onChange={(e) => setSpecies(e.target.value)}
                placeholder="e.g. Neem (Azadirachta indica)"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Number of Trees *</label>
              <input
                type="number"
                required
                min={1}
                max={100000}
                value={count}
                onChange={(e) => setCount(e.target.value)}
                className="gp-input font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Plantation Date *</label>
              <input
                type="date"
                required
                disabled={Boolean(editingLog)}
                value={plantationDate}
                onChange={(e) => setPlantationDate(e.target.value)}
                className="gp-input font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Plantation Location *</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Lakefront Buffer, Pune"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Classification</label>
              <select
                value={classification}
                disabled={Boolean(editingLog)}
                onChange={(e) => setClassification(e.target.value as TreeClassification)}
                className="gp-input"
              >
                <option value="native">Native Species</option>
                <option value="non-native">Non-Native Species</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Organization / Drive</label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Campus Eco Club"
                className="gp-input"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#132620] mb-1">Maintenance / Survival Status</label>
              <select
                value={survivalStatus}
                onChange={(e) => setSurvivalStatus(e.target.value as TreeSurvivalStatus)}
                className="gp-input"
              >
                <option value="healthy">Healthy</option>
                <option value="monitoring">Monitoring (Recent)</option>
                <option value="needs-care">Needs Care / Watering</option>
                <option value="lost">Lost</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#132620] mb-1">
                Tree Photograph (Firebase Storage upload or HTTPS URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  placeholder="https://... (optional)"
                  className="gp-input flex-1"
                />
                {!isDemoMode && (
                  <label className="gp-btn-secondary text-xs cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {photoFile ? photoFile.name.slice(0, 14) : 'Upload Image'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#132620] mb-1">Growth Observations & Notes</label>
            <textarea
              rows={3}
              maxLength={600}
              value={growthNotes}
              onChange={(e) => setGrowthNotes(e.target.value)}
              placeholder="Document height, mulching, watering schedule, or guard installation."
              className="gp-input"
            />
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
              className="gp-btn-secondary text-sm"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="gp-btn-primary text-sm">
              {saving ? 'Saving...' : editingLog ? 'Save Changes' : 'Add Tree Log'}
            </button>
          </div>
        </form>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Total Trees Planted</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">{totalTrees}</p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Plantation Activities</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">{treeLogs.length}</p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Native Trees</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {nativeCount} ({totalTrees > 0 ? Math.round((nativeCount / totalTrees) * 100) : 0}%)
          </p>
        </div>
        <div className="gp-card p-5">
          <p className="text-xs text-[#4A5F56]">Verified Healthy</p>
          <p className="font-mono text-2xl font-semibold text-[#0D332A] mt-1 tabular-nums">
            {healthyCount} / {totalTrees}
          </p>
        </div>
      </div>

      {/* Charts */}
      {treeLogs.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="gp-card p-6">
            <h2 className="font-display text-base font-semibold text-[#0D332A] mb-4">
              Tree Species Distribution
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={speciesData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
                    {speciesData.map((s) => (
                      <Cell key={s.name} fill={s.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-2 text-xs text-[#4A5F56]">
              {speciesData.map((s) => (
                <span key={s.name}>
                  {s.name}: <strong className="font-mono text-[#132620] tabular-nums">{s.value}</strong>
                </span>
              ))}
            </div>
          </div>

          <div className="gp-card p-6">
            <h2 className="font-display text-base font-semibold text-[#0D332A] mb-4">
              Monthly Plantation Progress
            </h2>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2EAE4" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#4A5F56' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '10px', border: '1px solid #d6dfd8', fontSize: '12px' }} />
                  <Bar dataKey="trees" fill="#124438" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Timeline */}
      <div className="space-y-4">
        <h2 className="font-display text-xl font-semibold text-[#0D332A]">Plantation Timeline</h2>
        {treeLogs.length === 0 ? (
          <div className="gp-card p-10 text-center">
            <Trees className="w-10 h-10 text-[#8BA897] mx-auto mb-3" />
            <p className="text-base font-semibold text-[#132620] mb-1">No plantation entries recorded yet</p>
            <p className="text-sm text-[#4A5F56] mb-5">Log your first sapling or community plantation drive to track survival over time.</p>
            <button type="button" onClick={openNew} className="gp-btn-primary text-sm">
              Log First Plantation
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {treeLogs.map((log) => (
              <div key={log.id} className="gp-card overflow-hidden flex flex-col">
                {log.photoUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#EBF0EC]">
                    <SafeImage src={log.photoUrl} alt={log.species} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#4A5F56] mb-1.5">
                      {log.plantationDate} <span aria-hidden="true">·</span> {log.classification === 'native' ? 'Native' : 'Non-native'} <span aria-hidden="true">·</span> Status: {log.survivalStatus.replace('-', ' ')}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-[#0D332A]">
                      {log.count} × {log.species}
                    </h3>
                    <p className="text-sm text-[#4A5F56] mt-1">{log.location}</p>
                    {log.organization && (
                      <p className="text-xs text-[#5B7364] mt-0.5">Drive: {log.organization}</p>
                    )}
                    {log.growthNotes && (
                      <p className="text-sm text-[#2E4638] leading-relaxed mt-3 pt-3 border-t border-[#EBF0EC]">
                        {log.growthNotes}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#EBF0EC]">
                    <button
                      type="button"
                      onClick={() => openEdit(log)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#124438] hover:underline cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Update Growth
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteTreeLog(log.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B42318] hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
