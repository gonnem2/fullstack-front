const API_URL = "http://127.0.0.1:8000/api/v1";

const TOKEN_KEYS = {
  ACCESS: 'access_token',
  REFRESH: 'refresh_token',
};

let isRefreshing = false; // флаг, чтобы не запускать несколько обновлений одновременно

function getAccessToken() {
  return localStorage.getItem(TOKEN_KEYS.ACCESS);
}

function getRefreshToken() {
  return localStorage.getItem(TOKEN_KEYS.REFRESH);
}

async function refreshToken() {
  if (isRefreshing) {
    // Если уже идёт обновление, ждём его завершения (простой промис)
    return new Promise((resolve) => {
      const check = setInterval(() => {
        if (!isRefreshing) {
          clearInterval(check);
          resolve(true);
        }
      }, 100);
    });
  }

  isRefreshing = true;
  const refresh = getRefreshToken();
  if (!refresh) {
    isRefreshing = false;
    auth.logout();
    return false;
  }

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refresh })
    });

    if (!response.ok) {
      console.error('Refresh token failed:', response.status);
      localStorage.removeItem(TOKEN_KEYS.ACCESS);
      localStorage.removeItem(TOKEN_KEYS.REFRESH);
      auth.logout();
      return false;
    }

    const tokens = await response.json();
    localStorage.setItem(TOKEN_KEYS.ACCESS, tokens.access_token);
    localStorage.setItem(TOKEN_KEYS.REFRESH, tokens.refresh_token);
    return true;

  } catch (e) {
    console.error('Refresh token error:', e);
    localStorage.removeItem(TOKEN_KEYS.ACCESS);
    localStorage.removeItem(TOKEN_KEYS.REFRESH);
    auth.logout();
    return false;
  } finally {
    isRefreshing = false;
  }
}

async function request(endpoint, method = "GET", body = null, queryParams = {}) {
  // Формируем URL с query-параметрами
  const url = new URL(`${API_URL}${endpoint}`);
  Object.entries(queryParams).forEach(([key, value]) => {
    url.searchParams.append(key, value);
  });

  const makeRequest = async (token) => {
    const headers = { "Content-Type": "application/json" };
    if (token) headers["Authorization"] = `Bearer ${token}`;
    return fetch(url, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  };

  let token = getAccessToken();
  let response = await makeRequest(token);

  // Если получили 401 и у нас был токен (или refresh-токен есть) — пробуем обновить
  if (response.status === 401 && (token || getRefreshToken())) {
    console.log('Received 401, attempting token refresh...');
    const refreshed = await refreshToken();
    if (refreshed) {
      token = getAccessToken();
      response = await makeRequest(token);
    } else {
      // refreshToken уже вызвал logout, но на всякий случай выбросим ошибку
      throw new Error('Session expired');
    }
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Ошибка ${response.status}: ${errorText}`);
  }

  return response.json();
}

export const auth = {
  async register(userData) {
    return request("/auth/register", "POST", userData);
  },

  async login(credentials) {
    const formData = new FormData();
    formData.append('username', credentials.username);
    formData.append('password', credentials.password);

    const response = await fetch(`${API_URL}/auth/token`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Ошибка входа: ${errorText}`);
    }

    const tokens = await response.json();
    this.setTokens(tokens);
    return tokens;
  },

  async logoutServer() {
    const refresh = getRefreshToken();
    if (!refresh) return;
    try {
      await fetch(`${API_URL}/auth/logout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refresh })
      });
    } catch (e) {
      console.warn("Logout server error:", e);
    }
  },

  logout() {
    this.logoutServer().finally(() => {
      localStorage.removeItem(TOKEN_KEYS.ACCESS);
      localStorage.removeItem(TOKEN_KEYS.REFRESH);
      window.location.href = '/login';
    });
  },

  setTokens(tokens) {
    localStorage.setItem(TOKEN_KEYS.ACCESS, tokens.access_token);
    localStorage.setItem(TOKEN_KEYS.REFRESH, tokens.refresh_token);
  },

  isAuthenticated() {
    return !!localStorage.getItem(TOKEN_KEYS.ACCESS);
  }
};

const api = {
  auth,

  // Профиль
  getProfile: () => request("/users/me"),

  // Админка
  getAllUsers: (skip = 0, limit = 10) =>
    request('/users/admin/all', 'GET', null, { skip, limit }),

  updateUserRole: async (userId, newRole) => {
    const token = getAccessToken();
    const response = await fetch(`${API_URL}/users/admin/${userId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ user_role: newRole }),
    });
    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Ошибка ${response.status}: ${text}`);
    }
    if (response.status === 204) return;
    return response.json();
  },

  // Расходы
  getSpendings: (params = {}) => request("/spending", "GET", null, params),
  addSpending: (data) => request("/spending", "POST", data),
  updateSpending: (id, data) => request(`/spending/${id}`, "PUT", data),
  deleteSpending: (id) => request(`/spending/${id}`, "DELETE"),

  // Доходы
  getIncomes: (params = {}) => request("/income", "GET", null, params),
  addIncome: (data) => request("/income", "POST", data),
  updateIncome: (id, data) => request(`/income/${id}`, "PUT", data),
  deleteIncome: (id) => request(`/income/${id}`, "DELETE"),

  // Статистика
  getExpenseStats: (period = "month") => request("/stats/expenses", "GET", null, { period }),
  getDynamicStats: (period = "today") => request("/stats/dynamic", "GET", null, { period }),

  // Категории (ДОБАВЛЕНО)
  getCategories: (limit = 100) => request("/categories", "GET", null, { limit }),
  createCategory: (data) => request("/categories", "POST", data),
  updateCategory: (id, data) => request(`/categories/${id}`, "PUT", data),
  deleteCategory: (id) => request(`/categories/${id}`, "DELETE"),

  // Лимит пользователя (ДОБАВЛЕНО)
  updateUserLimit: (newLimit) => request(`/users/change_limit?new_limit=${newLimit}`, "PATCH"),
};

export default api;