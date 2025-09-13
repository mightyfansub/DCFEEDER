import express from 'express'
import { saveFile } from '../utils/fileUtils.js'

const router = express.Router()

router.post('/save-file', async (req, res) => {
    const { filename, content } = req.body

    if (!filename || !content) {
        return res.status(400).json({ error: 'Filename and content are required' })
    }

    const success = await saveFile(filename, content)

    if (success) {
        res.json({ message: 'File saved successfully' })
    } else {
        res.status(500).json({ error: 'Failed to save file' })
    }
})

export default router
