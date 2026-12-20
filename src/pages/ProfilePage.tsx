import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ProfilePage: React.FC = () => {
  const { profile, saveProfile, user, isDemoMode, isEmailVerified, resetDemoData, logout } = useApp();
  const [name, setName] = useState(profile?.name || '');
  const [location, setLocation] = useState(profile?.location || '');
  const [organization, setOrganization] = useState(profile?.organization || '');
  const [householdSize, setHouseholdSize] = useState(String(profile?.householdSize || 2));
  const [targetPct, setTargetPct] = useState(String(profile?.sustainabilityTargetPct || 15));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.name);
      setLocation(profile.location || '');
      setOrganization(profile.organization || '');
      setHouseholdSize(String(profile.householdSize || 2));
      setTargetPct(String(profile.sustainabilityTargetPct || 15));
    }
  }, [profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile({
        name,
        location,
        organization,
        householdSize: Number(householdSize) || 1,
        sustainabilityTargetPct: Number(targetPct) || 15,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0D332A] tracking-tight mb-1.5">
          My Profile
        </h1>
        <p className="text-sm sm:text-base text-[#4A5F56]">
          Manage household settings, location context, and annual sustainability reduction targets.
        </p>
      </div>

      <form onSubmit={(e) => void handleSubmit(e)} className="gp-card p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="prof-name" className="block text-sm font-medium text-[#132620] mb-1.5">
              Display Name
            </label>
            <input
              id="prof-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="gp-input"
              maxLength={100}
            />
          </div>
          <div>
            <label htmlFor="prof-email" className="block text-sm font-medium text-[#132620] mb-1.5">
              Account Email
            </label>
            <input
              id="prof-email"
              type="email"
              disabled
              value={profile?.email || user?.email || ''}
              className="gp-input"
            />
          </div>
          <div>
            <label htmlFor="prof-loc" className="block text-sm font-medium text-[#132620] mb-1.5">
              City / State
            </label>
            <input
              id="prof-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Hyderabad, Telangana"
              className="gp-input"
              maxLength={120}
            />
          </div>
          <div>
            <label htmlFor="prof-org" className="block text-sm font-medium text-[#132620] mb-1.5">
              Household / Organization
            </label>
            <input
              id="prof-org"
              type="text"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              placeholder="Optional"
              className="gp-input"
              maxLength={120}
            />
          </div>
          <div>
            <label htmlFor="prof-hh" className="block text-sm font-medium text-[#132620] mb-1.5">
              Household Size (people)
            </label>
            <input
              id="prof-hh"
              type="number"
              min={1}
              max={50}
              value={householdSize}
              onChange={(e) => setHouseholdSize(e.target.value)}
              className="gp-input font-mono tabular-nums"
            />
          </div>
          <div>
            <label htmlFor="prof-target" className="block text-sm font-medium text-[#132620] mb-1.5">
              Annual Carbon Reduction Target (%)
            </label>
            <input
              id="prof-target"
              type="number"
              min={1}
              max={90}
              value={targetPct}
              onChange={(e) => setTargetPct(e.target.value)}
              className="gp-input font-mono tabular-nums"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EBF0EC] flex justify-end">
          <button type="submit" disabled={saving} className="gp-btn-primary">
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      <div className="gp-card p-6 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#0D332A]">Session & Account Status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-xs text-[#4A5F56]">Storage Mode</p>
            <p className="font-medium text-[#132620] mt-0.5">
              {isDemoMode ? 'Guest Demo Mode (Browser localStorage)' : 'Firebase Cloud Firestore'}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#4A5F56]">Verification Status</p>
            <p className="font-medium text-[#132620] mt-0.5">
              {isDemoMode ? 'Local preview session' : isEmailVerified ? 'Verified email' : 'Pending email verification'}
            </p>
          </div>
        </div>
        <div className="pt-4 border-t border-[#EBF0EC] flex flex-wrap gap-3">
          {isDemoMode && (
            <button type="button" onClick={resetDemoData} className="gp-btn-secondary text-sm">
              <RotateCcw className="w-4 h-4" />
              Reset Demo Sample Data
            </button>
          )}
          <button type="button" onClick={() => void logout()} className="gp-btn-secondary text-sm text-[#B42318]">
            {isDemoMode ? 'Exit Demo Mode' : 'Sign Out'}
          </button>
        </div>
      </div>
    </div>
  );
};
