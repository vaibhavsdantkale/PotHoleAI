import { Link } from 'react-router-dom';
import { MapPin, Shield, Cpu, Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#0f2342] text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-[#f97316]" />
              </div>
              <span className="text-xl font-extrabold text-white tracking-tight">
                Pothole<span className="text-[#f97316]">AI</span>
              </span>
            </div>
            <p className="text-sm text-slate-300 max-w-md leading-relaxed">
              An AI-powered civic road-damage detection and grievance redressal platform built for{' '}
              <span className="text-white font-medium">Kalaburagi (Gulbarga), Karnataka</span>.
              Empowering citizens and municipal engineers to build safer roads together.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#f97316]" /> YOLO Computer Vision
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[#f97316]" /> Role-Based Civic Portal
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-white transition-colors">
                  Kalaburagi Pothole Map
                </Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-white transition-colors">
                  Report a Pothole
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Citizen / Admin Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Jurisdiction
            </h4>
            <p className="text-sm text-slate-300 leading-relaxed">
              Kalaburagi City Corporation Area
              <br />
              Kalaburagi, Karnataka 585101
              <br />
              India
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Mail className="w-3.5 h-3.5 text-[#f97316]" /> support@potholeai.civic
            </p>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} PotholeAI Civic Platform. All rights reserved.</p>
          <p>Smarter Roads. Safer Journeys.</p>
        </div>
      </div>
    </footer>
  );
}
