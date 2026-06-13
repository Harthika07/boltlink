import React, { useState, useEffect } from 'react';
import { getMyUrls, shortenUrl, deleteUrl } from '../utils/api';
import Navbar from '../components/Navbar';
import UrlCard from '../components/UrlCard';
import QRModal from '../components/QRModal';
import EditUrlModal from '../components/EditUrlModal';
import BulkUploadModal from '../components/BulkUploadModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { Link2, Sparkles, AlertTriangle, Calendar, Shield, Trash2, HelpCircle, ArrowUpRight, BarChart3, Plus, Upload, Link, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [originalUrl, setOriginalUrl] = useState('');
  const [customAlias, setCustomAlias] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [password, setPassword] = useState('');
  const [isOneTime, setIsOneTime] = useState(false);
  const [shortenLoading, setShortenLoading] = useState(false);
  const [createdResult, setCreatedResult] = useState(null);

  // Modal control states
  const [qrOpen, setQrOpen] = useState(false);
  const [qrCode, setQrCode] = useState('');
  
  const [editOpen, setEditOpen] = useState(false);
  const [editUrlItem, setEditUrlItem] = useState(null);
  
  const [bulkOpen, setBulkOpen] = useState(false);

  useEffect(() => {
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    try {
      setLoading(true);
      const data = await getMyUrls();
      setUrls(data);
    } catch (err) {
      console.error(err);
      toast.error('Failed to retrieve shortened links');
    } finally {
      setLoading(false);
    }
  };

  const handleShorten = async (e) => {
    e.preventDefault();

    if (!originalUrl) return toast.error('Please enter a destination URL');

    const urlRegex = /^(https?:\/\/[^\s$.?#].[^\s]*)$/i;
    if (!urlRegex.test(originalUrl)) {
      return toast.error('Please enter a valid URL (including http:// or https://)');
    }

    try {
      setShortenLoading(true);
      const data = await shortenUrl({
        originalUrl,
        customAlias: customAlias.trim() || undefined,
        expiryDate: expiryDate || undefined,
        password: password || undefined,
        isOneTime
      });

      toast.success('Link shortened successfully!');
      setCreatedResult(data);
      setUrls(prev => [data, ...prev]);

      // Reset form
      setOriginalUrl('');
      setCustomAlias('');
      setExpiryDate('');
      setPassword('');
      setIsOneTime(false);
    } catch (err) {
      console.error(err);
      const errMsg = err.response?.data?.message || 'Failed to shorten URL';
      toast.error(errMsg);
    } finally {
      setShortenLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this URL? All associated click logs will be permanently deleted.')) {
      try {
        await deleteUrl(id);
        toast.success('URL deleted');
        setUrls(prev => prev.filter(item => item._id !== id));
        if (createdResult && createdResult._id === id) {
          setCreatedResult(null);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to delete URL');
      }
    }
  };

  const handleEditClick = (urlItem) => {
    if (urlItem.triggerQR) {
      setQrCode(urlItem.shortCode);
      setQrOpen(true);
    } else {
      setEditUrlItem(urlItem);
      setEditOpen(true);
    }
  };

  const handleUrlUpdated = (updatedItem) => {
    setUrls(prev => prev.map(item => item._id === updatedItem._id ? updatedItem : item));
    if (createdResult && createdResult._id === updatedItem._id) {
      setCreatedResult(updatedItem);
    }
  };

  const handleHealthChecked = (id, newStatus) => {
    setUrls(prev => prev.map(item => item._id === id ? { ...item, linkStatus: newStatus } : item));
  };

  // Compute stats bar metrics
  const totalLinks = urls.length;
  const totalClicks = urls.reduce((sum, item) => sum + (item.totalClicks || 0), 0);
  const activeLinks = urls.filter(item => item.linkStatus === 'active').length;
  
  // Links created this month
  const thisMonthLinks = urls.filter(item => {
    const date = new Date(item.createdAt);
    const now = new Date();
    return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
  }).length;

  return (
    <div className="min-h-screen bg-darkBg text-white font-spaceGrotesk pb-16">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Header Title with Bulk Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-wider text-white">
              Redirection Dashboard
            </h2>
            <p className="text-xs text-gray-400">
              Generate speed-optimized links and access tracking analytics.
            </p>
          </div>

          <button
            onClick={() => setBulkOpen(true)}
            className="flex items-center space-x-2 bg-transparent border border-hotPink text-hotPink hover:bg-hotPink hover:text-black hover:shadow-neonPink transition-all duration-300 font-bold px-4 py-2.5 text-sm uppercase tracking-wider cursor-pointer"
          >
            <Upload size={14} />
            <span>Bulk CSV Import</span>
          </button>
        </div>

        {/* Stats Metrics Bar (Grid Layout) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10 select-none">
          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Total Links</p>
            <p className="text-2xl font-bold font-mono text-white mt-1">{totalLinks}</p>
          </div>
          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Total Routing Clicks</p>
            <p className="text-2xl font-bold font-mono text-white mt-1">{totalClicks}</p>
          </div>
          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Active Links</p>
            <p className="text-2xl font-bold font-mono text-teal-400 mt-1">{activeLinks}</p>
          </div>
          <div className="bg-[#111111] border-l-2 border-electricBlue p-4 border border-gray-800/20">
            <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Created This Month</p>
            <p className="text-2xl font-bold font-mono text-hotPink mt-1">{thisMonthLinks}</p>
          </div>
        </div>

        {/* Shorten Form Box */}
        <div className="bg-[#111111] border border-gray-800 p-6 mb-10 shadow-lg relative">
          <div className="absolute top-0 right-0 transform translate-x-1.5 -translate-y-1.5 w-3 h-3 bg-electricBlue shadow-neonBlue"></div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-4 flex items-center space-x-2">
            <Sparkles size={16} className="text-electricBlue animate-pulse" />
            <span>Shorten A New Link</span>
          </h3>

          <form onSubmit={handleShorten} className="space-y-6">
            {/* Row 1: Long URL */}
            <div>
              <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                Long URL (requires http:// or https://)
              </label>
              <input
                type="text"
                value={originalUrl}
                onChange={(e) => setOriginalUrl(e.target.value)}
                placeholder="https://example.com/very-long-original-url"
                className="w-full bg-[#0d0d0d] text-white px-3 py-3 border-b-2 border-electricBlue focus:outline-none focus:border-hotPink focus:shadow-neonPink transition-all duration-300 font-spaceGrotesk text-sm"
                required
              />
            </div>

            {/* Row 2: Advanced Options (Custom Alias, Expiry, Password) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                  Custom Alias (Optional)
                </label>
                <input
                  type="text"
                  value={customAlias}
                  onChange={(e) => setCustomAlias(e.target.value)}
                  placeholder="my-custom-code"
                  className="w-full bg-[#0d0d0d] text-white px-3 py-2.5 border-b border-electricBlue/40 focus:outline-none focus:border-hotPink transition-all duration-300 font-spaceGrotesk text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                  Expiry Date (Optional)
                </label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full bg-[#0d0d0d] text-white px-3 py-2 border-b border-electricBlue/40 focus:outline-none focus:border-hotPink transition-all duration-300 font-spaceGrotesk text-sm cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-electricBlue tracking-wider uppercase mb-2">
                  Password Protection (Optional)
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Access password"
                  className="w-full bg-[#0d0d0d] text-white px-3 py-2.5 border-b border-electricBlue/40 focus:outline-none focus:border-hotPink transition-all duration-300 font-spaceGrotesk text-sm"
                />
              </div>
            </div>

            {/* Row 3: One-Time Switch & Submit */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pt-2">
              <label className="flex items-center space-x-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isOneTime}
                  onChange={(e) => setIsOneTime(e.target.checked)}
                  className="w-4 h-4 bg-[#0d0d0d] border border-electricBlue checked:bg-electricBlue accent-electricBlue rounded-none cursor-pointer"
                />
                <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                  One-time link (destroys itself immediately after first click)
                </span>
              </label>

              <button
                type="submit"
                disabled={shortenLoading}
                className="flex items-center space-x-2 bg-electricBlue text-black hover:shadow-neonBlue font-bold px-8 py-3 text-sm uppercase tracking-wider transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {shortenLoading ? (
                  <>
                    <LoadingSpinner />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <span>Generate Shortcode</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Creation Success Banner */}
          {createdResult && (
            <div className="mt-8 border border-teal-500 bg-teal-500/5 p-4 animate-fadeIn">
              <h4 className="text-xs font-bold text-teal-400 uppercase tracking-widest mb-2">
                ⚡ LINK READY TO SHARE
              </h4>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="break-all font-mono text-sm">
                  <span className="text-gray-500">Short URL: </span>
                  <a
                    href={createdResult.shortUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-electricBlue hover:underline font-bold"
                  >
                    {createdResult.shortUrl}
                  </a>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(createdResult.shortUrl);
                      toast.success('Copied!');
                    }}
                    className="px-3 py-1 bg-teal-500 text-black hover:bg-teal-400 transition-colors font-bold text-xs uppercase"
                  >
                    Copy Link
                  </button>
                  <button
                    onClick={() => {
                      setQrCode(createdResult.shortCode);
                      setQrOpen(true);
                    }}
                    className="px-3 py-1 border border-teal-500 text-teal-400 hover:bg-teal-500 hover:text-black transition-all font-bold text-xs uppercase"
                  >
                    QR Code
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* URLs Bento Grid Listing */}
        <div>
          <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-6">
            Your Link Vault ({urls.length})
          </h3>

          {loading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="animate-spin text-electricBlue" size={32} />
            </div>
          ) : urls.length === 0 ? (
            <div className="bg-[#111111] border border-gray-800 p-12 text-center text-gray-500 font-spaceGrotesk text-sm select-none">
              Your link vault is currently empty. Enter a destination above to create your first shortcode.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {urls.map((item) => (
                <div key={item._id} className="h-full">
                  <UrlCard
                    urlItem={item}
                    onEdit={handleEditClick}
                    onDelete={handleDelete}
                    onHealthChecked={handleHealthChecked}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals integration */}
      <QRModal
        shortCode={qrCode}
        isOpen={qrOpen}
        onClose={() => {
          setQrOpen(false);
          setQrCode('');
        }}
      />

      <EditUrlModal
        urlItem={editUrlItem}
        isOpen={editOpen}
        onClose={() => {
          setEditOpen(false);
          setEditUrlItem(null);
        }}
        onUpdated={handleUrlUpdated}
      />

      <BulkUploadModal
        isOpen={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onUploadSuccess={fetchUrls}
      />
    </div>
  );
};

export default Dashboard;
