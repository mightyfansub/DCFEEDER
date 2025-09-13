<script setup>
import { ref, onMounted, computed } from "vue";
import { store } from "../store";
const chapters = ref([]);
const webhooks = ref([]);
const templates = ref([]);
const groupName = ref("");
const selectedChapterId = ref(0);
const notificationTemplate = ref({
  title: "{title} Yayında",
  description: "Aroth Scans iyi okumalar diler!",
  color: "#FF6B6B",
  authorName: "ArothScans",
  authorUrl: "https://arothscans.com/",
  authorIcon:
    "https://cdn.discordapp.com/icons/1097563109708808212/a_6e0a758770c199b140b38f761160972a.webp?size=128",
  footerText: "Arothscans.com",
  footerIcon:
    "https://cdn.discordapp.com/icons/1097563109708808212/a_6e0a758770c199b140b38f761160972a.webp?size=128",
  generalMention: {},
});

const statusTemplate = ref({
  title: "Bot Çalışıyor",
  description: "BOT {time} Saniyedir Çalışıyor",
  color: "#FF6B6B",
  authorName: "ArothScans",
  authorUrl: "https://arothscans.com/",
  authorIcon:
    "https://cdn.discordapp.com/icons/1097563109708808212/a_6e0a758770c199b140b38f761160972a.webp?size=128",
  footerText: "Arothscans.com",
  footerIcon:
    "https://cdn.discordapp.com/icons/1097563109708808212/a_6e0a758770c199b140b38f761160972a.webp?size=128",
  messageId: "1329927589464248391",
});

const activeTab = ref("notification");

const notificationPreviewTitle = computed(() => {
  return notificationTemplate.value.title.replace(
    "{title}",
    previewChapter.value.title
  );
});

const previewChapter = computed(() => {
  return (
    chapters.value[selectedChapterId.value] || {
      title: "No Game No Life - C7Bölüm 02-2 ",
      serieName: "no-game-no-life",
      url: "https://araznovel.com/manga/no-game-no-life/cilt-7/c7bolum-02-2/",
      date: "2025-03-11T19:11:41.000Z",
      image:
        "https://i0.wp.com/araznovel.com/wp-content/uploads/2023/08/NGNL_Volume_7_Cover.webp?resize=1000%2C630&ssl=1",
    }
  );
});

const statusPreviewDescription = computed(() => {
  return statusTemplate.value.description.replace("{time}", "120");
});

onMounted(async () => {
  await store.loadData();

  if (store.chapters) {
    chapters.value = store.chapters;
  }
  if (store.webhooks) {
    webhooks.value = store.webhooks;
    let webhookInitName = Object.keys(webhooks.value[0])[0];
    groupName.value = webhookInitName;
  }

  if (store.templates) {
    templates.value = store.templates;

    notificationTemplate.value =
      templates.value[groupName.value][0]?.notification;
    statusTemplate.value = templates.value[groupName.value][0]?.status;
  }
  await store.loadChapterData(groupName.value);
});

const onChange = async () => {
  notificationTemplate.value =
    templates.value[groupName.value][0]?.notification;
  statusTemplate.value = templates.value[groupName.value][0]?.status;
  await store.loadChapterData(groupName.value);
  chapters.value = { ...store.chapters };
};

const saveTemplate = async () => {
  const template = templates.value[groupName.value];
  if (!template) return;

  await store.updateTemplate(groupName.value, template);
  // showMessage("Template başarıyla güncellendi");

  //store.saveNotificationTemplate(notificationTemplate.value);
};

function getSerieRole(str) {
  const seriesRoleId =
    store.series.filter((item) => item.name == str.serieName)[0]?.name ||
    "SeriRolüYok";
  return seriesRoleId;
}

function replaceTagsFromJson(str, json) {
  return str.replace(/\{(.*?)\}/g, (match, tag) => {
    const keys = tag.split("."); // Eğer JSON içindeki değerler iç içeyse
    let value = json;
    for (const key of keys) {
      if (value && key in value) {
        value = value[key];
      } else {
        return match; // JSON'da bulunamazsa orijinal tag bırakılır
      }
    }
    return value;
  });
}
function replaceTags(str, value) {
  return str.replace(/\{(.*?)\}/g, (match, tag) => value || match);
}
</script>

<template>
  <div class="notification-settings">
    <div class="header">
      <h2>Bildirim Ayarları</h2>
      <select
        @change="onChange"
        v-model="groupName"
        class="chapter-select"
        v-if="webhooks"
      >
        <option
          v-for="(webhook, index) in webhooks"
          :key="index"
          :value="Object.keys(webhook)[0]"
        >
          {{ Object.keys(webhook)[0] }}
        </option>
      </select>
    </div>

    <div class="layout">
      <div class="settings-panel">
        <div class="tabs">
          <button
            :class="{ active: activeTab === 'notification' }"
            @click="activeTab = 'notification'"
          >
            Discord Bildirimleri
          </button>
          <button
            :class="{ active: activeTab === 'status' }"
            @click="activeTab = 'status'"
          >
            Durum Mesajı
          </button>
        </div>

        <div v-if="activeTab === 'notification'" class="template-form">
          <h3>Discord Bildirim Şablonu</h3>

          <div class="form-group">
            <label>Başlık Formatı</label>
            <input
              v-model="notificationTemplate.title"
              placeholder="Örn: {title} Yayında"
              type="text"
            />
            <small
              >Kullanılabilir değişkenler: {title} {description} {serieName}
              {url} {date} {image}</small
            >
          </div>

          <div class="form-group">
            <label>Açıklama</label>
            <textarea
              v-model="notificationTemplate.description"
              placeholder="Bildirim açıklaması"
              rows="3"
            ></textarea>
          </div>

          <div class="form-group">
            <label>Renk</label>
            <input v-model="notificationTemplate.color" type="color" />
          </div>

          <div class="form-group">
            <label>Genel Mention Name</label>
            <input
              v-model="notificationTemplate.generalMention.name"
              placeholder="Discord rol ID"
              type="text"
            />
          </div>
          <div class="form-group">
            <label>Genel Mention ID</label>
            <input
              v-model="notificationTemplate.generalMention.key"
              placeholder="Discord rol ID"
              type="text"
            />
          </div>

          <div class="form-section">
            <h4>Yazar Bilgileri</h4>
            <div class="form-group">
              <label>İsim</label>
              <input v-model="notificationTemplate.authorName" type="text" />
            </div>
            <div class="form-group">
              <label>URL</label>
              <input v-model="notificationTemplate.authorUrl" type="text" />
            </div>
            <div class="form-group">
              <label>İkon URL</label>
              <div class="input-with-preview">
                <input v-model="notificationTemplate.authorIcon" type="text" />
                <div
                  class="image-preview"
                  v-if="notificationTemplate.authorIcon"
                >
                  <img
                    :src="notificationTemplate.authorIcon"
                    alt="Author Icon"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h4>Alt Bilgi</h4>
            <div class="form-group">
              <label>Metin</label>
              <input v-model="notificationTemplate.footerText" type="text" />
            </div>
            <div class="form-group">
              <label>İkon URL</label>
              <div class="input-with-preview">
                <input v-model="notificationTemplate.footerIcon" type="text" />
                <div
                  class="image-preview"
                  v-if="notificationTemplate.footerIcon"
                >
                  <img
                    :src="notificationTemplate.footerIcon"
                    alt="Footer Icon"
                  />
                </div>
              </div>
            </div>
          </div>

          <button @click="saveTemplate" class="save-btn">Şablonu Kaydet</button>
        </div>

        <div v-if="activeTab === 'status'" class="template-form">
          <h3>Durum Mesajı Şablonu</h3>

          <div class="form-group">
            <label>Başlık</label>
            <input v-model="statusTemplate.title" type="text" />
          </div>

          <div class="form-group">
            <label>Açıklama Formatı</label>
            <input
              v-model="statusTemplate.description"
              placeholder="Örn: BOT {time} Saniyedir Çalışıyor"
              type="text"
            />
            <small>Kullanılabilir değişkenler: {time}</small>
          </div>

          <div class="form-group">
            <label>Renk</label>
            <input v-model="statusTemplate.color" type="color" />
          </div>

          <div class="form-section">
            <h4>Yazar Bilgileri</h4>
            <div class="form-group">
              <label>İsim</label>
              <input v-model="statusTemplate.authorName" type="text" />
            </div>
            <div class="form-group">
              <label>URL</label>
              <input v-model="statusTemplate.authorUrl" type="text" />
            </div>
            <div class="form-group">
              <label>İkon URL</label>
              <div class="input-with-preview">
                <input v-model="statusTemplate.authorIcon" type="text" />
                <div class="image-preview" v-if="statusTemplate.authorIcon">
                  <img :src="statusTemplate.authorIcon" alt="Author Icon" />
                </div>
              </div>
            </div>
          </div>

          <div class="form-section">
            <h4>Alt Bilgi</h4>
            <div class="form-group">
              <label>Metin</label>
              <input v-model="statusTemplate.footerText" type="text" />
            </div>
            <div class="form-group">
              <label>İkon URL</label>
              <div class="input-with-preview">
                <input v-model="statusTemplate.footerIcon" type="text" />
                <div class="image-preview" v-if="statusTemplate.footerIcon">
                  <img :src="statusTemplate.footerIcon" alt="Footer Icon" />
                </div>
              </div>
            </div>
          </div>

          <button @click="saveTemplate" class="save-btn">Şablonu Kaydet</button>
        </div>
      </div>

      <div class="preview-panel">
        <div class="preview-header">
          <h3>Önizleme</h3>
          <div v-if="activeTab === 'notification'" class="chapter-selector">
            <select v-model="selectedChapterId" class="chapter-select">
              <option
                v-for="(chapter, index) in chapters"
                :key="index"
                :value="index"
              >
                {{ chapter.title }}
              </option>
            </select>
          </div>
        </div>
        <div
          v-if="activeTab === 'notification'"
          class="discord-preview notification-preview"
        >
          <div class="discord-message">
            <div class="message-content">
              <span class="mention"
                >@{{ notificationTemplate.generalMention.name }}</span
              >
              <span class="mention">@{{ getSerieRole(previewChapter) }}</span>
            </div>
            <div
              class="embed"
              :style="{ borderColor: notificationTemplate.color }"
            >
              <div class="embed-author">
                <img
                  :src="notificationTemplate.authorIcon"
                  class="author-icon"
                  v-if="notificationTemplate.authorIcon"
                />
                <a :href="notificationTemplate.authorUrl" class="author-name">{{
                  notificationTemplate.authorName
                }}</a>
              </div>
              <div class="embed-title">
                {{
                  replaceTagsFromJson(notificationPreviewTitle, previewChapter)
                }}
              </div>
              <div class="embed-description">
                {{
                  replaceTagsFromJson(
                    notificationTemplate.description,
                    previewChapter
                  )
                }}
              </div>
              <div class="embed-image" v-if="previewChapter.image">
                <img :src="previewChapter.image" alt="Chapter Cover" />
              </div>
              <div class="embed-footer">
                <img
                  :src="notificationTemplate.footerIcon"
                  class="footer-icon"
                  v-if="notificationTemplate.footerIcon"
                />
                <span class="footer-text">{{
                  notificationTemplate.footerText
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          v-if="activeTab === 'status'"
          class="discord-preview status-preview"
        >
          <div class="discord-message">
            <div class="embed" :style="{ borderColor: statusTemplate.color }">
              <div class="embed-author">
                <img
                  :src="statusTemplate.authorIcon"
                  class="author-icon"
                  v-if="statusTemplate.authorIcon"
                />
                <a :href="statusTemplate.authorUrl" class="author-name">{{
                  statusTemplate.authorName
                }}</a>
              </div>
              <div class="embed-title">
                {{ statusTemplate.title }}
              </div>
              <div class="embed-description">
                {{ statusPreviewDescription }}
              </div>
              <div class="embed-footer">
                <img
                  :src="statusTemplate.footerIcon"
                  class="footer-icon"
                  v-if="statusTemplate.footerIcon"
                />
                <span class="footer-text">{{ statusTemplate.footerText }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.notification-settings {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  height: calc(100vh - 140px);
}

.settings-panel {
  overflow-y: auto;
}

.preview-panel {
  background: var(--bg-300);
  border-radius: 12px;
  padding: 20px;
  overflow-y: auto;
}

.preview-header {
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--bg-200);
}

.preview-header h3 {
  margin: 0;
  color: var(--text-100);
}

.chapter-selector {
  min-width: 200px;
}

.chapter-select {
  width: 100%;
  padding: 8px;
  border-radius: 6px;
  background: var(--bg-200);
  border: 1px solid var(--bg-300);
  color: var(--text-100);
  cursor: pointer;
}

.chapter-select option {
  background: var(--bg-200);
  color: var(--text-100);
  padding: 8px;
}

.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.tabs button {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: var(--bg-300);
  color: var(--text-200);
  cursor: pointer;
  transition: all 0.3s ease;
}

.tabs button.active {
  background: var(--primary-100);
  color: var(--text-100);
}

.template-form {
  background: var(--bg-300);
  border-radius: 12px;
  padding: 20px;
}

.template-form h3 {
  margin-top: 0;
  margin-bottom: 20px;
  color: var(--text-100);
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: var(--text-100);
  font-size: 0.9em;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.form-group input[type="color"] {
  height: 40px;
  padding: 2px;
}

.form-group small {
  display: block;
  margin-top: 4px;
  color: var(--text-200);
  font-size: 0.8em;
}

.form-section {
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid var(--bg-200);
}

.form-section h4 {
  margin-top: 0;
  margin-bottom: 16px;
  color: var(--text-100);
}

.save-btn {
  margin-top: 20px;
  width: 100%;
  padding: 12px;
  background: var(--primary-100);
  color: var(--text-100);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.save-btn:hover {
  background: var(--primary-200);
}

.input-with-preview {
  display: flex;
  gap: 12px;
  align-items: center;
}

.input-with-preview input {
  flex: 1;
}

.image-preview {
  width: 40px;
  height: 40px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  background: var(--bg-200);
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Discord Preview Styles */
.discord-preview {
  background: #36393f;
  border-radius: 8px;
  padding: 16px;
}

.discord-message {
  font-family: "Whitney", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

.message-content {
  margin-bottom: 8px;
}

.mention {
  background: rgba(88, 101, 242, 0.3);
  color: #dee0fc;
  padding: 0 2px;
  border-radius: 3px;
  font-weight: 500;
  margin-right: 4px;
}

.embed {
  background: #2f3136;
  border-radius: 4px;
  border-left: 4px solid;
  padding: 8px 16px;
  margin-top: 8px;
}

.embed-author {
  display: flex;
  align-items: center;
  margin-bottom: 8px;
}

.author-icon {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  margin-right: 8px;
}

.author-name {
  color: #ffffff;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
}

.embed-title {
  color: #ffffff;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.embed-description {
  color: #dcddde;
  font-size: 14px;
  margin-bottom: 8px;
}

.embed-image {
  margin: 8px 0;
  max-width: 400px;
}

.embed-image img {
  width: 100%;
  border-radius: 4px;
}

.embed-footer {
  display: flex;
  align-items: center;
  margin-top: 8px;
  color: #72767d;
  font-size: 12px;
}

.footer-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  margin-right: 8px;
}
</style>
