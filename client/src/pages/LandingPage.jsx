import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Zap, BarChart3, QrCode, ShieldAlert, Activity, FileSpreadsheet, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  // Counters for visual appeal
  const [linksCount, setLinksCount] = useState(0);
  const [clicksCount, setClicksCount] = useState(0);
  const [uptime, setUptime] = useState(99.0);

  useEffect(() => {
    // Fast counting micro-animation
    const linksInterval = setInterval(() => {
      setLinksCount(prev => (prev >= 1420 ? 1420 : prev + 10));
    }, 15);

    const clicksInterval = setInterval(() => {
      setClicksCount(prev => (prev >= 8490 ? 8490 : prev + 70));
    }, 15);

    const uptimeInterval = setInterval(() => {
      setUptime(prev => (prev >= 99.9 ? 99.9 : parseFloat((prev + 0.1).toFixed(1))));
    }, 80);

    return () => {
      clearInterval(linksInterval);
      clearInterval(clicksInterval);
      clearInterval(uptimeInterval);
    };
  }, []);

  const features = [
    {
      icon: Zap,
      title: 'Light Speed Redirects',
      desc: 'Engineered for high performance. Redirection routing resolved under 10ms with minimal overhead.',
      color: 'text-electricBlue border-electricBlue/20 shadow-[0_0_15px_rgba(0,180,255,0.05)]'
    },
    {
      icon: BarChart3,
      title: 'Advanced Analytics',
      desc: 'Real-time breakdown of user browsers, device types, referrer channels, and geographical locations.',
      color: 'text-hotPink border-hotPink/20 shadow-[0_0_15px_rgba(255,0,102,0.05)]'
    },
    {
      icon: QrCode,
      title: 'QR Code Generator',
      desc: 'Generate printable, high-resolution QR codes instantly. Fully tested for scan capabilities on mobile.',
      color: 'text-electricBlue border-electricBlue/20 shadow-[0_0_15px_rgba(0,180,255,0.05)]'
    },
    {
      icon: Activity,
      title: 'Link Health Checker',
      desc: 'Automated background ping engine monitoring HTTP targets. Flags active, slow, or dead links.',
      color: 'text-hotPink border-hotPink/20 shadow-[0_0_15px_rgba(255,0,102,0.05)]'
    },
    {
      icon: FileSpreadsheet,
      title: 'Bulk CSV Import',
      desc: 'Upload a standard spreadsheet and shorten up to 100 links in a single request. Download template ready.',
      color: 'text-electricBlue border-electricBlue/20 shadow-[0_0_15px_rgba(0,180,255,0.05)]'
    },
    {
      icon: ShieldAlert,
      title: 'Secure link gates',
      desc: 'Hash destinations with bcrypt passwords or set self-destructing, one-time redirect gates.',
      color: 'text-hotPink border-hotPink/20 shadow-[0_0_15px_rgba(255,0,102,0.05)]'
    }
  ];

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col justify-between font-spaceGrotesk relative overflow-hidden">
      {/* Animated blue grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f0f15_1px,transparent_1px),linear-gradient(to_bottom,#0f0f15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none"></div>

      {/* Landing Navbar */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center border-b border-gray-900">
        <div className="flex items-center space-x-2 text-2xl font-bold tracking-wider">
          <span>BoltLink</span>
          <span className="text-electricBlue animate-pulse">⚡</span>
        </div>
        <div className="flex space-x-4">
          <Link
            to="/login"
            className="px-4 py-2 border border-electricBlue text-electricBlue hover:bg-electricBlue hover:text-black hover:shadow-neonBlue transition-all duration-300 text-sm font-bold uppercase"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 bg-electricBlue text-black hover:shadow-neonBlue transition-all duration-300 text-sm font-bold uppercase"
          >
            Sign Up
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center flex-grow flex flex-col justify-center">
        <h1 className="text-5xl sm:text-7xl font-extrabold tracking-tight mb-4 select-none">
          BoltLink <span className="text-electricBlue filter drop-shadow-[0_0_15px_rgba(0,180,255,0.6)]">⚡</span>
        </h1>
        <p className="text-lg sm:text-2xl font-bold text-gray-400 tracking-wider mb-8">
          Your Links. <span className="text-hotPink">At The Speed of Light.</span>
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-16">
          <Link
            to="/register"
            className="flex items-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue px-8 py-4 text-base font-bold uppercase group transition-all duration-300 w-full sm:w-auto text-center justify-center cursor-pointer"
          >
            <span>Get Started Free</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            to="/login"
            className="px-8 py-4 border border-gray-700 text-gray-300 hover:text-white hover:border-electricBlue transition-all duration-300 text-base font-bold uppercase w-full sm:w-auto text-center"
          >
            Access Portal
          </Link>
        </div>

        {/* Dynamic Counters Bar */}
        <div className="grid grid-cols-3 gap-4 max-w-4xl mx-auto w-full border border-gray-800/80 bg-[#111111]/60 backdrop-blur-md p-6 sm:p-8 mb-24 select-none">
          <div className="text-center">
            <p className="text-2xl sm:text-4xl font-extrabold text-electricBlue font-mono">
              {linksCount.toLocaleString()}+
            </p>
            <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest font-bold mt-1">
              Links Created
            </p>
          </div>
          <div className="text-center border-x border-gray-800">
            <p className="text-2xl sm:text-4xl font-extrabold text-hotPink font-mono">
              {clicksCount.toLocaleString()}+
            </p>
            <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest font-bold mt-1">
              Clicks Routed
            </p>
          </div>
          <div className="text-center">
            <p className="text-2xl sm:text-4xl font-extrabold text-teal-400 font-mono">
              {uptime}%
            </p>
            <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest font-bold mt-1">
              Server Uptime
            </p>
          </div>
        </div>

        {/* Features Bento Grid */}
        <section className="mb-16 text-left">
          <h2 className="text-3xl font-extrabold uppercase text-center mb-12 tracking-wide">
            Core Features
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <div
                  key={i}
                  className={`bg-[#111111] border border-gray-800 p-6 flex flex-col justify-between hover:border-electricBlue/40 hover:shadow-neonBlue transition-all duration-300`}
                >
                  <div>
                    <div className={`w-10 h-10 flex items-center justify-center border border-gray-800 mb-4 ${feat.color}`}>
                      <Icon size={20} />
                    </div>
                    <h3 className="text-lg font-bold uppercase tracking-wider text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed font-spaceGrotesk">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gray-900 bg-black/60 backdrop-blur-sm py-8 text-center text-xs text-gray-500 font-spaceGrotesk">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 BoltLink. Your Links. At The Speed of Light.</p>
          <div className="flex space-x-6">
            <a href="https://katomaran.com" target="_blank" rel="noopener noreferrer" className="hover:text-electricBlue transition-colors font-bold uppercase">
              Katomaran Hackathon
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
