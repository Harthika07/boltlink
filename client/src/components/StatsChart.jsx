import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

const CHART_COLORS = ['#00b4ff', '#ff0066', '#ffb800', '#00f0ff', '#a855f7', '#10b981'];

// 30-day Clicks Area Chart
export const ClickAreaChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center border border-gray-800 text-gray-500 font-spaceGrotesk text-sm">
        No click activity recorded in the last 30 days.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111111] border border-electricBlue/40 p-3 shadow-neonBlue font-spaceGrotesk">
          <p className="text-xs text-gray-400 font-bold uppercase">{payload[0].payload.date}</p>
          <p className="text-sm text-electricBlue font-bold">{payload[0].value} clicks</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <defs>
            <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00b4ff" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#00b4ff" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
          <XAxis
            dataKey="label"
            stroke="#666666"
            tick={{ fontFamily: 'Space Grotesk', fontSize: 10 }}
            dy={10}
          />
          <YAxis
            stroke="#666666"
            tick={{ fontFamily: 'Space Grotesk', fontSize: 10 }}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="clicks"
            stroke="#00b4ff"
            strokeWidth={2}
            fillOpacity={1}
            fill="url(#colorClicks)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

// Browser Distribution Pie Chart
export const BrowserPieChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center border border-gray-800 text-gray-500 font-spaceGrotesk text-sm">
        No browser data.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111111] border border-electricBlue/30 p-2.5 shadow-md font-spaceGrotesk text-xs">
          <span className="text-white font-bold">{payload[0].name}: </span>
          <span className="text-electricBlue font-bold">{payload[0].value} visits</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full flex items-center justify-center">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
            nameKey="name"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
          <Legend
            verticalAlign="bottom"
            height={36}
            formatter={(value) => <span className="text-xs font-spaceGrotesk text-gray-400">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

// Device Distribution Bar Chart
export const DeviceBarChart = ({ data }) => {
  if (!data || data.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center border border-gray-800 text-gray-500 font-spaceGrotesk text-sm">
        No device data.
      </div>
    );
  }

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#111111] border border-hotPink/30 p-2.5 shadow-md font-spaceGrotesk text-xs">
          <span className="text-white font-bold">{payload[0].name}: </span>
          <span className="text-hotPink font-bold">{payload[0].value} visits</span>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" vertical={false} />
          <XAxis
            dataKey="name"
            stroke="#666666"
            tick={{ fontFamily: 'Space Grotesk', fontSize: 11 }}
            dy={10}
          />
          <YAxis
            stroke="#666666"
            tick={{ fontFamily: 'Space Grotesk', fontSize: 11 }}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="value" name="Visits" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={index === 0 ? '#ff0066' : index === 1 ? '#00b4ff' : '#ffb800'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
