import { promises as fs } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { addLog } from './logger.js'
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

// Helper function to ensure directory exists
export const ensureDirectoryExists = async (dirPath) => {
    try {
        await fs.access(dirPath)
    } catch {
        await fs.mkdir(dirPath, { recursive: true })
    }
}

// Helper function to load saved chapters
export const loadSavedChapters = async (feedName) => {
    try {
        const data = await fs.readFile(join(__dirname, '../../sources/chapters_'+feedName+'.json'), 'utf8')
        return JSON.parse(data)
    } catch (error) {
        addLog('Error loading chapters:'+ error,"error")
        return []
    }
}

// Helper function to save chapters
export const saveChapters = async (feedName,chapters) => {
    try {
        await ensureDirectoryExists(join(__dirname, '../../sources'))
        await fs.writeFile(
            join(__dirname, '../../sources/chapters_'+feedName+'.json'),
            JSON.stringify(chapters, null, 2)
        )
        return true
    } catch (error) {
        addLog('Error saving chapters:'+ error,"error")
        return false
    }
}

// Helper function to load webhooks
export const loadWebhooks = async () => {
    try {
        const data = await fs.readFile(join(__dirname, '../../sources/webhook.json'), 'utf8')
        return JSON.parse(data)
    } catch (error) {
        addLog('Error loading webhooks:'+error,"error")
        return { webhooks: [] }
    }
}

// Helper function to load series
export const loadSeries = async () => {
    try {
        const data = await fs.readFile(join(__dirname, '../../sources/series.json'), 'utf8')
        return JSON.parse(data)
    } catch (error) {
        addLog('Error loading series:' +error,"error")
        return {}
    }
}

// Helper function to save file
export const saveFile = async (filename, content) => {
    try {
        await ensureDirectoryExists(join(__dirname, '../../sources'))
        await fs.writeFile(join(__dirname, '../../sources', filename), content)
        return true
    } catch (error) {
        addLog(`Error saving ${filename}:`+ error,"error")
        return false
    }
}

// Helper function to load templates
export const loadTemplates = async () => {
    try {
        const data = await fs.readFile(join(__dirname, '../../sources/templates.json'), 'utf8')
        return JSON.parse(data)
    } catch (error) {
        addLog('Error loading templates:'+ error,"error")
        return {
            notification: '',
            status: ''
        }
    }
}

// Kullanıcıları yükleme fonksiyonu
export const loadUsers = async () => {
    try {
        const data = await fs.readFile(join(__dirname, '../../sources/Users.json'), 'utf8')
        return JSON.parse(data)
    } catch (error) {
        addLog('Error loading users:'+ error,error)
        return []
    }
}
