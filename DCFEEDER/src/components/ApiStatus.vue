<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const apiStatus = ref({
  status: "Kontrol ediliyor...",
  uptime: 0,
  lastCheck: null,
  processedChapters: 0,
  lastProcessedChapter: null,
  memoryUsage: {
    heapUsed: 0,
    heapTotal: 0,
  },
});

const logs = ref([]);

const formatBytes = (bytes) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
};

const formatUptime = (seconds) => {
  const days = Math.floor(seconds / (3600 * 24));
  const hours = Math.floor((seconds % (3600 * 24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${days}g ${hours}s ${minutes}d ${secs}s`;
};

const checkApiStatus = async () => {
  try {
    const response = await axios.get("/api/status");
    apiStatus.value = {
      ...response.data,
      lastCheck: new Date(),
    };
  } catch (error) {
    apiStatus.value.status = "Bağlantı Hatası";
  }
};

const fetchLogs = async () => {
  try {
    const response = await axios.get("/api/logs");
    logs.value = response.data
      .map((log) => ({
        ...log,
        level: log.type || "info",
        timestamp: new Date(log.timestamp), // Tarih nesnesi olarak sakla
      }))
      .sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error("Logları alırken hata oluştu:", error);
  }
};

onMounted(() => {
  checkApiStatus();
  fetchLogs();
  setInterval(checkApiStatus, 1000);
  setInterval(fetchLogs, 1000);
});
</script>

<template>
  <div class="api-status">
    <div class="header">
      <h2>API Durumu</h2>
      <button @click="checkApiStatus" class="refresh-btn">
        <span class="icon">🔄</span>
        Yenile
      </button>
    </div>

    <div class="status-grid">
      <!-- Genel Durum -->
      <div class="status-card">
        <div class="card-header">
          <h3>Genel Durum</h3>
        </div>
        <div class="card-content">
          <div class="status-item">
            <span class="label">Durum:</span>
            <span
              class="value status-badge"
              :class="{
                'status-online': apiStatus.status === 'Çalışıyor',
                'status-error': apiStatus.status === 'Bağlantı Hatası',
              }"
            >
              {{ apiStatus.status }}
            </span>
          </div>
          <div class="status-item">
            <span class="label">Çalışma Süresi:</span>
            <span class="value">{{ formatUptime(apiStatus.uptime) }}</span>
          </div>
          <div class="status-item">
            <span class="label">Son Kontrol:</span>
            <span class="value">{{
              apiStatus.lastCheck
                ? new Date(apiStatus.lastCheck).toLocaleString()
                : "-"
            }}</span>
          </div>
        </div>
      </div>

      <!-- Bölüm İstatistikleri -->
      <div class="status-card">
        <div class="card-header">
          <h3>Bölüm İstatistikleri</h3>
        </div>
        <div class="card-content">
          <div class="status-item">
            <span class="label">İşlenen Bölüm Sayısı:</span>
            <span class="value">{{ apiStatus.processedChapters }}</span>
          </div>
          <div class="status-item">
            <span class="label">Son İşlenen Bölüm:</span>
            <span class="value">{{
              apiStatus.lastProcessedChapter?.title || "-"
            }}</span>
          </div>
          <div class="status-item">
            <span class="label">Son İşleme Zamanı:</span>
            <span class="value">{{
              apiStatus.lastProcessedChapter
                ? new Date(apiStatus.lastProcessedChapter.date).toLocaleString()
                : "-"
            }}</span>
          </div>
        </div>
      </div>

      <!-- Sistem Kaynakları -->
      <div class="status-card">
        <div class="card-header">
          <h3>Sistem Kaynakları</h3>
        </div>
        <div class="card-content">
          <div class="status-item">
            <span class="label">Kullanılan Bellek:</span>
            <span class="value">{{
              formatBytes(apiStatus.memoryUsage.heapUsed)
            }}</span>
          </div>
          <div class="status-item">
            <span class="label">Toplam Bellek:</span>
            <span class="value">{{
              formatBytes(apiStatus.memoryUsage.heapTotal)
            }}</span>
          </div>
          <div class="status-item">
            <span class="label">Bellek Kullanımı:</span>
            <div class="progress-bar">
              <div
                class="progress"
                :style="{
                  width: `${
                    (apiStatus.memoryUsage.heapUsed /
                      apiStatus.memoryUsage.heapTotal) *
                    100
                  }%`,
                }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Sistem Logları -->
    <div class="status-card logs-card">
      <div class="card-header">
        <h3>Sistem Logları</h3>
      </div>
      <div class="terminal">
        <div class="terminal-header">
          <div class="terminal-title">system.log</div>
          <div class="terminal-buttons">
            <span class="terminal-button close"></span>
            <span class="terminal-button minimize"></span>
            <span class="terminal-button maximize"></span>
          </div>
        </div>
        <div class="terminal-content custom-scrollbar">
          <div class="terminal-inner">
            <div
              v-for="(log, index) in logs"
              :key="index"
              class="log-entry"
              :class="log.level"
            >
              <span class="log-timestamp"
                >[{{ log.timestamp.toLocaleString() }}]</span
              >
              <span class="log-level">[{{ log.type }}]</span>
              <span class="log-message">{{ log.message }}</span>
            </div>
            <div v-if="logs.length === 0" class="empty-logs">
              Henüz log kaydı bulunmuyor...
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.api-status {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.refresh-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--primary-100);
  border: none;
  border-radius: 6px;
  color: var(--text-100);
  cursor: pointer;
  transition: background 0.2s;
}

.refresh-btn:hover {
  background: var(--primary-200);
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.status-card {
  background: var(--bg-300);
  border-radius: 12px;
  overflow: hidden;
}

.card-header {
  background: var(--bg-200);
  padding: 16px;
  border-bottom: 1px solid var(--bg-300);
}

.card-header h3 {
  margin: 0;
  color: var(--text-100);
  font-size: 1.1em;
}

.card-content {
  padding: 16px;
}

.status-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 12px;
}

.status-item:last-child {
  margin-bottom: 0;
}

.label {
  color: var(--text-200);
  font-size: 0.9em;
}

.value {
  color: var(--text-100);
  font-size: 1em;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.9em;
  font-weight: 500;
}

.status-online {
  background: #4caf50;
  color: white;
}

.status-error {
  background: var(--accent-100);
  color: white;
}

.progress-bar {
  width: 100%;
  height: 8px;
  background: var(--bg-200);
  border-radius: 4px;
  overflow: hidden;
}

.progress {
  height: 100%;
  background: var(--primary-100);
  transition: width 0.3s ease;
}

/* Terminal styling */
.logs-card {
  margin-top: 20px;
}

.terminal {
  background: #1e1e1e;
  border-radius: 6px;
  overflow: hidden;
  font-family: "Consolas", "Monaco", "Courier New", monospace;
}

.terminal-header {
  background: #323232;
  padding: 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #444;
}

.terminal-buttons {
  display: flex;
  gap: 8px;
}

.terminal-button {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.close {
  background: #ff5f56;
}

.minimize {
  background: #ffbd2e;
}

.maximize {
  background: #27c93f;
}

.terminal-title {
  color: #999;
  font-size: 0.9em;
}

.terminal-content {
  height: 296px;
  overflow: hidden;
}

.terminal-inner {
  padding: 16px;
  height: 100%;
  overflow-y: auto;
}

.log-entry {
  font-size: 0.9em;
  margin-bottom: 8px;
  line-height: 1.4;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.log-timestamp {
  color: #888;
  white-space: nowrap;
}

.log-level {
  padding: 2px 6px;
  border-radius: 3px;
  font-size: 0.8em;
  font-weight: bold;
  white-space: nowrap;
}

.log-message {
  color: #ddd;
  word-break: break-word;
}

.log-entry.info .log-level {
  background: #0366d6;
  color: white;
}

.log-entry.warn .log-level {
  background: #dbab09;
  color: black;
}

.log-entry.error .log-level {
  background: #d73a49;
  color: white;
}

.log-entry.success .log-level {
  background: #4caf50;
  color: white;
}

.log-entry.debug .log-level {
  background: #6f42c1;
  color: white;
}

.empty-logs {
  color: #666;
  text-align: center;
  padding: 20px;
  font-style: italic;
}

/* Custom Scrollbar */
.custom-scrollbar .terminal-inner {
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
}

.custom-scrollbar .terminal-inner::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar .terminal-inner::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar .terminal-inner::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.2);
  border-radius: 3px;
  transition: background 0.2s;
}

.custom-scrollbar .terminal-inner::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.3);
}

.custom-scrollbar .terminal-inner::-webkit-scrollbar-corner {
  background: transparent;
}
</style>
