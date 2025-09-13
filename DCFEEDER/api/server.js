import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import apiRoutes from './routes/index.js'
import { checkForNewChapters } from './utils/feedChecker.js'
import { addLog } from './utils/logger.js'


const app = express()

const port = 3000

let timesyc = 0
setInterval(() => timesyc++, 1000)

app.use(cors())
app.use(bodyParser.json())


app.use("/api", apiRoutes)

// Start periodic feed checking (every 2 seconds)
setInterval(() => checkForNewChapters(timesyc), 40000);




app.listen(port, () => {
  addLog(`Server running at http://localhost:${port}`,"info")
  // Initial check for chapters when server starts
  checkForNewChapters()
})

