import { reactive } from 'vue'
import axios from 'axios'

const API_URL = '/api'

export const store = reactive({
  token: localStorage.getItem('token') || null,
  user: null,
  settings: {},
  series: {},
  webhooks: [],
  chapters: [],
  webhooks: [],
  templates: [],

  async loadData() {
    try {
      // Load data sequentially to avoid race conditions
      const settingsResponse = await axios.get('/sources/settings.json')
      this.settings = settingsResponse.data || {}

      const webhookResponse = await axios.get('/sources/webhook.json')
      this.webhooks = webhookResponse.data?.webhooks || []

      const seriesResponse = await axios.get('/sources/series.json')
      this.series = seriesResponse.data || {}

      const templatesResponse = await axios.get('/sources/templates.json')
      this.templates= templatesResponse.data || []
      
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
    }
  },
  async loadChapterData(groupName) {
    if (groupName == "") { groupName = Object.keys(webhooks[0])[0] }
    const chaptersResponse = await axios.get('/sources/chapters_' + groupName + '.json')
    this.chapters = chaptersResponse.data || []
  },
  async login(username, password, rememberMe) {
    try {
      const response = await axios.post(`${API_URL}/users/login`, { username, password })
      this.token = response.data.token
      localStorage.setItem('token', response.data.token)

      if (rememberMe) {
        localStorage.setItem('username', username)
      } else {
        localStorage.removeItem('username')
      }

      return { success: true }
    } catch (error) {
      console.error('Giriş hatası:', error)
      return { success: false, message: error.response?.data?.error || 'Giriş başarısız' }
    }
  },

  /** Kullanıcı Çıkış İşlemi */
  logout() {
    this.token = null
    this.user = null
    localStorage.removeItem('token')
  },

  /** Kullanıcı Bilgilerini Getir */
  async fetchUser() {
    if (!this.token) return null

    try {
      const response = await axios.get(`${API_URL}/user`, {
        headers: { Authorization: `Bearer ${this.token}` }
      })
      this.user = response.data
    } catch (error) {
      console.error('Kullanıcı bilgileri alınamadı:', error)
      this.logout()
    }
  },
  async addWebhook({ group,feedUrl,isEnable, notificationWebhook, statusWebhook }) {
    try {
      const existingGroupIndex = this.webhooks.findIndex(webhook =>
        webhook && Object.keys(webhook)[0] === group
      )

      const webhookData = {
        Feedurl: feedUrl,
        isEnable:isEnable,
        NotifiWebhook: {
          name: notificationWebhook.name || 'Discord Webhook',
          url: notificationWebhook.url,
          type: 'discord'
        },
        StatusWebhook: {
          name: statusWebhook.name || 'Status Webhook',
          url: statusWebhook.url,
          messageId: statusWebhook.messageId,
          type: 'status'
        }
      }

      if (existingGroupIndex !== -1) {
        const groupName = Object.keys(this.webhooks[existingGroupIndex])[0]
        if (!this.webhooks[existingGroupIndex][groupName]) {
          this.webhooks[existingGroupIndex][groupName] = []
        }
        this.webhooks[existingGroupIndex][groupName].push(webhookData)
      } else {
        this.webhooks.push({
          [group]: [webhookData]
        })
      }
 // Yeni grup için boş bir şablon ekleyelim
 if (!this.templates[group]) {
  this.templates[group] = [
      {
          notification: {
              title: "{title} Yayında!",
              description: "İyi okumalar dileriz!",
              color: "#047fff",
              authorName: `${group}Köle`,
              authorUrl: "https://www.araznovel.com/",
              authorIcon: "https://araznovel.com/wp-content/uploads/2023/08/cropped-XPoO67.png",
              footerText: "https://www.araznovel.com/",
              footerIcon: "https://araznovel.com/wp-content/uploads/2023/08/cropped-XPoO67.png",
              generalMention: {
                  name: "Novel",
                  key: "566194845702684682"
              }
          },
          status: {
              title: "Bot Çalışıyor",
              description: "BOT {time} Saniyedir Çalışıyor",
              color: "#047fff",
              authorName: `${group}Köle`,
              authorUrl: "https://www.araznovel.com/",
              authorIcon: "https://araznovel.com/wp-content/uploads/2023/08/cropped-XPoO67.png",
              footerText: "https://www.araznovel.com/",
              footerIcon: "https://araznovel.com/wp-content/uploads/2023/08/cropped-XPoO67.png"
          }
      }
  ];
  await this.saveTemplates();
}


      await this.saveWebhooks()
      return true
    } catch (error) {
      console.error('Webhook ekleme hatası:', error)
      throw error
    }
  },

  async removeWebhook(groupIndex) {
    try {
      this.webhooks.splice(groupIndex, 1)
      await this.saveWebhooks()
    } catch (error) {
      console.error('Webhook silme hatası:', error)
      throw error
    }
  },

  async updateWebhook(groupIndex, webhookIndex, updatedWebhook) {
    try {
      const group = this.webhooks[groupIndex]
      const groupName = Object.keys(group)[0]
      group[groupName][webhookIndex] = updatedWebhook
      await this.saveWebhooks()
    } catch (error) {
      console.error('Webhook güncelleme hatası:', error)
      throw error
    }
  },

  async saveWebhooks() {
    try {
      await axios.post(`${API_URL}/files/save-file`, {
        filename: 'webhook.json',
        content: JSON.stringify({ webhooks: this.webhooks }, null, 2)
      })
    } catch (error) {
      console.error('Webhook kaydetme hatası:', error)
      throw error
    }
  },

  async addSeries(name, roleId, groupName) {
    try {
console.log(groupName)
      this.series.push({ "name": name, "roleId": roleId, "groupName": groupName })

      await this.saveSeries()
    } catch (error) {
      console.error('Seri ekleme hatası:', error)
      throw error
    }
  },

  async removeSeries(groupIndex) {
    try {

      this.series.splice(groupIndex, 1)

      await this.saveSeries()
    } catch (error) {
      console.error('Seri silme hatası:', error)
      throw error
    }
  },
  async updateSeries(index, updatedData) {
    try {
      // Güncellenen seriyi ilgili indekste değiştir
      this.series[index] = updatedData;
  
      // Değişiklikleri kaydet
      await this.saveSeries();
    } catch (error) {
      console.error("Seri güncelleme hatası:", error);
      throw error;
    }
  },
  async saveSeries() {
    try {

      await axios.post(`${API_URL}/files/save-file`, {
        filename: 'series.json',
        content: JSON.stringify(this.series, null, 2)
      })
    } catch (error) {
      console.error('Seri kaydetme hatası:', error)
      throw error
    }
  },

  
  async updateTemplate(groupName, template) {
    try {
      
      
      this.templates[groupName] = template
      await this.saveTemplates()
    } catch (error) {
      console.error('Durum şablonu kaydetme hatası:', error)
      throw error
    }
  },


  async saveTemplates() {
    try {
      
      await axios.post(`${API_URL}/files/save-file`, {
        filename: 'templates.json',
        content: JSON.stringify(this.templates, null, 2)
      })
    } catch (error) {
      console.error('Şablonları kaydetme hatası:', error)
      throw error
    }
  },
  async saveSSettings(template) {
    try {
      this.settings = template
      await this.saveSettings()
    } catch (error) {
      console.error('Ayar kaydetme hatası:', error)
      throw error
    }
  },

  async saveSettings() {
    try {

      await axios.post(`${API_URL}/files/save-file`, {
        filename: 'settings.json',
        content: JSON.stringify(this.settings, null, 2)
      })
    } catch (error) {
      console.error('Ayar kaydetme hatası:', error)
      throw error
    }
  }
})