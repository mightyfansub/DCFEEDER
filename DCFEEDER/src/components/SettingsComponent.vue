<script setup>
import { ref, onMounted } from "vue";
import { store } from "../store";
import axios from "axios";


const isLoading = ref(false);
const settings = ref({
  general: {
    autoStart: true,
    checkInterval: 5,
    maxRetries: 3,
    logLevel: "info",
  },
  backup: {
    enabled: true,
    interval: 24,
    maxBackups: 7,
  },
});
const rssURL = ref("");
const errorMessage = ref("");
const successMessage = ref("");
const rss = ref({});
const saveSettings = async () => {
  try {
    await store.saveSSettings(settings);
    showMessage("Ayarlar başarıyla kaydedildi");
  } catch (error) {
    showMessage("Ayarlar kaydedilirken bir hata oluştu", true);
  }
};
const tryRSS = async () => {
  try {
    isLoading.value = true;
    const { data } = await axios.post("/api/rss", {
      url: rssURL.value,
    });
    rss.value = data;
    isLoading.value = false;
  } catch (error) {
    console.log(error);
  }
};

onMounted(async () => {
  try {
    await store.loadData();
    settings.value = { ...store.settings };
  } catch (error) {
    showMessage("Ayarlar yüklenirken bir hata oluştu", true);
  }
});

const showMessage = (message, isError = false) => {
  if (isError) {
    errorMessage.value = message;
    setTimeout(() => (errorMessage.value = ""), 3000);
  } else {
    successMessage.value = message;
    setTimeout(() => (successMessage.value = ""), 3000);
  }
};
</script>

<template>
  <div class="settings-page">
    <!-- <div class="maintance" >Yapım Aşamasında</div>-->
    <div class="header">
      <h2>Sistem Ayarları</h2>
    </div>

    <div v-if="errorMessage" class="alert error">
      {{ errorMessage }}
    </div>

    <div v-if="successMessage" class="alert success">
      {{ successMessage }}
    </div>

    <div class="settings-grid">
      <!-- Genel Ayarlar -->
      <div class="settings-card">
        <div class="card-header">
          <h3>RSS</h3>
        </div>
        <div class="card-content">
          <div class="setting-item">
            <div class="setting-label">
              <label>RSS Link:</label>
              <small>RSS Linkini Girin</small>
            </div>
            <div class="setting-control">
              <input type="text" v-model="rssURL" />
              <Socket v-if="isLoading"></Socket>
              <button
                @click="tryRSS"
                :disabled="isLoading"
                :class="{ loading: isLoading }"
              >
                Dene
              </button>
            </div>
          </div>
          <div v-if="rss.Status == 'Success'">
            <p>RSS URL: {{ rss.url }}</p>
            <p>RSS Status: {{ rss.Status }}</p>
            <p>RSS Feed Count: {{ rss.item_count }}</p>
            <p>RSS First İtem: {{ rss.items[0]?.title }}</p>
          </div>
        </div>
      </div>
      <div class="settings-card">
        <div class="card-header">
          <h3>Genel Ayarlar</h3>
        </div>
        <div class="card-content">
          <div class="setting-item">
            <div class="setting-label">
              <label>Dil</label>
              <small>Arayüz Dili:</small>
            </div>
            <div class="setting-control">
              <select v-model="settings.general.language">
                <option value="Türkçe">Türkçe</option>
                <option value="English">English</option>
                <option value="Ruski">Ruski</option>
                <option value="Deutsch">Deutsch</option>
              </select>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <label>Otomatik Başlatma</label>
              <small>Sistem başlangıcında servisi otomatik başlat</small>
            </div>
            <div class="setting-control">
              <label class="switch">
                <input type="checkbox" v-model="settings.general.autoStart" />
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <label>Kontrol Aralığı (saniye)</label>
              <small>Feed kontrol sıklığı</small>
            </div>
            <div class="setting-control">
              <input
                type="number"
                v-model="settings.general.checkInterval"
                min="1"
                max="60"
              />
            </div>
          </div>
          <div class="setting-item">
            <div class="setting-label">
              <label>Maksimum Feed Sayısı</label>
              <small>İşlenecek Maksimum Feed Sayısı</small>
            </div>
            <div class="setting-control">
              <input
                type="number"
                v-model="settings.general.maxFeedCount"
                min="1"
                max="10"
              />
            </div>
          </div>
          <div class="setting-item">
            <div class="setting-label">
              <label>Maksimum Deneme</label>
              <small>Başarısız istekler için maksimum deneme sayısı</small>
            </div>
            <div class="setting-control">
              <input
                type="number"
                v-model="settings.general.maxRetries"
                min="1"
                max="10"
              />
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <label>Log Seviyesi</label>
              <small>Sistem log detay seviyesi</small>
            </div>
            <div class="setting-control">
              <select v-model="settings.general.logLevel">
                <option value="error">Error</option>
                <option value="warn">Warning</option>
                <option value="info">Info</option>
                <option value="debug">Debug</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <!-- Yedekleme Ayarları -->
      <div class="settings-card">
        <div class="card-header">
          <h3>Yedekleme Ayarları</h3>
        </div>
        <div class="card-content">
          <div class="setting-item">
            <div class="setting-label">
              <label>Otomatik Yedekleme</label>
              <small>Düzenli olarak sistem verilerini yedekle</small>
            </div>
            <div class="setting-control">
              <label class="switch">
                <input type="checkbox" v-model="settings.backup.enabled" />
                <span class="slider"></span>
              </label>
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <label>Yedekleme Aralığı (saat)</label>
              <small>Ne sıklıkla yedek alınacak</small>
            </div>
            <div class="setting-control">
              <input
                type="number"
                v-model="settings.backup.interval"
                min="1"
                max="168"
              />
            </div>
          </div>

          <div class="setting-item">
            <div class="setting-label">
              <label>Maksimum Yedek</label>
              <small>Saklanacak maksimum yedek sayısı</small>
            </div>
            <div class="setting-control">
              <input
                type="number"
                v-model="settings.backup.maxBackups"
                min="1"
                max="30"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="actions">
      <button @click="saveSettings" class="save-btn">Ayarları Kaydet</button>
    </div>
  </div>
</template>

<style scoped>
.settings-page {
  position: relative;
  padding: 20px;
}
.maintance {
  position: absolute;
  display: flex;
  z-index: 100;
  align-items: center;
  justify-content: center;
  background-color: var(--bg-200);
  color: var(--accent-100);
  top: 0;
  width: 100%;
  height: 100%;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.alert {
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  font-weight: 500;
}

.alert.error {
  background: var(--accent-100);
  color: white;
}

.alert.success {
  background: #4caf50;
  color: white;
}

.settings-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.settings-card {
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

.setting-item {
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--bg-200);
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-label {
  flex: 1;
}

.setting-label label {
  display: block;
  color: var(--text-100);
  font-weight: 500;
  margin-bottom: 4px;
}

.setting-label small {
  color: var(--text-200);
  font-size: 0.9em;
}

.setting-control {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
}
.setting-control input[type="text"] {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.setting-control input[type="number"],
.setting-control select {
  width: 80px;
  padding: 8px;
  border-radius: 4px;
  border: 1px solid var(--bg-200);
  background: var(--bg-200);
  color: var(--text-100);
}

.setting-control select {
  width: 120px;
}

/* Switch styling */
.switch {
  position: relative;
  display: inline-block;
  width: 50px;
  height: 24px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  cursor: pointer;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: var(--bg-200);
  transition: 0.4s;
  border-radius: 24px;
}

.slider:before {
  position: absolute;
  content: "";
  height: 16px;
  width: 16px;
  left: 4px;
  bottom: 4px;
  background-color: var(--text-200);
  transition: 0.4s;
  border-radius: 50%;
}

input:checked + .slider {
  background-color: var(--primary-100);
}

input:checked + .slider:before {
  transform: translateX(26px);
  background-color: white;
}

.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.save-btn {
  padding: 12px 24px;
  background: var(--primary-100);
  color: var(--text-100);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  font-weight: 500;
}

.save-btn:hover {
  background: var(--primary-200);
}
button.loading {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
