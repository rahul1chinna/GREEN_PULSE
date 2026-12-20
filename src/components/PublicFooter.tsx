import React from 'react';
import { useApp } from '../context/AppContext';

export const PublicFooter: React.FC = () => {
  const { navigate } = useApp();

  return (
    <footer className="bg-[#0D332A] text-white mt-20">
      <div className="gp-container py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="font-display text-xl font-bold text-white mb-3">
            Green<span className="text-[#F0B45A]">Pulse</span>
          </div>
          <p className="text-sm text-[#B8CFC5] leading-relaxed max-w-sm">
            Measure Your Impact. Track Your Progress. Build a Greener Future. A transparent carbon footprint and sustainability platform grounded in India-specific and international emission factors.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5 text-sm">
          <div className="font-semibold text-[#F0B45A] mb-3">Platform</div>
          <button type="button" onClick={() => navigate('calculator')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Carbon Calculator</button>
          <button type="button" onClick={() => navigate('emission-factors')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Emission Factor Calculator</button>
          <button type="button" onClick={() => navigate('progress')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Progress Tracker</button>
          <button type="button" onClick={() => navigate('tree-log')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Tree Log</button>
        </div>

        <div className="md:col-span-4 space-y-2.5 text-sm">
          <div className="font-semibold text-[#F0B45A] mb-3">Resources & Account</div>
          <button type="button" onClick={() => navigate('learn')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Learn & Methodology</button>
          <button type="button" onClick={() => navigate('eco-tips')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Eco Tips & Challenges</button>
          <button type="button" onClick={() => navigate('reports')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Reports & Exports</button>
          <button type="button" onClick={() => navigate('auth')} className="block text-[#CFE0D8] hover:text-white cursor-pointer">Sign In / Register</button>
        </div>
      </div>

      <div className="border-t border-[#1D5446]">
        <div className="gp-container py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9AB8AB]">
          <span>© {new Date().getFullYear()} GreenPulse Sustainability Platform.</span>
          <span>Reference sources: CEA India v20.0 · IPCC · UK DESNZ 2024</span>
        </div>
      </div>
    </footer>
  );
};
