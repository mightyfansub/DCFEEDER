import express from 'express'

import { loadSavedChapters, loadWebhooks } from '../utils/fileUtils.js'
import userRoutes from '../routes/userRoutes.js'
import fileRoutes from '../routes/fileRoutes.js'
import templateRoutes from '../routes/templateRoutes.js'
import { getLogs } from '../utils/logger.js'
import axios from 'axios'

import Parser from 'rss-parser'

const router = express.Router()
const parser = new Parser()
let timesyc = 0
setInterval(() => timesyc++, 1000)
router.get('/logs', (req, res) => {
    res.json(getLogs())
})
// Status endpoint
router.get('/status', async (req, res) => {
    try {
        const webhooks = await loadWebhooks();
        let chapters = [];

        for (const webhook of webhooks.webhooks) {
            const seriesName = Object.keys(webhook)[0];
            const chapterData = await loadSavedChapters(seriesName);
            chapters.push(...chapterData); // Bölümleri diziye ekliyoruz
        }

        let filtered = chapters.sort((a, b) => new Date(b.date) - new Date(a.date));



        const stats = {
            status: 'Çalışıyor',
            uptime: timesyc,
            processedChapters: chapters.length,
            lastProcessedChapter: filtered[0] || null,
            memoryUsage: process.memoryUsage()
        };

        res.json(stats);
    } catch (error) {
        console.error('Error fetching status:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
router.post('/rss', async (req, res) => {
    try {
        const { url } = req.body

        const data = await parser.parseURL(url);

        res.json({ Status: "Success", url, item_count: data.items.length, items: data.items });
    } catch (error) {
        console.error('Error fetching status:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});
// Kullanıcı ve dosya API rotalarını ekleme
router.use('/users', userRoutes)
router.use('/files', fileRoutes)
router.use('/templates', templateRoutes)

export default router
