const Url = require('../models/Url');
const Click = require('../models/Click');
const bcrypt = require('bcryptjs');
const { customAlphabet } = require('nanoid');
const qrcode = require('qrcode');
const fetch = require('node-fetch');
const papaparse = require('papaparse');
const fs = require('fs');

// Create 6-character custom alphabet nanoid generator
const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789', 6);

// Helper to get client IP
const getClientIp = (req) => {
  let ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
  if (ip.includes('::ffff:')) {
    ip = ip.split('::ffff:')[1];
  }
  if (ip === '::1' || ip === '127.0.0.1') {
    return '172.21.0.115'; // Default to our active local network IP or mock IP for testing
  }
  return ip;
};

// POST /api/url/shorten
exports.shortenUrl = async (req, res) => {
  const { originalUrl, customAlias, expiryDate, password, isOneTime } = req.body;

  try {
    // Check if customAlias is provided and unique
    if (customAlias) {
      const aliasExists = await Url.findOne({
        $or: [{ customAlias }, { shortCode: customAlias }]
      });
      if (aliasExists) {
        return res.status(400).json({ message: 'Custom alias or short code already in use' });
      }
    }

    // Hash password if provided
    let hashedPassword = undefined;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    // Generate unique shortCode
    let shortCode = customAlias || nanoid();
    if (!customAlias) {
      let codeExists = await Url.findOne({
        $or: [{ shortCode }, { customAlias: shortCode }]
      });
      while (codeExists) {
        shortCode = nanoid();
        codeExists = await Url.findOne({
          $or: [{ shortCode }, { customAlias: shortCode }]
        });
      }
    }

    const url = new Url({
      userId: req.user.id,
      originalUrl,
      shortCode,
      customAlias: customAlias || undefined,
      expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      password: hashedPassword,
      isOneTime: isOneTime || false,
      linkStatus: 'active'
    });

    await url.save();

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const shortUrl = `${baseUrl}/api/url/r/${shortCode}`;

    res.status(201).json({
      ...url.toObject(),
      shortUrl
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// GET /api/url/my-urls
exports.getMyUrls = async (req, res) => {
  try {
    const urls = await Url.find({ userId: req.user.id }).sort({ createdAt: -1 });
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    const results = urls.map(url => ({
      ...url.toObject(),
      shortUrl: `${baseUrl}/api/url/r/${url.shortCode}`
    }));

    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// PUT /api/url/:id
exports.updateUrl = async (req, res) => {
  const { originalUrl } = req.body;

  try {
    let url = await Url.findById(req.params.id);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Verify ownership
    if (url.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    url.originalUrl = originalUrl;
    await url.save();

    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const shortUrl = `${baseUrl}/api/url/r/${url.shortCode}`;

    res.json({
      ...url.toObject(),
      shortUrl
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// DELETE /api/url/:id
exports.deleteUrl = async (req, res) => {
  try {
    const url = await Url.findById(req.params.id);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Verify ownership
    if (url.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Delete associated Click analytics
    await Click.deleteMany({ urlId: url._id });

    // Delete the URL
    await Url.deleteOne({ _id: url._id });

    res.json({ message: 'URL and associated analytics deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// GET /api/url/qr/:shortCode
exports.getQRCode = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';
    const redirectUrl = `${baseUrl}/api/url/r/${shortCode}`;

    const qrCodeBase64 = await qrcode.toDataURL(redirectUrl, {
      errorCorrectionLevel: 'H',
      type: 'image/png',
      quality: 0.95,
      margin: 2,
      width: 400,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    res.json({
      qrCode: qrCodeBase64,
      redirectUrl,
      shortCode
    });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// POST /api/url/check-password/:shortCode
exports.checkPassword = async (req, res) => {
  const { shortCode } = req.params;
  const { password } = req.body;

  try {
    const url = await Url.findOne({
      $or: [{ shortCode }, { customAlias: shortCode }]
    });

    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    if (!url.password) {
      return res.json({ valid: true });
    }

    const isMatch = await bcrypt.compare(password, url.password);
    return res.json({ valid: isMatch });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// POST /api/url/check-health/:id
exports.checkHealth = async (req, res) => {
  try {
    const url = await Url.findById(req.params.id);
    if (!url) {
      return res.status(404).json({ message: 'URL not found' });
    }

    // Verify ownership
    if (url.userId.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const startTime = Date.now();
    let status = 'active';
    let responseTime = 0;

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 seconds timeout

      const response = await fetch(url.originalUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) BoltLinkHealthCheck/1.0'
        }
      });
      clearTimeout(timeoutId);

      responseTime = Date.now() - startTime;
      if (responseTime > 2000) {
        status = 'slow';
      } else {
        status = 'active';
      }
    } catch (fetchErr) {
      status = 'dead';
      responseTime = Date.now() - startTime;
    }

    url.linkStatus = status;
    url.lastChecked = new Date();
    await url.save();

    res.json({ status, responseTime });
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
};

// POST /api/url/bulk-shorten
exports.bulkShorten = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Please upload a CSV file' });
  }

  try {
    const csvData = fs.readFileSync(req.file.path, 'utf8');
    const parsed = papaparse.parse(csvData, {
      header: true,
      skipEmptyLines: true
    });

    // Clean temp uploaded file
    fs.unlinkSync(req.file.path);

    const rows = parsed.data.slice(0, 100); // Max 100 rows per requirements
    const results = [];
    const baseUrl = process.env.BASE_URL || 'http://localhost:5000';

    for (const row of rows) {
      const { originalUrl, customAlias, expiryDate, password, isOneTime } = row;

      if (!originalUrl) {
        results.push({ success: false, error: 'originalUrl column is missing' });
        continue;
      }

      // Check if originalUrl is valid url
      const urlRegex = /^(https?:\/\/[^\s$.?#].[^\s]*)$/i;
      if (!urlRegex.test(originalUrl)) {
        results.push({ success: false, originalUrl, error: 'Invalid URL format' });
        continue;
      }

      try {
        let finalAlias = customAlias ? customAlias.trim() : undefined;
        if (finalAlias) {
          const aliasExists = await Url.findOne({
            $or: [{ customAlias: finalAlias }, { shortCode: finalAlias }]
          });
          if (aliasExists) {
            results.push({ success: false, originalUrl, error: `Custom alias "${finalAlias}" is already in use` });
            continue;
          }
        }

        let hashedPassword = undefined;
        if (password) {
          const salt = await bcrypt.genSalt(10);
          hashedPassword = await bcrypt.hash(password.trim(), salt);
        }

        let shortCode = finalAlias || nanoid();
        if (!finalAlias) {
          let codeExists = await Url.findOne({
            $or: [{ shortCode }, { customAlias: shortCode }]
          });
          while (codeExists) {
            shortCode = nanoid();
            codeExists = await Url.findOne({
              $or: [{ shortCode }, { customAlias: shortCode }]
            });
          }
        }

        const url = new Url({
          userId: req.user.id,
          originalUrl: originalUrl.trim(),
          shortCode,
          customAlias: finalAlias || undefined,
          expiryDate: expiryDate ? new Date(expiryDate) : undefined,
          password: hashedPassword,
          isOneTime: (isOneTime && isOneTime.toLowerCase() === 'true') || false,
          linkStatus: 'active'
        });

        await url.save();

        results.push({
          success: true,
          originalUrl,
          shortUrl: `${baseUrl}/api/url/r/${shortCode}`,
          shortCode
        });
      } catch (err) {
        results.push({ success: false, originalUrl, error: err.message });
      }
    }

    res.json(results);
  } catch (err) {
    console.error(err);
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    res.status(500).send('Server error processing CSV file');
  }
};

// GET /api/url/r/:shortCode (Public redirect)
exports.redirectUrl = async (req, res) => {
  const { shortCode } = req.params;

  try {
    const url = await Url.findOne({
      $or: [{ shortCode }, { customAlias: shortCode }]
    });

    if (!url) {
      return res.status(404).send('<h1>Link Not Found</h1><p>The link you are trying to reach does not exist.</p>');
    }

    // Expiry Check
    if (url.expiryDate && new Date() > url.expiryDate) {
      return res.status(410).send('<h1>Link Expired</h1><p>This link has expired and is no longer available.</p>');
    }

    // One-Time Check
    if (url.isOneTime && url.isUsed) {
      return res.status(410).send('<h1>One-Time Link Used</h1><p>This single-use link has already been visited and is now destroyed.</p>');
    }

    // Password Check
    if (url.password) {
      const submittedPwd = req.query.pwd;
      if (!submittedPwd) {
        return res.status(403).json({ message: 'Password required' });
      }
      const isMatch = await bcrypt.compare(submittedPwd, url.password);
      if (!isMatch) {
        return res.status(403).json({ message: 'Incorrect password' });
      }
    }

    // Parse User Agent
    const ua = req.headers['user-agent'] || '';
    let browser = 'Unknown';
    let device = 'Desktop';

    // Simple Browser Parsing
    if (ua.includes('Firefox')) browser = 'Firefox';
    else if (ua.includes('Chrome') && !ua.includes('Chromium') && !ua.includes('Edg')) browser = 'Chrome';
    else if (ua.includes('Safari') && !ua.includes('Chrome')) browser = 'Safari';
    else if (ua.includes('Edg')) browser = 'Edge';
    else if (ua.includes('Opera') || ua.includes('OPR')) browser = 'Opera';

    // Simple Device Parsing
    if (ua.includes('Mobile') || ua.includes('Android') || ua.includes('iPhone')) {
      device = 'Mobile';
    } else if (ua.includes('Tablet') || ua.includes('iPad')) {
      device = 'Tablet';
    }

    // Get Country from ip-api.com
    let country = 'Unknown';
    const clientIp = getClientIp(req);
    try {
      const controller = new AbortController();
      const tId = setTimeout(() => controller.abort(), 1500); // fast timeout for geoloc

      const ipResponse = await fetch(`http://ip-api.com/json/${clientIp}`, { signal: controller.signal });
      clearTimeout(tId);

      const ipData = await ipResponse.json();
      if (ipData && ipData.status === 'success') {
        country = ipData.country || 'Unknown';
      }
    } catch (ipErr) {
      // Keep country as Unknown on API timeout/error
    }

    // Create Click record
    const click = new Click({
      urlId: url._id,
      userAgent: ua,
      referrer: req.headers['referer'] || 'Direct',
      browser,
      device,
      country
    });
    await click.save();

    // Increment click counts and update isUsed if one-time
    url.totalClicks += 1;
    if (url.isOneTime) {
      url.isUsed = true;
    }
    await url.save();

    // Redirect
    res.redirect(302, url.originalUrl);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error during redirection');
  }
};
