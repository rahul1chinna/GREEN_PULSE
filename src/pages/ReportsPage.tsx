import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { exportCarbonRecordsCsv, exportSustainabilityPdf } from '../lib/reportExporter';
import { formatTonnes } from '../lib/emissionFactors';

export const ReportsPage: React.FC = () => {
  const { profile, carbonRecords, userGoals, treeLogs, isDemoMode, showToast } = useApp();
  const [reportScope, setReportScope] = useState<'monthly' | 'annual'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState<string>(
    carbonRecords[carbonRecords.length - 1]?.reportingPeriod || ''
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    carbonRecords[carbonRecords.length - 1]?.reportingPeriod.slice(0, 4) || String(new Date().getFullYear())
  );

  const availableYears = useMemo(() => {
    const yrs = Array.from(new Set(carbonRecords.map((r) => r.reportingPeriod.slice(0, 4))));
    return yrs.length > 0 ? yrs : [String(new Date().getFullYear())];
  }, [carbonRecords]);

  const activeRecords = useMemo(() => {
    if (reportScope === 'monthly') {
      const target = selectedMonth || carbonRecords[carbonRecords.length - 1]?.reportingPeriod;
      return carbonRecords.filter((r) => r.reportingPeriod === target);
    }
    return carbonRecords.filter((r) => r.reportingPeriod.startsWith(selectedYear));
  }, [carbonRecords, reportScope, selectedMonth, selectedYear]);

  const totals = useMemo(() => {
    return activeRecords.reduce(
      (acc, r) => ({
        electricity: acc.electricity + r.electricityKg,
        transport: acc.transport + r.transportKg,
        food: acc.food + r.foodKg,
        water: acc.water + r.waterKg,
        waste: acc.waste + r.wasteKg,
        total: acc.total + r.totalKg,
      }),
      { electricity: 0, transport: 0, food: 0, water: 0, waste: 0, total: 0 }
    );
  }, [activeRecords]);

  const handleDownloadPdf = () => {
    const label = reportScope === 'monthly'
      ? selectedMonth || carbonRecords[carbonRecords.length - 1]?.reportingPeriod || 'All-Periods'
      : selectedYear;
    exportSustainabilityPdf({
      profile,
      records: activeRecords.length > 0 ? activeRecords : carbonRecords,
      goals: userGoals,
      trees: treeLogs,
      reportTitle: reportScope === 'monthly' ? 'Monthly Carbon Footprint Report' : 'Annual Sustainability Report',
      periodLabel: label,
      isDemoMode,
    });
    showToast('PDF report downloaded.');
  };

  const handleDownloadCsv = () => {
    const list = activeRecords.length > 0 ? activeRecords : carbonRecords;
    if (list.length === 0) {
      showToast('Save at least one carbon calculation before exporting CSV.', 'info');
      return;
    }
    exportCarbonRecordsCsv(list, `greenpulse-${reportScope}-data.csv`);
    showToast('CSV dataset exported.');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
            Reports & Exports
          </h1>
          <p className="text-sm sm:text-base text-[#4A5F56]">
            Generate downloadable PDF reports and raw CSV spreadsheets with documented emission factors and calculation methodology.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <button type="button" onClick={handleDownloadCsv} className="gp-btn-secondary text-sm">
            <FileSpreadsheet className="w-4 h-4" />
            Export CSV
          </button>
          <button type="button" onClick={handleDownloadPdf} className="gp-btn-primary text-sm">
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Report Configuration */}
      <div className="gp-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex p-1 bg-[#EBF0EC] rounded-lg self-start">
          <button
            type="button"
            onClick={() => setReportScope('monthly')}
            className={`px-4 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors ${
              reportScope === 'monthly' ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56]'
            }`}
          >
            Monthly Report
          </button>
          <button
            type="button"
            onClick={() => setReportScope('annual')}
            className={`px-4 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors ${
              reportScope === 'annual' ? 'bg-white text-[#0D332A] shadow-sm' : 'text-[#4A5F56]'
            }`}
          >
            Annual Report
          </button>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-sm text-[#4A5F56]">Select period:</label>
          {reportScope === 'monthly' ? (
            <select
              value={selectedMonth || carbonRecords[carbonRecords.length - 1]?.reportingPeriod || ''}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="gp-input w-44 font-mono tabular-nums"
            >
              {carbonRecords.length === 0 && <option value="">No records</option>}
              {carbonRecords.map((r) => (
                <option key={r.id} value={r.reportingPeriod}>
                  {r.reportingPeriod}
                </option>
              ))}
            </select>
          ) : (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="gp-input w-36 font-mono tabular-nums"
            >
              {availableYears.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Report Preview */}
      <div className="gp-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#D6DFD8]">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#E0EFE8] text-[#124438] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#0D332A]">
                {reportScope === 'monthly' ? 'Monthly Carbon Footprint Summary' : `Annual Sustainability Summary (${selectedYear})`}
              </h2>
              <p className="text-xs text-[#4A5F56] mt-1">
                Prepared for {profile?.name || 'Guest'} · {profile?.location || 'India'} · {activeRecords.length} record(s) included
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-xs text-[#4A5F56]">Total Emissions</p>
            <p className="font-mono text-2xl font-semibold text-[#0D332A] tabular-nums">
              {totals.total.toFixed(1)} kg CO₂e
            </p>
            <p className="text-xs font-mono text-[#1F7558] tabular-nums">{formatTonnes(totals.total)}</p>
          </div>
        </div>

        {/* Category Breakdown */}
        <div>
          <h3 className="font-display text-base font-semibold text-[#0D332A] mb-3">Category Breakdown</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#D6DFD8] text-xs font-semibold text-[#4A5F56]">
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 px-4 text-right">Emissions (kg CO₂e)</th>
                  <th className="py-2.5 px-4 text-right">Share (%)</th>
                  <th className="py-2.5 pl-4">Primary Factor Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBF0EC]">
                {[
                  { name: 'Electricity', val: totals.electricity, src: 'CEA India CO₂ Baseline v20.0 (2024)' },
                  { name: 'Transportation', val: totals.transport, src: 'India GHG Program / IPCC / DESNZ 2024' },
                  { name: 'Food Consumption', val: totals.food, src: 'Poore & Nemecek (2018) / FAO' },
                  { name: 'Water Supply & Sewage', val: totals.water, src: 'UK DESNZ 2024 Municipal Water Factor' },
                  { name: 'Waste Management', val: totals.waste, src: 'UK DESNZ 2024 / IPCC Waste Guidelines' },
                ].map((row) => (
                  <tr key={row.name}>
                    <td className="py-3 pr-4 font-medium text-[#132620]">{row.name}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{row.val.toFixed(1)}</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">
                      {totals.total > 0 ? `${((row.val / totals.total) * 100).toFixed(1)}%` : '0.0%'}
                    </td>
                    <td className="py-3 pl-4 text-xs text-[#4A5F56]">{row.src}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sustainability Achievements Included */}
        <div className="pt-4 border-t border-[#D6DFD8] grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#4A5F56]">Goals Achieved</p>
            <p className="font-mono text-lg font-semibold text-[#0D332A] tabular-nums">
              {userGoals.filter((g) => g.status === 'completed').length} / {userGoals.length}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4A5F56]">Trees Planted (Logged)</p>
            <p className="font-mono text-lg font-semibold text-[#0D332A] tabular-nums">
              {treeLogs.reduce((s, t) => s + t.count, 0)} saplings
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4A5F56]">Reporting Basis</p>
            <p className="font-medium text-[#132620]">
              {isDemoMode ? 'Local Demo Mode (Illustrative)' : 'Cloud Firestore User Record'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
