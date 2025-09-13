import express from 'express'
import jwt from 'jsonwebtoken'
import {loadUsers} from '../utils/fileUtils'

const SECRET_KEY = 'arazNovel'

const router = express.Router()

// Login endpoint
router.post('/login', async (req, res) => {
    const { username, password } = req.body
  
    if (!username || !password) {
      return res.status(400).json({ error: 'Kullanıcı adı ve şifre gereklidir' })
    }

  
    const users = await loadUsers()
    const user = users.find(u => u.username === username && u.password === password)
  
    if (!user) {
      return res.status(401).json({ error: 'Geçersiz kullanıcı adı veya şifre' })
    }
  
    // Kullanıcı doğrulandı, JWT oluştur
    const token = jwt.sign({ username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '1h' })
  
    res.json({ token })
  })
export default router
