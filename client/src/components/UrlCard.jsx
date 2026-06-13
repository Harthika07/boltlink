import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { checkHealth } from '../utils/api';
import LinkHealthBadge from './LinkHealthBadge';
import { Copy, QrCode, BarChart3, Edit2, HeartPulse, Trash2, Calendar, MousePointerClick, ShieldAlert, Timer } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const UrlCard = ({ urlItem, onEdit, onDelete, onHealthChecked }) => {
  const [checkingHealth, setCheckingHealth] = useState(false);
  const [currentStatus, setCurrentStatus] = useState(urlItem.linkStatus || 'active');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(urlItem.shortUrl);
      toast.success('Copied!');
    } catch (err) {
      toast.error('Failed to copy short URL');
    }
  };

  const handleHealthCheck = async () => {
    try {
      setCheckingHealth(true);
      toast.loading('Pinging destination URL...', { id: 'health' });
      const data = await checkHealth(urlItem._id);
      setCurrentStatus(data.status);
      toast.success(`Check complete! Status: ${data.status.toUpperCase()} (${data.responseTime}ms)`, { id: 'health' });
      if (onHealthChecked) {
        onHealthChecked(urlItem._id, data.status);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to run health check', { id: 'health' });
    } finally {
      setCheckingHealth(false);
    }
  };

  const isExpired = urlItem.expiryDate && new Date() > new Date(urlItem.expiryDate);

  return (
    <div className="bg-[#111111] border-l-4 border-l-electricBlue border border-gray-800/40 p-5 font-spaceGrotesk hover:shadow-neonBlue transition-all duration-300 flex flex-col justify-between h-full relative group">
      <div>
        {/* Top Badges row */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {/* Health badge */}
          <LinkHealthBadge status={currentStatus} />

          {/* Status Indicators */}
          {urlItem.isOneTime && (
            <span className="bg-hotPink/10 text-hotPink border border-hotPink/30 px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider">
              One-Time
            </span>
          )}
          {urlItem.password && (
            <span className="bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider flex items-center space-x-1">
              <ShieldAlert size={10} />
              <span>Protected</span>
            </span>
          )}
          {urlItem.isOneTime && urlItem.isUsed && (
            <span className="bg-rose-500/15 text-rose-400 border border-rose-500/30 px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider">
              Used
            </span>
          )}
          {isExpired && (
            <span className="bg-rose-600 text-white border border-rose-500/30 px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider">
              Expired
            </span>
          )}
        </div>

        {/* Short URL (clickable) */}
        <div className="mb-2">
          <a
            href={urlItem.shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-bold text-electricBlue hover:underline break-all filter hover:drop-shadow-[0_0_4px_#00b4ff] transition-all duration-300"
          >
            {urlItem.shortUrl}
          </a>
        </div>

        {/* Original URL (truncated + tooltip) */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 uppercase tracking-wider font-bold mb-0.5">Destination</p>
          <div
            className="text-sm text-gray-300 truncate cursor-help border-b border-dashed border-gray-800 inline-block max-w-full"
            title={urlItem.originalUrl}
          >
            {urlItem.originalUrl}
          </div>
        </div>
      </div>

      <div>
        {/* Dates & clicks info */}
        <div className="grid grid-cols-2 gap-2 border-t border-gray-900 pt-4 mb-4 text-xs text-gray-400">
          <div className="flex items-center space-x-1.5">
            <Calendar size={12} className="text-electricBlue" />
            <span>{format(new Date(urlItem.createdAt), 'MMM dd, yyyy')}</span>
          </div>

          <div className="flex items-center space-x-1.5 justify-end">
            <MousePointerClick size={12} className="text-hotPink" />
            <span className="font-bold text-gray-200">{urlItem.totalClicks} clicks</span>
          </div>

          {urlItem.expiryDate && (
            <div className={`col-span-2 flex items-center space-x-1.5 mt-1 ${isExpired ? 'text-rose-500 font-bold' : ''}`}>
              <Timer size={12} />
              <span>
                Exp: {format(new Date(urlItem.expiryDate), 'MMM dd, yyyy')}
              </span>
            </div>
          )}
        </div>

        {/* Card Operations */}
        <div className="grid grid-cols-6 gap-2 pt-2 border-t border-gray-900/60">
          <button
            onClick={handleCopy}
            title="Copy Short URL"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-electricBlue hover:border-electricBlue transition-all duration-300 cursor-pointer"
          >
            <Copy size={14} />
          </button>

          <button
            onClick={() => onEdit(urlItem)}
            title="Edit Destination URL"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-electricBlue hover:border-electricBlue transition-all duration-300 cursor-pointer"
          >
            <Edit2 size={14} />
          </button>

          <button
            onClick={handleHealthCheck}
            disabled={checkingHealth}
            title="Check Link Health"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-electricBlue hover:border-electricBlue transition-all duration-300 disabled:opacity-50 cursor-pointer"
          >
            <HeartPulse size={14} className={checkingHealth ? 'animate-spin text-electricBlue' : ''} />
          </button>

          <button
            onClick={() => onEdit({ ...urlItem, triggerQR: true })}
            title="Show QR Code"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-electricBlue hover:border-electricBlue transition-all duration-300 cursor-pointer"
          >
            <QrCode size={14} />
          </button>

          <Link
            to={`/analytics/${urlItem._id}`}
            title="View Analytics"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-hotPink hover:border-hotPink transition-all duration-300 text-center"
          >
            <BarChart3 size={14} />
          </Link>

          <button
            onClick={() => onDelete(urlItem._id)}
            title="Delete URL"
            className="col-span-1 flex items-center justify-center p-2 border border-gray-800 text-gray-400 hover:text-rose-500 hover:border-rose-500 transition-all duration-300 cursor-pointer"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UrlCard;
