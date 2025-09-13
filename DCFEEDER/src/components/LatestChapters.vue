<script setup>
import { ref, onMounted, computed } from "vue";
import { store } from "../store";

const chapters = ref([]);
const searchText = ref("");
const groupName = ref("");
const webhooks = ref([]);
const filteredChapters = computed(() => {
  if (!searchText.value.trim()) return chapters.value;

  return Object.values(chapters.value).filter(
    (chapter) =>
      chapter.title.toLowerCase().includes(searchText.value.toLowerCase()) ||
      chapter.serieName.toLowerCase().includes(searchText.value.toLowerCase())
  );
});

const onChange = async () => {
  await store.loadChapterData(groupName.value);
  chapters.value = { ...store.chapters };
};

onMounted(async () => {
  await store.loadData();
  webhooks.value = { ...store.webhooks };

  let webhookInitName = Object.keys(webhooks.value[0])[0];
  groupName.value = webhookInitName;

  await store.loadChapterData(webhookInitName);
  chapters.value = { ...store.chapters };
});
</script>

<template>
  <div class="chapters-manager">
    <div class="header">
      <h2>Son Eklenen Bölümler</h2>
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
      <div class="search">
        <input v-model="searchText" placeholder="Seri/Bölüm İsmi..." />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="currentColor"
          class="bi bi-search"
          viewBox="0 0 16 16"
        >
          <path
            d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0"
          />
        </svg>
      </div>
    </div>
    <div class="chapters-grid">
      <div
        v-for="(chapter, index) in filteredChapters"
        :key="index"
        class="chapter-card"
      >
        <div class="chapter-image">
          <div class="index">{{ parseInt(index) + 1 }}</div>

          <img v-if="chapter.image" :src="chapter.image" :alt="chapter.title" />
          <div v-else class="no-image">Resim Yok</div>
        </div>

        <div class="chapter-content">
          <h3>{{ chapter.title }}</h3>
          <p class="series-name">{{ chapter.serieName }}</p>
          <p class="date">{{ new Date(chapter.date).toLocaleString() }}</p>
          <a :href="chapter.url" target="_blank" class="read-button">
            Bölümü Oku
            <span class="icon">→</span>
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chapters-manager {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
}

.chapter-selector {
  min-width: 200px;
}

.chapter-select {
  width: 50%;
  padding: 8px;
  margin-bottom: 20px;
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

.search {
  display: flex;
  gap: 5px;
  justify-items: center;
  align-items: center;
}

.header input {
  height: 10px;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.chapters-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.chapter-card {
  background: var(--bg-300);
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s;
}

.chapter-card:hover {
  transform: translateY(-2px);
}

.chapter-image {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: hidden;
  background: var(--bg-200);
}

.chapter-image .index {
  position: absolute;
  top: 0;
  margin: 10px;
  width: 25px;
  height: 25px;
  color: white;
  border-radius: 25%;
  text-align: center;
  justify-items: center;
  background-color: var(--primary-200);
}

.chapter-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.no-image {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-200);
  font-size: 0.9em;
}

.chapter-content {
  padding: 16px;
}

.chapter-content h3 {
  margin: 0 0 8px 0;
  color: var(--text-100);
  font-size: 1.1em;
}

.series-name {
  color: var(--primary-200);
  font-size: 0.9em;
  margin: 0 0 8px 0;
}

.date {
  color: var(--text-200);
  font-size: 0.8em;
  margin: 0 0 12px 0;
}

.read-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: var(--primary-100);
  color: var(--text-100);
  text-decoration: none;
  border-radius: 6px;
  transition: background 0.2s;
}

.read-button:hover {
  background: var(--primary-200);
}

.icon {
  font-size: 1.2em;
}
</style>
