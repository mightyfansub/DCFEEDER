const logs = [] // Bellekte logları saklamak için bir dizi
const MAX_LOGS = 1000 // Bellekte en fazla kaç log tutulacağını belirle

export const addLog = (message, type) => {
  const timestamp = new Date().toISOString()
  logs.push({ timestamp, type, message })

  if (logs.length > MAX_LOGS) {
    logs.shift() // Eski logları temizle
  }

  console.log(`[${timestamp}] [${type}] ${message}`)
}

export const getLogs = () => logs

