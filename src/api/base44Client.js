const API_BASE = '/api';
const isBrowser = typeof window !== 'undefined';

const getLocalToken = () => {
  if (!isBrowser) return null;
  return window.localStorage.getItem('local_auth_token');
};

const setLocalToken = (token) => {
  if (!isBrowser) return;
  window.localStorage.setItem('local_auth_token', token);
};

const clearLocalToken = () => {
  if (!isBrowser) return;
  window.localStorage.removeItem('local_auth_token');
};

const request = async (path, options = {}) => {
  const url = `${API_BASE}${path}`;
  const headers = {
    ...options.headers
  };

  if (!options.skipJsonHeader && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const token = getLocalToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const fetchOptions = {
    ...options,
    headers,
    body: options.body instanceof FormData ? options.body : options.body ? JSON.stringify(options.body) : undefined
  };

  const response = await fetch(url, fetchOptions);
  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(result?.error || 'API request failed');
    error.status = response.status;
    error.data = result;
    throw error;
  }

  return result;
};

const readFileAsDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const createEntityClient = (entityName) => ({
  filter: async (filter = {}, sort, limit) => {
    return request(`/entities/${entityName}/query`, {
      method: 'POST',
      body: { filter, sort, limit }
    });
  },
  list: async (sort, limit) => {
    const query = new URLSearchParams();
    if (sort) query.set('sort', Array.isArray(sort) ? sort.join(',') : sort);
    if (limit) query.set('limit', String(limit));
    return request(`/entities/${entityName}?${query.toString()}`);
  },
  get: async (id) => request(`/entities/${entityName}/${id}`),
  create: async (data) => request(`/entities/${entityName}`, { method: 'POST', body: data }),
  update: async (id, data) => request(`/entities/${entityName}/${id}`, { method: 'PATCH', body: data }),
  delete: async (id) => request(`/entities/${entityName}/${id}`, { method: 'DELETE' }),
  subscribe: () => ({ unsubscribe: () => {} })
});

const uploadFile = async ({ file, name, type } = {}) => {
  if (!isBrowser) {
    throw new Error('UploadFile is only available in the browser');
  }

  let payload;

  if (file instanceof Blob) {
    const dataUrl = await readFileAsDataURL(file);
    payload = {
      file: dataUrl,
      name: file.name || name || 'upload.bin',
      type: file.type || type || 'application/octet-stream'
    };
  } else if (typeof file === 'string') {
    payload = {
      file,
      name: name || 'upload.bin',
      type: type || 'application/octet-stream'
    };
  } else {
    throw new Error('UploadFile requires a File/Blob or base64 data URL');
  }

  return request('/integrations/upload-file', { method: 'POST', body: payload });
};

const base44 = {
  auth: {
    login: async (email, password) => {
      const result = await request('/auth/login', { method: 'POST', body: { email, password } });
      if (result?.token) {
        setLocalToken(result.token);
      }
      return result.user;
    },
    register: async (email, password, full_name) => {
      const result = await request('/auth/register', { method: 'POST', body: { email, password, full_name } });
      if (result?.token) {
        setLocalToken(result.token);
      }
      return result.user;
    },
    me: async () => request('/auth/me'),
    logout: (redirectUrl) => {
      clearLocalToken();
      if (typeof window !== 'undefined' && redirectUrl) {
        window.location.href = redirectUrl;
      }
      return request('/auth/logout', { method: 'POST' });
    },
    redirectToLogin: (returnUrl) => {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.origin + '/login');
        if (returnUrl) url.searchParams.set('returnUrl', returnUrl);
        window.location.href = url.toString();
      }
    },
    updateMe: async (data) => request('/auth/update', { method: 'PATCH', body: data })
  },
  entities: new Proxy({}, {
    get: (_target, name) => createEntityClient(name)
  }),
  asServiceRole: {
    entities: new Proxy({}, {
      get: (_target, name) => createEntityClient(name)
    })
  },
  functions: {
    invoke: async (name, payload) => {
      const result = await request(`/functions/${name}`, { method: 'POST', body: payload });
      return { data: result };
    }
  },
  integrations: {
    Core: {
      SendEmail: async (payload) => request('/integrations/send-email', { method: 'POST', body: payload }),
      UploadFile: uploadFile,
      InvokeLLM: async (payload) => request('/integrations/invoke-llm', { method: 'POST', body: payload })
    }
  }
};

export { base44 };