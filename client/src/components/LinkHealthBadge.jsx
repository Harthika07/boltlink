import React from 'react';
import { Activity, AlertTriangle, XOctagon } from 'lucide-react';

const LinkHealthBadge = ({ status }) => {
  let badgeStyle = '';
  let Icon = Activity;
  let text = '';

  switch (status) {
    case 'active':
      badgeStyle = 'bg-teal-500/10 text-teal-400 border-teal-500/30 shadow-[0_0_10px_rgba(45,212,191,0.1)]';
      Icon = Activity;
      text = 'Active';
      break;
    case 'slow':
      badgeStyle = 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.1)]';
      Icon = AlertTriangle;
      text = 'Slow';
      break;
    case 'dead':
      badgeStyle = 'bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-[0_0_10px_rgba(251,113,133,0.1)]';
      Icon = XOctagon;
      text = 'Dead';
      break;
    default:
      badgeStyle = 'bg-gray-500/10 text-gray-400 border-gray-500/30';
      Icon = Activity;
      text = 'Unknown';
  }

  return (
    <div className={`inline-flex items-center space-x-1.5 px-2.5 py-1 text-xs font-bold font-spaceGrotesk border rounded-full ${badgeStyle}`}>
      <Icon size={12} className="animate-pulse" />
      <span className="tracking-wide uppercase">{text}</span>
    </div>
  );
};

export default LinkHealthBadge;
