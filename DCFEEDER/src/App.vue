<script setup>
import { ref, onMounted } from "vue";
import ApiStatus from "./components/ApiStatus.vue";
import LatestChapters from "./components/LatestChapters.vue";
import SeriesList from "./components/SeriesList.vue";
import WebhookManager from "./components/WebhookManager.vue";
import NotificationSettings from "./components/NotificationSettings.vue";
import LoginComponent from "./components/LoginComponent.vue";
import SettingsComponent from "./components/SettingsComponent.vue";
import { store } from "./store";
const isSidebarCollapsed = ref(false);
const token = ref("");
const isLogin = ref(false);
const activeComponent = ref("latest-chapters");

const toggleSidebar = () => {
  isSidebarCollapsed.value = !isSidebarCollapsed.value;
};
const logoutFunc = () => {
  store.logout();
  location.reload();
};
onMounted(async () => {
  token.value = store.token;
});

const menuItems = [
  { id: "latest-chapters", icon: "📚", text: "Son Bölümler" },
  { id: "webhooks", icon: "🔗", text: "Webhook" },
  { id: "series", icon: "📖", text: "Seriler" },
  { id: "notifications", icon: "🔔", text: "Bildirimler" },
  { id: "api-status", icon: "📊", text: "API Durumu" },
  { id: "settings", icon: "⚙️", text: "Ayarlar" },
];
</script>

<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed: isSidebarCollapsed }">
      <div class="sidebar-header">
        <h1 class="logo">DiscordFeeder</h1>
        <button class="toggle-btn" @click="toggleSidebar">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="35"
            height="35"
            fill="currentColor"
            class="bi bi-arrow-right-square-fill"
            viewBox="0 0 16 16"
            v-show="isSidebarCollapsed"
          >
            <path
              d="M0 14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2a2 2 0 0 0-2 2zm4.5-6.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5a.5.5 0 0 1 0-1"
            />
          </svg>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="35"
            height="35"
            fill="currentColor"
            class="bi bi-arrow-left-square-fill"
            viewBox="0 0 16 16"
            v-if="!isSidebarCollapsed"
          >
            <path
              d="M16 14a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2zm-4.5-6.5H5.707l2.147-2.146a.5.5 0 1 0-.708-.708l-3 3a.5.5 0 0 0 0 .708l3 3a.5.5 0 0 0 .708-.708L5.707 8.5H11.5a.5.5 0 0 0 0-1"
            />
          </svg>
        </button>
      </div>

      <nav class="nav-menu">
        <button
          v-for="item in menuItems"
          :key="item.id"
          :class="{ active: activeComponent === item.id }"
          @click="activeComponent = item.id"
        >
          <span class="icon">{{ item.icon }}</span>
          <span class="text">{{ item.text }}</span>
        </button>
        <button @click="logoutFunc">
          <span class="icon"
            ><svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              class="bi bi-door-open"
              viewBox="0 0 16 16"
            >
              <path
                d="M8.5 10c-.276 0-.5-.448-.5-1s.224-1 .5-1 .5.448.5 1-.224 1-.5 1"
              />
              <path
                d="M10.828.122A.5.5 0 0 1 11 .5V1h.5A1.5 1.5 0 0 1 13 2.5V15h1.5a.5.5 0 0 1 0 1h-13a.5.5 0 0 1 0-1H3V1.5a.5.5 0 0 1 .43-.495l7-1a.5.5 0 0 1 .398.117M11.5 2H11v13h1V2.5a.5.5 0 0 0-.5-.5M4 1.934V15h6V1.077z"
              /></svg
          ></span>
          <span class="text">Çıkış Yap </span>
        </button>
      </nav>
    </aside>

    <main
      class="main-content"
      :class="{ 'sidebar-collapsed': isSidebarCollapsed }"
    >
      <div class="login-content" v-show="!token">
        <component :is="LoginComponent" />
      </div>
      <div class="content" v-show="token">
        <component
          :is="
            activeComponent === 'latest-chapters'
              ? LatestChapters
              : activeComponent === 'series'
              ? SeriesList
              : activeComponent === 'webhooks'
              ? WebhookManager
              : activeComponent === 'notifications'
              ? NotificationSettings
              : activeComponent === 'api-status'
              ? ApiStatus
              : activeComponent === 'settings'
              ? SettingsComponent
              : LatestChapters
          "
        />
      </div>
    </main>
  </div>
</template>

<style>
.layout {
  display: flex;
  min-height: 100vh;
  background-color: var(--bg-100);
  position: relative;
}

.sidebar {
  width: 250px;
  background-color: var(--bg-200);
  padding: 20px;
  border-right: 1px solid var(--bg-300);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
  position: fixed;
  height: 100vh;
  z-index: 100;
}

.sidebar.collapsed {
  width: 80px;
  padding: 20px 10px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 30px;
  padding: 10px;
}

.logo {
  color: var(--text-100);
  margin: 0;
  font-size: 1.5em;
  white-space: nowrap;
  overflow: hidden;
  transition: opacity 0.3s ease;
}

.collapsed .logo {
  opacity: 0;
  width: 0;
}

.toggle-btn {
  background: transparent;
  border: none;
  color: var(--text-200);
  cursor: pointer;
  padding: 8px;
  border-radius: 4px;
  position: absolute;
  right: -12px;
  top: 20px;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;

  transition: all 0.3s ease;
}

.toggle-btn:hover {
  background-color: var(--primary-100);
  color: var(--text-100);
}

.nav-menu {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.nav-menu button {
  display: flex;
  align-items: center;
  width: 100%;
  padding: 12px 15px;
  border: none;
  border-radius: 8px;
  background-color: transparent;
  color: var(--text-200);
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: left;
  white-space: nowrap;
}

.nav-menu button .icon {
  margin-right: 10px;
  font-size: 1.2em;
  min-width: 24px;
  text-align: center;
}

.nav-menu button .text {
  transition: opacity 0.3s ease;
}

.collapsed .nav-menu button .text {
  opacity: 0;
  width: 0;
  overflow: hidden;
}

.nav-menu button:hover {
  background-color: var(--bg-300);
  color: var(--text-100);
}

.nav-menu button.active {
  background-color: var(--primary-100);
  color: var(--text-100);
}

.main-content {
  flex: 1;

  margin-left: 250px;
  transition: margin-left 0.3s ease;
  min-height: 100vh;
  position: relative;
  z-index: 1;
}

.main-content.sidebar-collapsed {
  margin-left: 80px;
}

.content {
  background-color: var(--bg-200);
  padding: 50px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  color: var(--text-100);
  min-height: calc(100vh - 40px);
  overflow-y: auto;
}

.login-content {
  background-color: var(--bg-200);

  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  color: var(--text-100);
  min-height: calc(100vh - 40px);
  overflow-y: auto;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-200);
}

::-webkit-scrollbar-thumb {
  background: var(--bg-300);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--primary-200);
}
</style>
