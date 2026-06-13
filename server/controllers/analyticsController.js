const Url = require('../models/Url');
const Click = require('../models/Click');

// GET /api/analytics/public/:shortCode (No auth)
exports.getPublicStats = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOne({
      $or: [{ shortCode }, { customAlias: shortCode }]
    });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    const lastClick = await Click.findOne({ urlId: url._id }).sort({ visitedAt: -1 });

    res.json({
      totalClicks: url.totalClicks,
      createdAt: url.createdAt,
      lastVisited: lastClick ? lastClick.visitedAt : null
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// GET /api/analytics/:urlId (JWT protected)
exports.getAnalytics = async (req, res) => {
  const { urlId } = req.params;

  try {
    const url = await Url.findById(urlId);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Verify ownership
    if (url.userId.toString() !== req.user.id) {
      return res.status(410).json({ message: 'Unauthorized access to analytics' });
    }

    // Get latest click
    const lastClick = await Click.findOne({ urlId: url._id }).sort({ visitedAt: -1 });

    // Get recent 10 clicks
    const recentVisits = await Click.find({ urlId: url._id })
      .sort({ visitedAt: -1 })
      .limit(10);

    // Get all clicks to compute distributions
    const clicks = await Click.find({ urlId: url._id });

    // 1. Calculate 30-day activity
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const clickCountsByDate = {};
    clicks.forEach(click => {
      if (click.visitedAt >= thirtyDaysAgo) {
        const dateStr = click.visitedAt.toISOString().split('T')[0];
        clickCountsByDate[dateStr] = (clickCountsByDate[dateStr] || 0) + 1;
      }
    });

    const dailyClicks = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const formattedLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyClicks.push({
        date: dateStr,
        label: formattedLabel,
        clicks: clickCountsByDate[dateStr] || 0
      });
    }

    // 2. Group by Browser, Device, Country
    const browserCounts = {};
    const deviceCounts = {};
    const countryCounts = {};

    clicks.forEach(click => {
      const b = click.browser || 'Unknown';
      const d = click.device || 'Desktop';
      const c = click.country || 'Unknown';

      browserCounts[b] = (browserCounts[b] || 0) + 1;
      deviceCounts[d] = (deviceCounts[d] || 0) + 1;
      countryCounts[c] = (countryCounts[c] || 0) + 1;
    });

    const browserStats = Object.keys(browserCounts).map(name => ({
      name,
      value: browserCounts[name]
    }));

    const deviceStats = Object.keys(deviceCounts).map(name => ({
      name,
      value: deviceCounts[name]
    }));

    const countryStats = Object.keys(countryCounts).map(name => ({
      name,
      value: countryCounts[name]
    })).sort((a, b) => b.value - a.value);

    res.json({
      totalClicks: url.totalClicks,
      lastVisited: lastClick ? lastClick.visitedAt : null,
      recentVisits,
      dailyClicks,
      browserStats,
      deviceStats,
      countryStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};
