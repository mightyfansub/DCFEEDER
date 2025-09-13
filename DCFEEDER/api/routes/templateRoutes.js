import express from 'express'
import { loadTemplates } from '../utils/fileUtils.js'

const router = express.Router()

router.get('/api/templates', async (req, res) => {
    const templates = await loadTemplates()
    res.json(templates)
})


export default router
