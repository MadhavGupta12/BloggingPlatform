const express = require('express');
const https = require('https');
const router = express.Router();

// Get top headlines
router.get('/top', async (req, res) => {
  try {
    const apiKey = process.env.NEWS_API_KEY;
    const url = `${process.env.NEWS_API_URL}/top-headlines?country=us&apiKey=${apiKey}`;

    https.get(url, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const parsedData = JSON.parse(data);
          if (parsedData.status === 'error') {
            return res.status(400).json({ message: parsedData.message || 'Error from News API' });
          }
          res.json(parsedData);
        } catch (e) {
          res.status(500).json({ message: 'Error parsing news data' });
        }
      });
    }).on('error', (err) => {
      res.status(500).json({ message: 'Error fetching news' });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Search news/blogs
router.get('/search', async (req, res) => {
  try {
    const query = req.query.q || 'technology';
    const apiKey = process.env.NEWS_API_KEY;
    const url = `${process.env.NEWS_API_URL}/everything?q=${encodeURIComponent(query)}&apiKey=${apiKey}&pageSize=10`;

    https.get(url, (apiRes) => {
      let data = '';
      apiRes.on('data', (chunk) => { data += chunk; });
      apiRes.on('end', () => {
        try {
          const parsedData = JSON.parse(data);
          if (parsedData.status === 'error') {
            return res.status(400).json({ message: parsedData.message || 'Error from News API' });
          }
          res.json(parsedData);
        } catch (e) {
          res.status(500).json({ message: 'Error parsing news data' });
        }
      });
    }).on('error', (err) => {
      res.status(500).json({ message: 'Error fetching news' });
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
