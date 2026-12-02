import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  MapPin,
  Cpu,
  CheckCircle2,
  ArrowRight,
  ShieldAlert,
  Navigation,
  Activity,
  Clock,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PotholeMap } from '../components/PotholeMap';
import { SeverityBadge, StatusBadge } from '../components/Badges';
import { reportsAPI } from '../services/api';
import { useCountUp } from '../hooks/useCountUp';
import {
  fadeInUp,
  heroContainer,
  heroItem,
  staggerContainer,
  staggerItem,
  pageTransition,
  cardHover,
  EASING,
} from '../animations/variants';

function StatCounter({ label, value, suffix = '', icon: Icon }) {
  const count = useCountUp(value);
  return (
    <motion.div
      variants={staggerItem}
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-civic flex items-center gap-4"
    >
      <div className="w-12 h-12 rounded-xl bg-[#0f2342]/5 flex items-center justify-center shrink-0">
        <Icon className="w-6 h-6 text-[#f97316]" />
      </div>
      <div>
        <p className="text-2xl sm:text-3xl font-extrabold text-[#0f2342]">
          {count}
          {suffix}
        </p>
        <p className="text-xs sm:text-sm font-medium text-slate-500">{label}</p>
      </div>
    </motion.div>
  );
}

export function LandingPage() {
  const [stats, setStats] = useState({
    totalReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
    resolutionRate: 0,
  });
  const [recentReports, setRecentReports] = useState([]);

  useEffect(() => {
    let mounted = true;
    reportsAPI
      .getPublicStats()
      .then(({ data }) => {
        if (mounted && data) setStats(data);
      })
      .catch(() => {});

    reportsAPI
      .getPublicReports({ limit: 12 })
      .then(({ data }) => {
        if (mounted && Array.isArray(data)) setRecentReports(data);
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const steps = [
    {
      num: '01',
      title: 'Capture or Upload Photo',
      desc: 'Snap a pothole directly with your phone camera or upload a photo from your gallery.',
      icon: Camera,
    },
    {
      num: '02',
      title: 'Auto-Tag GPS Location',
      desc: 'Pinpoint exact coordinates in Kalaburagi via GPS or tap directly on the interactive map.',
      icon: Navigation,
    },
    {
      num: '03',
      title: 'YOLO AI Damage Analysis',
      desc: 'Our FastAPI + YOLO vision engine detects potholes, draws bounding boxes, and estimates severity.',
      icon: Cpu,
    },
    {
      num: '04',
      title: 'Track Civic Resolution',
      desc: 'Receive a unique Complaint ID and track real-time municipal repair status from Pending to Resolved.',
      icon: CheckCircle2,
    },
  ];

  return (
    <motion.div
      {...pageTransition}
      className="min-h-screen flex flex-col bg-[#f4f6f9]"
    >
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[#0f2342] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            variants={heroContainer}
            initial="hidden"
            animate="visible"
            className="lg:col-span-7 space-y-6"
          >
            <motion.div
              variants={heroItem}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-orange-300"
            >
              <MapPin className="w-3.5 h-3.5 text-[#f97316]" />
              Serving Kalaburagi (Gulbarga), Karnataka
            </motion.div>

            <motion.h1
              variants={heroItem}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]"
            >
              Smarter Roads.{' '}
              <span className="text-[#f97316]">Safer Journeys.</span>
            </motion.h1>

            <motion.p
              variants={heroItem}
              className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed"
            >
              PotholeAI empowers Kalaburagi citizens to report road damage in seconds using
              live camera capture, GPS tagging, and YOLO computer vision—giving municipal
              teams actionable severity insights.
            </motion.p>

            <motion.div
              variants={heroItem}
              className="flex flex-wrap items-center gap-3.5 pt-2"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/report"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#f97316] hover:bg-[#ea580c] text-white font-semibold text-sm sm:text-base shadow-lg transition-colors"
                >
                  <Camera className="w-5 h-5" />
                  Report a Pothole
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/map"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm sm:text-base transition-colors"
                >
                  <MapPin className="w-5 h-5 text-[#f97316]" />
                  Explore Kalaburagi Map
                </Link>
              </motion.div>
            </motion.div>
          </motion.div>

          {/* Floating Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.44, delay: 0.16, ease: EASING }}
            className="lg:col-span-5"
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 space-y-4 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Live AI Road Telemetry
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Kalaburagi Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#091529]/70 p-3.5 border border-white/10">
                  <p className="text-xs text-slate-400">Detection Engine</p>
                  <p className="text-sm font-bold text-white mt-1">YOLOv8 Vision</p>
                </div>
                <div className="rounded-xl bg-[#091529]/70 p-3.5 border border-white/10">
                  <p className="text-xs text-slate-400">Severity Tiers</p>
                  <p className="text-sm font-bold text-[#f97316] mt-1">
                    Low / Med / High
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#091529]/70 p-4 border border-white/10 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Sedam Road Corridor</span>
                  <span className="px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 font-semibold">
                    High Priority
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Super Market Circle</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold">
                    In Progress
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300">Station Road</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                    Resolved
                  </span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Impact Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 w-full">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCounter
            label="Total Citizen Reports"
            value={stats.totalReports}
            icon={Activity}
          />
          <StatCounter
            label="Roads Repaired"
            value={stats.resolvedReports}
            icon={CheckCircle2}
          />
          <StatCounter
            label="Active Pending Cases"
            value={stats.pendingReports}
            icon={Clock}
          />
          <StatCounter
            label="Resolution Rate"
            value={Math.round(stats.resolutionRate || 0)}
            suffix="%"
            icon={ShieldAlert}
          />
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          variants={fadeInUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="text-center max-w-2xl mx-auto mb-12"
        >
          <span className="text-xs font-bold uppercase tracking-widest text-[#f97316]">
            Workflow
          </span>
          <h2 className="text-3xl font-extrabold text-[#0f2342] mt-2">
            How PotholeAI Works
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            From roadside capture to municipal resolution in four transparent steps.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                variants={staggerItem}
                whileHover={cardHover}
                className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-civic hover:shadow-civic-lg hover:border-[#f97316]/40 transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-11 h-11 rounded-xl bg-[#0f2342] text-white flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                      <Icon className="w-5 h-5 text-[#f97316]" />
                    </div>
                    <span className="text-2xl font-black text-slate-200">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0f2342] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      {/* Interactive Kalaburagi Map & Recent Reports */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#f97316]">
                Live Civic Map
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0f2342] mt-1">
                Kalaburagi Road Damage Overview
              </h2>
            </div>
            <Link
              to="/map"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#f97316] hover:text-[#ea580c]"
            >
              Open Fullscreen Map <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
          >
            <div className="lg:col-span-8">
              <PotholeMap reports={recentReports} height="430px" />
            </div>

            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              className="lg:col-span-4 space-y-3"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Recent Reports
              </h3>
              {recentReports.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-[#f4f6f9] p-6 text-center text-sm text-slate-500">
                  No reports loaded yet. Start the backend or submit the first pothole
                  report in Kalaburagi!
                </div>
              ) : (
                recentReports.slice(0, 4).map((item) => (
                  <motion.div
                    key={item.complaintId}
                    variants={staggerItem}
                    whileHover={{ y: -2 }}
                    className="rounded-2xl border border-slate-200 bg-[#f4f6f9]/60 p-4 hover:bg-white hover:shadow-civic transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-[#0f2342]">
                        {item.complaintId}
                      </span>
                      <SeverityBadge severity={item.severity} size="sm" />
                    </div>
                    <p className="text-sm font-semibold text-[#0f2342] truncate">
                      {item.roadName}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-slate-500 truncate">
                        {item.area}
                      </span>
                      <StatusBadge status={item.status} size="sm" />
                    </div>
                  </motion.div>
                ))
              )}
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </motion.div>
  );
}
