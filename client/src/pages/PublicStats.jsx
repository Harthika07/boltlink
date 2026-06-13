import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPublicStats } from '../utils/api';
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Loader2, ArrowLeft, MousePointerClick, Calendar, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const PublicStats = () => {
  const { shortCode } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPublicStats = async () => {
      try {
        setLoading(true);
        const res = await getPublicStats(shortCode);
        setData(res);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load public metrics for this link');
      } finally {
        setLoading(false);
      }
    };

    if (shortCode) {
      fetchPublicStats();
    }
  }, [shortCode]);

  return (
    <div className="min-h-screen bg-darkBg text-white flex flex-col justify-between font-spaceGrotesk relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f0f15_1px,transparent_1px),linear-gradient(to_bottom,#0f0f15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] pointer-events-none"></div>

      <header className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center border-b border-gray-900">
        <Link to="/" className="flex items-center space-x-2 text-2xl font-bold tracking-wider">
          <span>BoltLink</span>
          <span className="text-electricBlue animate-pulse">⚡</span>
        </Link>
        <Link
          to="/register"
          className="px-4 py-2 bg-electricBlue text-black hover:shadow-neonBlue transition-all duration-300 text-xs font-bold uppercase tracking-wider"
        >
          Create Your Own Links
        </Link>
      </header>

      <main className="relative z-10 max-w-2xl mx-auto w-full px-4 py-16 flex-grow flex flex-col justify-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-12 space-y-4">
            <Loader2 className="animate-spin text-electricBlue" size={32} />
            <p className="text-xs text-gray-500 uppercase tracking-widest font-bold">Querying Link Statistics...</p>
          </div>
        ) : !data ? (
          <div className="bg-cardBg border border-gray-800 p-8 text-center space-y-4 shadow-lg">
            <h2 className="text-xl font-bold text-hotPink uppercase">Stats Unavailable</h2>
            <p className="text-sm text-gray-400">
              The shortcode you requested could not be found or has been disabled.
            </p>
            <Link
              to="/"
              className="inline-flex items-center space-x-2 text-electricBlue hover:underline text-xs uppercase font-bold"
            >
              <ArrowLeft size={12} />
              <span>Return to landing</span>
            </Link>
          </div>
        ) : (
          <div className="bg-cardBg border border-electricBlue/20 p-8 shadow-2xl relative">
            <div className="absolute top-0 right-0 transform translate-x-1 -translate-y-1 w-3 h-3 bg-electricBlue shadow-neonBlue"></div>
            
            <h2 className="text-2xl font-bold uppercase tracking-wider text-white text-center mb-1">
              Public Link Telemetry
            </h2>
            <p className="text-center text-xs text-electricBlue font-bold tracking-widest uppercase mb-8">
              Code: /{shortCode}
            </p>

            {/* Clicks counter */}
            <div className="text-center mb-10 select-none">
              <p className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Total Routing Clicks</p>
              <p className="text-6xl font-extrabold text-electricBlue font-mono filter drop-shadow-[0_0_15px_rgba(0,180,255,0.4)] animate-pulse">
                {data.totalClicks}
              </p>
            </div>

            {/* Metrics Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-spaceGrotesk border-t border-gray-900 pt-6">
              <div className="bg-[#0c0c0c] border border-gray-900 p-4 flex items-center space-x-3">
                <Calendar className="text-electricBlue flex-shrink-0" size={16} />
                <div>
                  <p className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Created On</p>
                  <p className="text-white font-bold font-mono mt-0.5">
                    {format(new Date(data.createdAt), 'yyyy-MM-dd')}
                  </p>
                </div>
              </div>

              <div className="bg-[#0c0c0c] border border-gray-900 p-4 flex items-center space-x-3">
                <Clock className="text-hotPink flex-shrink-0" size={16} />
                <div>
                  <p className="text-gray-500 font-bold uppercase tracking-wider text-[9px]">Latest Routing Click</p>
                  <p className="text-white font-bold font-mono mt-0.5">
                    {data.lastVisited
                      ? format(new Date(data.lastVisited), 'yyyy-MM-dd HH:mm')
                      : 'No visits logged'}
                  </p>
                </div>
              </div>
            </div>

            {/* Visual representation */}
            <div className="mt-8 pt-6 border-t border-gray-900 text-center">
              <Link
                to="/"
                className="inline-flex items-center space-x-2 border border-gray-800 hover:border-electricBlue text-gray-400 hover:text-white px-6 py-2.5 font-bold text-xs uppercase transition-all duration-300"
              >
                <ArrowLeft size={12} />
                <span>Return to Landing</span>
              </Link>
            </div>
          </div>
        )}
      </main>

      <footer className="relative z-10 border-t border-gray-900 bg-black/60 backdrop-blur-sm py-6 text-center text-[10px] text-gray-500 font-spaceGrotesk">
        <p>© 2026 BoltLink. Your Links. At The Speed of Light.</p>
      </footer>
    </div>
  );
};

export default PublicStats;
