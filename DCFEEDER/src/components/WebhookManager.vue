<script setup>
import { ref, onMounted } from "vue";
import { store } from "../store";
const showAddWebhook = ref(false); // Açılır kapanır panelin kontrolü
const webhookGroups = ref([]);
const newWebhook = ref({
  group: "",
  feedUrl: "",
  isEnable: true,
  notificationWebhook: {
    name: "Ana Discord Webhook",
    url: "",
    type: "discord",
  },
  statusWebhook: {
    name: "Durum Webhook",
    url: "",
    type: "status",
  },
});
const visibility = ref([]);

const isLoading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");

onMounted(async () => {
  await store.loadData();
  webhookGroups.value = store.webhooks || [];

  webhookGroups.value.map(() =>
    visibility.value.push({ visible: false, name: "Göster" })
  );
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
const visChange = (event) => {
  visibility.value[event].visible = !visibility.value[event].visible;
  visibility.value[event].name =
    visibility.value[event].visible == false ? "Göster" : "Gizle";
};

const validateWebhook = () => {
  if (!newWebhook.value.group.trim()) {
    showMessage("Grup adı gerekli", true);
    return false;
  }
  if (!newWebhook.value.feedUrl.trim()) {
    showMessage("Feed URL gerekli", true);
    return false;
  }
  if (!newWebhook.value.notificationWebhook.url.trim()) {
    showMessage("Discord webhook URL gerekli", true);
    return false;
  }
  if (!newWebhook.value.statusWebhook.url.trim()) {
    showMessage("Durum webhook URL gerekli", true);
    return false;
  }
  return true;
};

const addWebhook = async () => {
  if (!validateWebhook()) return;

  try {
    isLoading.value = true;
    await store.addWebhook(newWebhook.value);
    webhookGroups.value = store.webhooks;

    // Reset form
    newWebhook.value = {
      group: "",
      feedUrl: "",
      isEnable: true,
      notificationWebhook: {
        name: "Ana Discord Webhook",
        url: "",
        type: "discord",
      },
      statusWebhook: {
        name: "Durum Webhook",
        url: "",
        type: "status",
      },
    };

    showMessage("Webhook başarıyla eklendi");
  } catch (error) {
    showMessage("Webhook eklenirken bir hata oluştu", true);
    console.error("Webhook ekleme hatası:", error);
  } finally {
    isLoading.value = false;
  }
};

const saveWebhook = async (groupIndex, webhookIndex) => {
  try {
    isLoading.value = true;
    const group = webhookGroups.value[groupIndex];
    if (!group) return;

    const groupName = Object.keys(group)[0];
    if (!groupName) return;

    const webhook = group[groupName]?.[webhookIndex];
    if (!webhook) return;

    // Ensure webhook has required structure
    if (!webhook.NotifiWebhook)
      webhook.NotifiWebhook = {
        name: "Discord Webhook",
        url: "",
        type: "discord",
      };
    if (!webhook.StatusWebhook)
      webhook.StatusWebhook = {
        name: "Durum Webhook",
        url: "",
        type: "status",
      };

    await store.updateWebhook(groupIndex, webhookIndex, webhook);
    showMessage("Webhook başarıyla güncellendi");
  } catch (error) {
    showMessage("Webhook güncellenirken bir hata oluştu", true);
    console.error("Webhook kaydetme hatası:", error);
  } finally {
    isLoading.value = false;
  }
};

const removeWebhook = async (groupIndex) => {
  try {
    isLoading.value = true;
    await store.removeWebhook(groupIndex);
    webhookGroups.value = store.webhooks;
    showMessage("Webhook başarıyla silindi");
  } catch (error) {
    showMessage("Webhook silinirken bir hata oluştu", true);
    console.error("Webhook silme hatası:", error);
  } finally {
    isLoading.value = false;
  }
};

const getWebhookName = (webhook, type) => {
  if (!webhook)
    return type === "notification" ? "Discord Webhook" : "Durum Webhook";

  if (type === "notification") {
    return webhook.NotifiWebhook?.name || "Discord Webhook";
  }
  return webhook.StatusWebhook?.name || "Durum Webhook";
};

const getWebhookUrl = (webhook, type) => {
  if (!webhook) return "";

  if (type === "notification") {
    return webhook.NotifiWebhook?.url || "";
  }
  return webhook.StatusWebhook?.url || "";
};
const getMessageID = (webhook, type) => {
  if (!webhook) return "";

  return webhook.StatusWebhook?.messageId || "";
};
const setMessageID = (webhook, value) => {
  if (!webhook) return;

  if (!webhook.StatusWebhook) {
    webhook.StatusWebhook = {
      name: "Durum Webhook",
      url: value,
      type: "status",
    };
  } else {
    webhook.StatusWebhook.messageId = value;
  }
};
const setWebhookUrl = (webhook, type, value) => {
  if (!webhook) return;

  if (type === "notification") {
    if (!webhook.NotifiWebhook) {
      webhook.NotifiWebhook = {
        name: "Discord Webhook",
        url: value,
        type: "discord",
      };
    } else {
      webhook.NotifiWebhook.url = value;
    }
  } else {
    if (!webhook.StatusWebhook) {
      webhook.StatusWebhook = {
        name: "Durum Webhook",
        url: value,
        type: "status",
      };
    } else {
      webhook.StatusWebhook.url = value;
    }
  }
};
</script>

<template>
  <div class="webhook-manager">
    <div class="header">
      <h2>Webhook Ayarları</h2>
    </div>

    <div v-if="errorMessage" class="alert error">
      {{ errorMessage }}
    </div>

    <div v-if="successMessage" class="alert success">
      {{ successMessage }}
    </div>

    <div class="add-webhook-card">
      <button @click="showAddWebhook = !showAddWebhook">
        Yeni Webhook Ekle
      </button>
      <div class="form-group" v-show="showAddWebhook">
        <input
          v-model="newWebhook.group"
          type="text"
          placeholder="Grup Adı"
          :disabled="isLoading"
        />
        <input
          v-model="newWebhook.feedUrl"
          type="text"
          placeholder="Feed URL"
          :disabled="isLoading"
        />
        <div class="webhook-section">
          <h4>Seri Duyuru Webhook</h4>
          <input
            v-model="newWebhook.notificationWebhook.url"
            type="text"
            placeholder="Discord Webhook URL"
            :disabled="isLoading"
          />
        </div>
        <div class="webhook-section">
          <h4>Bot Durum Webhook</h4>
          <input
            v-model="newWebhook.statusWebhook.url"
            type="text"
            placeholder="Durum Webhook URL"
            :disabled="isLoading"
          />
          <input
            v-model="newWebhook.statusWebhook.messageId"
            type="text"
            class="messageID"
            placeholder="Durum Mesaj ID"
            :disabled="isLoading"
          />
        </div>
        <button
          @click="addWebhook"
          :disabled="isLoading"
          :class="{ loading: isLoading }"
        >
          {{ isLoading ? "Ekleniyor..." : "Ekle" }}
        </button>
      </div>
    </div>

    <div class="webhook-groups">
      <div
        v-for="(group, groupIndex) in webhookGroups"
        :key="groupIndex"
        class="webhook-group"
      >
        <div class="group-header">
          <div class="header-div">
            <h3>{{ Object.keys(group)?.[0] || "Webhook Grubu" }}</h3>
            <p
              class="activity-tag"
              :class="{ active: group[Object.keys(group)[0]][0].isEnable }"
            >
              {{
                group[Object.keys(group)[0]][0].isEnable == true
                  ? "Active"
                  : "Deactive"
              }}
            </p>
          </div>
          <button @click="visChange(groupIndex)">
            {{ visibility[groupIndex].name }}
          </button>
        </div>

        <div class="webhooks-grid" v-show="visibility[groupIndex].visible">
          <template v-if="group && Object.keys(group)[0]">
            <div
              v-for="(webhook, webhookIndex) in group[Object.keys(group)[0]]"
              :key="webhookIndex"
            >
              <div class="webhook-card">
                <div class="webhook-header">
                  <h4>Webhook Active:</h4>
                </div>
                <div class="webhook-content">
                  <label class="switch">
                    <input type="checkbox" v-model="webhook.isEnable" />
                    <span class="slider"></span>
                  </label>
                  <button
                    class="save-btn"
                    @click="saveWebhook(groupIndex, webhookIndex)"
                    :disabled="isLoading"
                  >
                    <span class="icon">💾</span>
                  </button>
                </div>
              </div>
              <div class="webhook-card">
                <div class="webhook-header">
                  <h4>Feed URL</h4>
                </div>

                <div class="webhook-content">
                  <input
                    type="text"
                    v-model="webhook.Feedurl"
                    :disabled="isLoading"
                  />
                  <button
                    class="save-btn"
                    @click="saveWebhook(groupIndex, webhookIndex)"
                    :disabled="isLoading"
                  >
                    <span class="icon">💾</span>
                  </button>
                </div>
              </div>

              <div class="webhook-card">
                <div class="webhook-header">
                  <h4>{{ getWebhookName(webhook, "notification") }}</h4>
                  <span class="webhook-type discord">Discord</span>
                </div>
                <div class="webhook-content">
                  <input
                    type="text"
                    :value="getWebhookUrl(webhook, 'notification')"
                    @input="
                      setWebhookUrl(
                        webhook,
                        'notification',
                        $event.target.value
                      )
                    "
                    :disabled="isLoading"
                  />
                  <button
                    class="save-btn"
                    @click="saveWebhook(groupIndex, webhookIndex)"
                    :disabled="isLoading"
                  >
                    <span class="icon">💾</span>
                  </button>
                </div>
              </div>

              <div class="webhook-card">
                <div class="webhook-header">
                  <h4>{{ getWebhookName(webhook, "status") }}</h4>
                  <h4>Mesaj ID</h4>
                  <span class="webhook-type status">Durum</span>
                </div>
                <div class="webhook-content">
                  <input
                    type="text"
                    :value="getWebhookUrl(webhook, 'status')"
                    @input="
                      setWebhookUrl(webhook, 'status', $event.target.value)
                    "
                    :disabled="isLoading"
                  />
                  <input
                    type="text"
                    :value="getMessageID(webhook, 'status')"
                    @input="setMessageID(webhook, $event.target.value)"
                    :disabled="isLoading"
                  />
                  <button
                    class="save-btn"
                    @click="saveWebhook(groupIndex, webhookIndex)"
                    :disabled="isLoading"
                  >
                    <span class="icon">💾</span>
                  </button>
                </div>
              </div>

              <div class="webhook-actions">
                <button
                  @click="removeWebhook(groupIndex)"
                  class="delete-btn"
                  :disabled="isLoading"
                >
                  <span class="icon">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      fill="currentColor"
                      class="bi bi-trash-fill"
                      viewBox="0 0 16 16"
                    >
                      <path
                        d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0"
                      /></svg
                  ></span>
                  Webhook'u Sil
                </button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.webhook-manager {
  padding: 20px;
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

.add-webhook-card {
  background: var(--bg-300);
  display: grid;
  gap: 10px;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.add-webhook-card h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: var(--text-100);
}

.form-group {
  display: grid;
  gap: 16px;
}

.webhook-section {
  background: var(--bg-200);
  padding: 16px;
  display: grid;
  gap: 10px;
  border-radius: 8px;
}

.webhook-section h4 {
  margin: 0 0 12px 0;
  color: var(--text-100);
}

.form-group input {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.form-group input.messageID {
  flex-grow: 0;
}

.form-group input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.webhook-groups {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.webhook-group {
  background: var(--bg-300);
  border-radius: 12px;
  padding: 20px;
}

.group-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--bg-200);
}
.header-div {
  display: flex;
  justify-content: center;
  align-items: center;
}
.activity-tag.active {
  background-color: var(--primary-100);
}
.activity-tag {
  background-color: var(--accent-100);
  border-radius: 50%;
  padding: 5px;
  margin: 5px;
  font-size: 10px;
}

.setting-control {
  margin-left: 20px;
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
  background-color: var(--accent-100);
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
.group-header h3 {
  margin: 0;
  color: var(--text-100);
  font-size: 1.2em;
  text-transform: uppercase;
}

.webhooks-grid {
  display: grid;
  gap: 24px;
}

.webhook-card {
  background: var(--bg-200);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
}

.webhook-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.webhook-header h4 {
  margin: 0;
  color: var(--text-100);
  font-size: 1em;
}

.webhook-type {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.8em;
  font-weight: 500;
}

.webhook-type.discord {
  background: var(--primary-100);
  color: var(--text-100);
}

.webhook-type.status {
  background: var(--accent-100);
  color: var(--text-100);
}

.webhook-content {
  display: flex;
  gap: 8px;
  justify-content: space-between;
}

.webhook-content input {
  flex: 1;
  padding: 8px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-300);
  color: var(--text-200);
}

.webhook-content input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.webhook-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}

.save-btn {
  padding: 8px;
  background: #4caf50;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.save-btn:hover:not(:disabled) {
  background: #45a049;
}

.save-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.delete-btn {
  padding: 8px 16px;
  background: var(--accent-100);
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-btn:hover:not(:disabled) {
  background: #ff5555;
}

.delete-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.icon {
  font-size: 1.2em;
}

button.loading {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
