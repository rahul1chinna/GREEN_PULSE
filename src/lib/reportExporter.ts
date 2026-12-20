import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { CarbonRecord, TreeLog, UserGoal, UserProfile } from '../types';

export function exportCarbonRecordsCsv(records: CarbonRecord[], filename = 'greenpulse-carbon-records.csv'): void {
  const headers = [
    'Reporting Period',
    'Electricity (kWh)',
    'Grid Factor (kg CO2/kWh)',
    'Electricity Emissions (kg CO2e)',
    'Petrol (L)',
    'Diesel (L)',
    'CNG (kg)',
    'Bus (km)',
    'Metro/Train (km)',
    'Car (km)',
    'Two-Wheeler (km)',
    'Short-Haul Flights (km)',
    'Long-Haul Flights (km)',
    'Transport Emissions (kg CO2e)',
    'Diet Type',
    'Veg Meals',
    'Non-Veg Meals',
    'Dairy (L)',
    'Food Waste (kg)',
    'Food Emissions (kg CO2e)',
    'Water (L)',
    'Water Emissions (kg CO2e)',
    'General Waste (kg)',
    'Recycled Waste (kg)',
    'Organic Waste (kg)',
    'Plastic Waste (kg)',
    'Segregates Waste',
    'Waste Emissions (kg CO2e)',
    'Monthly Total (kg CO2e)',
    'Annual Estimate (kg CO2e)',
    'Notes',
  ];

  const escapeCsv = (val: unknown): string => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = records.map((r) => [
    r.reportingPeriod,
    r.electricityKwh,
    r.gridFactor,
    r.electricityKg,
    r.petrolLitres,
    r.dieselLitres,
    r.cngKg,
    r.busKm,
    r.metroTrainKm,
    r.carKm,
    r.twoWheelerKm,
    r.airShortKm,
    r.airLongKm,
    r.transportKg,
    r.dietType,
    r.vegMeals,
    r.nonVegMeals,
    r.dairyLitres,
    r.foodWasteKg,
    r.foodKg,
    r.waterLitres,
    r.waterKg,
    r.generalWasteKg,
    r.recycledWasteKg,
    r.organicWasteKg,
    r.plasticWasteKg,
    r.segregatesWaste ? 'Yes' : 'No',
    r.wasteKg,
    r.totalKg,
    r.annualEstKg,
    r.notes || '',
  ]);

  const csvContent = [headers.join(','), ...rows.map((row) => row.map(escapeCsv).join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSustainabilityPdf(options: {
  profile: UserProfile | null;
  records: CarbonRecord[];
  goals: UserGoal[];
  trees: TreeLog[];
  reportTitle: string;
  periodLabel: string;
  isDemoMode: boolean;
}): void {
  const { profile, records, goals, trees, reportTitle, periodLabel, isDemoMode } = options;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });

  // Brand Header
  doc.setFillColor(17, 59, 38);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 82, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('GREENPULSE', 40, 38);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text(reportTitle, 40, 58);
  doc.setFontSize(9);
  doc.text(`Period: ${periodLabel}  |  Generated: ${new Date().toLocaleDateString('en-IN')}`, 340, 58);

  let cursorY = 108;

  // User Summary Block
  doc.setTextColor(17, 34, 24);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Account & Methodology Overview', 40, cursorY);
  cursorY += 16;

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(55, 75, 63);
  doc.text(`Member: ${profile?.name || 'Guest'} (${profile?.email || 'Not provided'})`, 40, cursorY);
  cursorY += 13;
  doc.text(`Location: ${profile?.location || 'India (Default Region)'}   |   Household Size: ${profile?.householdSize || 1}`, 40, cursorY);
  cursorY += 13;
  doc.text(
    `Emission Factors: CEA India CO2 Baseline v20.0 (0.727 kg CO2/kWh), IPCC/India GHG Program fuels, UK DESNZ 2024 water/waste/air.`,
    40,
    cursorY
  );
  if (isDemoMode) {
    cursorY += 13;
    doc.setTextColor(180, 83, 9);
    doc.text('Note: Generated from local Guest Demo Mode sample records (not verified audit data).', 40, cursorY);
    doc.setTextColor(55, 75, 63);
  }
  cursorY += 22;

  // Totals Summary
  const totalKg = records.reduce((s, r) => s + r.totalKg, 0);
  const avgMonthlyKg = records.length > 0 ? totalKg / records.length : 0;
  const totalTrees = trees.reduce((s, t) => s + t.count, 0);
  const completedGoals = goals.filter((g) => g.status === 'completed').length;

  autoTable(doc, {
    startY: cursorY,
    head: [['Metric', 'Value', 'Unit / Basis']],
    body: [
      ['Records Included', String(records.length), 'Monthly snapshots'],
      ['Cumulative Period Emissions', `${totalKg.toFixed(1)} kg CO2e`, `${(totalKg / 1000).toFixed(2)} tonnes CO2e`],
      ['Average Monthly Footprint', `${avgMonthlyKg.toFixed(1)} kg CO2e`, 'Annualized: ' + `${((avgMonthlyKg * 12) / 1000).toFixed(2)} t CO2e/yr`],
      ['Trees Planted (Logged)', String(totalTrees), 'No automatic CO2 offset credit assumed'],
      ['Sustainability Goals Achieved', `${completedGoals} / ${goals.length}`, 'User-tracked milestones'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [23, 81, 54], textColor: 255, fontSize: 9.5 },
    styles: { fontSize: 9, cellPadding: 6 },
    margin: { left: 40, right: 40 },
  });

  cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 24;

  // Category Breakdown Table
  if (records.length > 0) {
    doc.setTextColor(17, 34, 24);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Monthly Category-Wise Emissions (kg CO2e)', 40, cursorY);
    cursorY += 8;

    autoTable(doc, {
      startY: cursorY,
      head: [['Month', 'Electricity', 'Transport', 'Food', 'Water', 'Waste', 'Total kg', 'Tonnes']],
      body: records.map((r) => [
        r.reportingPeriod,
        r.electricityKg.toFixed(1),
        r.transportKg.toFixed(1),
        r.foodKg.toFixed(1),
        r.waterKg.toFixed(1),
        r.wasteKg.toFixed(1),
        r.totalKg.toFixed(1),
        (r.totalKg / 1000).toFixed(2),
      ]),
      theme: 'striped',
      headStyles: { fillColor: [23, 81, 54], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8.5, halign: 'right', cellPadding: 5 },
      columnStyles: { 0: { halign: 'left' } },
      margin: { left: 40, right: 40 },
    });

    cursorY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 24;
  }

  // Goals & Trees Summary
  if (trees.length > 0 && cursorY < 680) {
    doc.setTextColor(17, 34, 24);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Tree Plantation Activity Log', 40, cursorY);
    cursorY += 8;

    autoTable(doc, {
      startY: cursorY,
      head: [['Date', 'Species', 'Count', 'Type', 'Location', 'Status']],
      body: trees.slice(0, 12).map((t) => [
        t.plantationDate,
        t.species,
        String(t.count),
        t.classification,
        t.location,
        t.survivalStatus,
      ]),
      theme: 'grid',
      headStyles: { fillColor: [23, 81, 54], textColor: 255, fontSize: 8.5 },
      styles: { fontSize: 8, cellPadding: 5 },
      margin: { left: 40, right: 40 },
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 108);
    doc.text(
      `GreenPulse Sustainability Platform — Measure Your Impact. Track Your Progress. Build a Greener Future.   |   Page ${i} of ${pageCount}`,
      40,
      doc.internal.pageSize.getHeight() - 24
    );
  }

  doc.save(`greenpulse-report-${periodLabel.toLowerCase().replace(/[^a-z0-9-]+/g, '-')}.pdf`);
}
