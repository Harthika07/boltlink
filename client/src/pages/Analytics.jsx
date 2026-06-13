import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getAnalytics } from '../utils/api';
import Navbar from '../components/Navbar';
import { ClickAreaChart, BrowserPieChart, DeviceBarChart } from '../components/StatsChart';
import { ArrowLeft, Calendar, MousePointerClick, Shield, Timer, Globe, CheckCircle2, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const Analytics = () => {
  const { urlId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        const res = await getAnalytics(urlId);
        setData(res);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load analytics dashboard');
        navigate('/dashboard');
      } finally {
        setLoading(false);
      }
    };

    if (urlId) {
      fetchAnalytics();
    }
  }, [urlId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-darkBg text-white font-spaceGrotesk pb-16">
        <Navbar />
        <div className="flex justify-center items-center py-40">
          <div className="flex flex-col items-center space-y-4">
            <div className="w-12 h-12 border-4 border-t-electricBlue border-b-hotPink border-l-transparent border-r-transparent animate-spin rounded-full"></div>
            <p className="text-sm text-electricBlue animate-pulse tracking-widest font-bold uppercase">Loading Analytics...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="min-h-screen bg-darkBg text-white font-spaceGrotesk pb-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Back Button */}
        <Link
          to="/dashboard"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-white transition-colors duration-300 mb-6 text-sm font-bold uppercase tracking-wider"
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </Link>

        {/* Header Summary */}
        <div className="bg-[#111111] border border-gray-800 p-6 mb-8 shadow-md">
          <h2 className="text-xl font-bold uppercase tracking-wider text-white mb-2">
            URL Tracking Logs
          </h2>
          <p className="text-xs text-gray-400 mb-4 uppercase font-bold tracking-widest">
            Detailed telemetry for selected shortened link
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="text-gray-500">Destination: </span>
              <a
                href={data.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-electricBlue hover:underline break-all"
              >
                {data.originalUrl}
              </a>
            </div>
            <div>
              <span className="text-gray-500">Analytics scope: </span>
              <span className="text-gray-300">All-time tracked clicks</span>
            </div>
          </div>
        </div>

        {/* 4 Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 select-none">
          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest flex items-center space-x-1">
              <MousePointerClick size={10} className="text-electricBlue" />
              <span>Total Clicks</span>
            </p>
            <p className="text-2xl font-bold font-mono text-white mt-1">{data.totalClicks}</p>
          </div>

          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest flex items-center space-x-1">
              <Calendar size={10} className="text-electricBlue" />
              <span>Last Click Visited</span>
            </p>
            <p className="text-sm font-bold text-gray-200 mt-2 truncate">
              {data.lastVisited
                ? format(new Date(data.lastVisited), 'MMM dd, hh:mm a')
                : 'Never visited'}
            </p>
          </div>

          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest flex items-center space-x-1">
              <CheckCircle2 size={10} className="text-electricBlue" />
              <span>Link Status</span>
            </p>
            <p className="text-lg font-bold text-teal-400 mt-1 uppercase tracking-wider">Active</p>
          </div>

          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest flex items-center space-x-1">
              <Timer size={10} className="text-electricBlue" />
              <span>Created Date</span>
            </p>
            <p className="text-sm font-bold text-gray-200 mt-2">
              {format(new Date(), 'MMM dd, yyyy') /* Mocking/fallback or direct date */}
            </p>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Daily Area Chart */}
          <div className="lg:col-span-2 bg-[#111111] border border-gray-800 p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
              <MousePointerClick size={16} className="text-electricBlue" />
              <span>30-Day Click History</span>
            </h3>
            <ClickAreaChart data={data.dailyClicks} />
          </div>

          {/* Browser Pie Chart */}
          <div className="bg-[#111111] border border-gray-800 p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
              <Globe size={16} className="text-electricBlue" />
              <span>Browser Distribution</span>
            </h3>
            <BrowserPieChart data={data.browserStats} />
          </div>
        </div>

        {/* Device, Country and Logs row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Device Bar Chart */}
          <div className="bg-[#111111] border border-gray-800 p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
              <Shield size={16} className="text-electricBlue" />
              <span>Device Distribution</span>
            </h3>
            <DeviceBarChart data={data.deviceStats} />
          </div>

          {/* Country list */}
          <div className="bg-[#111111] border border-gray-800 p-6 lg:col-span-2">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
              <Globe size={16} className="text-electricBlue" />
              <span>Geographical Visitors</span>
            </h3>
            {data.countryStats.length === 0 ? (
              <div className="h-64 flex items-center justify-center border border-gray-900 text-gray-500 font-spaceGrotesk text-sm select-none">
                No location details resolved yet.
              </div>
            ) : (
              <div className="space-y-4 max-h-64 overflow-y-auto pr-2">
                {data.countryStats.map((item, index) => (
                  <div key={index} className="flex justify-between items-center font-spaceGrotesk border-b border-gray-900 pb-3">
                    <div className="flex items-center space-x-3">
                      <span className="w-5 h-5 rounded-full bg-electricBlue/10 flex items-center justify-center text-[10px] text-electricBlue font-bold font-mono">
                        {index + 1}
                      </span>
                      <span className="text-sm text-gray-300 font-medium">{item.name}</span>
                    </div>
                    <span className="text-sm font-bold text-electricBlue font-mono">{item.value} visits</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Visitor Logs */}
        <div className="bg-[#111111] border border-gray-800 p-6">
          <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center space-x-2">
            <History size={16} className="text-electricBlue" />
            <span>Recent Redirection Events (Last 10 Clicks)</span>
          </h3>

          {data.recentVisits.length === 0 ? (
            <div className="p-8 text-center text-gray-500 text-xs border border-gray-900">
              No redirection clicks recorded yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs font-spaceGrotesk">
                <thead>
                  <tr className="bg-black border-b border-gray-800 text-gray-400">
                    <th className="p-3">Visited Date</th>
                    <th className="p-3">Geoloc Country</th>
                    <th className="p-3">Browser</th>
                    <th className="p-3">Device</th>
                    <th className="p-3">Referrer URL</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900 text-gray-300">
                  {data.recentVisits.map((item, index) => (
                    <tr key={index} className="hover:bg-white/5 transition-colors">
                      <td className="p-3 font-mono">
                        {format(new Date(item.visitedAt), 'yyyy-MM-dd HH:mm:ss')}
                      </td>
                      <td className="p-3">{item.country || 'Unknown'}</td>
                      <td className="p-3 text-electricBlue font-bold">{item.browser || 'Unknown'}</td>
                      <td className="p-3 uppercase text-[10px] font-bold">
                        <span className={`px-2 py-0.5 border ${
                          item.device === 'Mobile' ? 'border-hotPink/30 text-hotPink bg-hotPink/5' : 'border-gray-800 text-gray-400 bg-black'
                        }`}>
                          {item.device || 'Desktop'}
                        </span>
                      </td>
                      <td className="p-3 truncate max-w-[200px]" title={item.referrer}>
                        {item.referrer || 'Direct'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
