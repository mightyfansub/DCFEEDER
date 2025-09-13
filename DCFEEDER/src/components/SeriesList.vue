<script setup>
import { ref, onMounted, computed } from "vue";
import { store } from "../store";

const newSeries = ref({ name: "", roleId: "", groupName: "" });
const webhooks = ref([]);
const series = ref([]);
const editingSeries = ref(null);
const editForm = ref({ name: "", roleId: "", groupName: "" });
const isLoading = ref(false);
const errorMessage = ref("");
const successMessage = ref("");
const searchText = ref("");
const groupColors = ref({});

const getRandomColor = () => {
  const letters = "0123456789ABCDEF";
  let color = "#";
  for (let i = 0; i < 6; i++) {
    color += letters[Math.floor(Math.random() * 16)];
  }
  return color;
};

const assignGroupColors = () => {
  series.value.forEach((serie) => {
    if (!groupColors.value[serie.groupName]) {
      groupColors.value[serie.groupName] = getRandomColor();
    }
  });
};
onMounted(async () => {
  try {
    await store.loadData();

    webhooks.value = { ...store.webhooks };

    updateSeriesList();
    assignGroupColors();
  } catch (error) {
    showMessage("Seriler yüklenirken bir hata oluştu", true);
  }
});
const filteredSeries = computed(() => {
  if (!searchText.value.trim()) return series.value;

  return series.value.filter(
    (serie) =>
      serie.name.toLowerCase().includes(searchText.value.toLowerCase()) ||
      serie.roleId.includes(searchText.value) ||
      serie.groupName.includes(searchText.value)
  );
});
const updateSeriesList = () => {
  series.value = store.series || {};
};

const showMessage = (message, isError = false) => {
  if (isError) {
    errorMessage.value = message;
    setTimeout(() => (errorMessage.value = ""), 3000);
  } else {
    successMessage.value = message;
    setTimeout(() => (successMessage.value = ""), 3000);
  }
};

const validateSeries = (data) => {
  if (!data.name.trim()) {
    showMessage("Seri adı gerekli", true);
    return false;
  }
  if (!data.roleId.trim()) {
    showMessage("Discord rol ID gerekli", true);
    return false;
  }
  return true;
};

const addSeries = async () => {
  if (!validateSeries(newSeries.value)) return;

  try {
    isLoading.value = true;
    const roleId = `<@&${newSeries.value.roleId.replace(/[<@&>]/g, "")}>`;

    await store.addSeries(
      newSeries.value.name.toLowerCase(),
      roleId,
      newSeries.value.groupName
    );
    updateSeriesList();
    newSeries.value = { name: "", roleId: "", groupName: "" };
    showMessage("Seri başarıyla eklendi");
  } catch (error) {
    console.error("Series add error:", error);
    showMessage("Seri eklenirken bir hata oluştu", true);
  } finally {
    isLoading.value = false;
  }
};

const startEditing = (index) => {
  editingSeries.value = index;
  editForm.value = {
    name: series.value[index].name,
    roleId: series.value[index].roleId,
    groupName: series.value[index].groupName,
  };
  console.log(editForm.value);
};

const cancelEditing = () => {
  editingSeries.value = null;
  editForm.value = { name: "", roleId: "", groupName: "" };
};

const saveSeries = async (index) => {
  if (!validateSeries(editForm.value)) return;

  try {
    isLoading.value = true;

    const roleId = `<@&${editForm.value.roleId.replace(/[<@&>]/g, "")}>`;

    // Dizideki doğrudan güncelleme
    series.value[index] = {
      name: editForm.value.name.toLowerCase(),
      roleId: roleId,
      groupName: editForm.value.groupName,
    };

    await store.updateSeries(index, series.value[index]); // Güncellenmiş seriyi kaydet

    editingSeries.value = null;
    editForm.value = { name: "", roleId: "", groupName: "" };
    showMessage("Seri başarıyla güncellendi");
  } catch (error) {
    console.error("Series update error:", error);
    showMessage("Seri güncellenirken bir hata oluştu", true);
  } finally {
    isLoading.value = false;
  }
};

const removeSeries = async (index) => {
  try {
    isLoading.value = true;
    await store.removeSeries(index);
    updateSeriesList();
    showMessage("Seri başarıyla silindi");
  } catch (error) {
    console.error("Series remove error:", error);
    showMessage("Seri silinirken bir hata oluştu", true);
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <div class="series-manager">
    <div class="header">
      <h2>Seriler</h2>
    </div>

    <div v-if="errorMessage" class="alert error">
      {{ errorMessage }}
    </div>

    <div v-if="successMessage" class="alert success">
      {{ successMessage }}
    </div>

    <div class="add-series-card">
      <h3>Yeni Seri Ekle</h3>
      <div class="form-group">
        <select
          v-model="newSeries.groupName"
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
        <input
          v-model="newSeries.name"
          placeholder="Seri Adı"
          type="text"
          :disabled="isLoading"
        />
        <input
          v-model="newSeries.roleId"
          placeholder="Discord Rol ID"
          type="text"
          :disabled="isLoading"
        />
        <button
          @click="addSeries"
          :disabled="isLoading"
          :class="{ loading: isLoading }"
        >
          {{ isLoading ? "Ekleniyor..." : "Ekle" }}
        </button>
      </div>
    </div>
    <div class="search">
      <input v-model="searchText" placeholder="Seri İsmi/Role ID..." />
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
    <div class="series-grid">
      <div
        v-for="(item, index) in filteredSeries"
        :key="index"
        class="series-card"
      >
        <div class="series-content" v-if="editingSeries !== index">
          <div class="series-header">
            <h3>{{ item.name }}</h3>
            <p
              class="group-tag"
              :style="{ backgroundColor: groupColors[item.groupName] }"
            >
              {{ item.groupName }}
            </p>
          </div>

          <p class="role-id">
            Rol ID: {{ item.roleId.toString().replace(/[<@&>]/g, "") }}
          </p>
          <div class="action-buttons">
            <button
              @click="startEditing(index)"
              class="edit-btn"
              :disabled="isLoading"
            >
              <span class="icon">✏️</span>
            </button>
            <button
              @click="removeSeries(index)"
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
            </button>
          </div>
        </div>
        <div class="series-content edit-mode" v-else>
          <div class="edit-form">
            <select v-model="editForm.groupName" class="chapter-select">
              <option
                v-for="(webhook, index) in webhooks"
                :key="index"
                :value="Object.keys(webhook)[0]"
              >
                {{ Object.keys(webhook)[0] }}
              </option>
            </select>
            <input
              v-model="editForm.name"
              placeholder="Seri Adı"
              type="text"
              :disabled="isLoading"
            />
            <input
              v-model="editForm.roleId"
              placeholder="Discord Rol ID"
              type="text"
              :disabled="isLoading"
            />
            <div class="edit-buttons">
              <button
                @click="saveSeries(index)"
                class="save-btn"
                :disabled="isLoading"
              >
                <span class="icon">💾</span>
              </button>
              <button
                @click="cancelEditing"
                class="cancel-btn"
                :disabled="isLoading"
              >
                <span class="icon"
                  ><svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    class="bi bi-x-lg"
                    viewBox="0 0 16 16"
                  >
                    <path
                      d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z"
                    /></svg
                ></span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.series-manager {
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

.search {
  display: flex;
  gap: 5px;
  margin: 5px;
  justify-content: flex-end;
  align-items: center;
}

.search input {
  height: 10px;
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.alert.success {
  background: #4caf50;
  color: white;
}

.add-series-card {
  background: var(--bg-300);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
}

.add-series-card h3 {
  margin-top: 0;
  margin-bottom: 16px;
  color: var(--text-100);
}

.form-group {
  display: grid;
  gap: 12px;
}

.form-group input {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.form-group input:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.series-grid {
  display: grid;
  gap: 20px;
}

.series-card {
  background: var(--bg-300);
  border-radius: 12px;
  padding: 16px;
  transition: transform 0.2s;
}

.series-card:hover {
  transform: translateY(-2px);
}

.series-content {
  position: relative;
}
.series-header {
  display: flex;
  align-items: center;
}
.group-tag {
  background: var(--accent-100);
  margin: 5px;
  font-weight: bold;
  padding: 5px;
  font-size: 10px;
  border-radius: 50%;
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

.series-content h3 {
  margin: 0 0 8px 0;
  color: var(--text-100);
  text-transform: capitalize;
}

.role-id {
  color: var(--text-200);
  font-size: 0.9em;
  margin: 0;
}

.action-buttons {
  position: absolute;
  top: 0;
  right: 0;
  display: flex;
  gap: 8px;
}

.edit-btn,
.delete-btn,
.save-btn,
.cancel-btn {
  padding: 8px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.edit-btn {
  background: var(--primary-100);
}

.edit-btn:hover:not(:disabled) {
  background: var(--primary-200);
}

.delete-btn {
  background: var(--accent-100);
}

.delete-btn:hover:not(:disabled) {
  background: #ff5555;
}

.save-btn {
  background: #4caf50;
}

.save-btn:hover:not(:disabled) {
  background: #45a049;
}

.cancel-btn {
  background: var(--accent-100);
}

.cancel-btn:hover:not(:disabled) {
  background: #ff5555;
}

.edit-btn:disabled,
.delete-btn:disabled,
.save-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.icon {
  font-size: 1.2em;
  font-weight: bold;
}

.edit-mode {
  padding: 8px;
}

.edit-form {
  display: grid;
  gap: 12px;
}

.edit-form input {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid var(--bg-300);
  background: var(--bg-200);
  color: var(--text-100);
}

.edit-buttons {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

button.loading {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
