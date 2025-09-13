<script setup>
import { ref, onMounted } from "vue";
import { store } from "../store";

const username = ref("");
const password = ref("");
const rememberMe = ref(false);
const errorMessage = ref("");
const showPassword = ref(false);

onMounted(() => {
  const savedUsername = localStorage.getItem("username");
  if (savedUsername) {
    username.value = savedUsername;
  }
});

const handleSubmit = async () => {
  errorMessage.value = "";

  if (!username.value || !password.value) {
    errorMessage.value = "Kullanıcı adı ve şifre zorunludur!";
    return;
  }

  const result = await store.login(
    username.value,
    password.value,
    rememberMe.value
  );

  if (result.success) {
    location.reload();
  } else {
    errorMessage.value = result.message;
  }
};

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};
</script>

<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="brand">DiscordFeeder</h1>
      <p class="welcome-text">Hoşgeldiniz, Lütfen Giriş Yapın.</p>

      <form @submit.prevent="handleSubmit">
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <div class="input-group">
          <input
            type="text"
            v-model="username"
            placeholder="Kullanıcı Adı"
            class="input-field"
          />
        </div>

        <div class="input-group password-group">
          <input
            :type="showPassword ? 'text' : 'password'"
            v-model="password"
            placeholder="Şifre"
            class="input-field"
          />
          <button
            type="button"
            class="password-toggle"
            @click="togglePassword"
            :title="showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              class="bi bi-eye"
              viewBox="0 0 16 16"
              v-show="!showPassword"
            >
              <path
                d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z"
              />
              <path
                d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0"
              />
            </svg>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="currentColor"
              class="bi bi-eye-slash"
              viewBox="0 0 16 16"
              v-show="showPassword"
            >
              <path
                d="M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z"
              />
              <path
                d="M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829"
              />
              <path
                d="M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z"
              />
            </svg>
          </button>
        </div>

        <button type="submit" class="sign-in-btn">Giriş Yap</button>
      </form>

      <div class="footer">
        <p>DiscordFeeder V0.1.0 © 2025</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: var(--bg-100);
}

.login-box {
  background: var(--bg-200);
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.brand {
  font-size: 2rem;
  font-weight: 600;
  color: var(--primary-300);
  margin-bottom: 0.5rem;
}

.welcome-text {
  color: var(--text-200);
  margin-bottom: 2rem;
}

.input-group {
  margin-bottom: 1rem;
  position: relative;
  display: flex;
}

.password-group {
  position: relative;

  align-items: center;
}

.input-field {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid var(--bg-300);
  border-radius: 4px;
  background-color: var(--bg-300);
  color: var(--text-100);
  font-size: 1rem;
}

.password-toggle {
  position: absolute;
  right: 10px;
  background: none;
  border: none;
  cursor: pointer;
  color: var(--text-200);
  font-size: 1.2rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.2s;
}

.password-toggle:hover {
  color: var(--text-100);
}

.input-field::placeholder {
  color: var(--text-200);
}

.input-field:focus {
  outline: none;
  border-color: var(--primary-200);
  background-color: var(--bg-300);
}

.remember-me {
  text-align: left;
  margin: 1rem 0;
  color: var(--text-200);
}

.remember-me label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
}

.sign-in-btn {
  width: 100%;
  padding: 0.75rem;
  background-color: var(--primary-100);
  color: var(--text-100);
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  transition: background-color 0.2s;
}

.sign-in-btn:hover {
  background-color: var(--primary-200);
}

.error-message {
  background-color: #ff4d4d;
  color: white;
  padding: 0.75rem;
  border-radius: 5px;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.footer {
  margin-top: 2rem;
  color: var(--text-200);
  font-size: 0.875rem;
}
</style>
