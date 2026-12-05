const getStorage = (options) => {
  if (options === true || options?.session) {
    return sessionStorage;
  }
  return localStorage;
};

const Storage = {
  // Store an item
  set: (key, value, options) => {
    if (!key) return false;
    try {
      getStorage(options).setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      if (error.name === 'QuotaExceededError') {
        console.error("Storage quota exceeded");
      }
      return false;
    }
  },

  // Retrieve an item
  get: (key, options) => {
    if (!key) return null;
    try {
      const value = getStorage(options).getItem(key);
      return value ? JSON.parse(value) : null;
    } catch {
      console.error("Failed to parse stored data");
      return null;
    }
  },

  // Remove an item
  remove: (key, options) => {
    if (!key) return false;
    try {
      getStorage(options).removeItem(key);
      return true;
    } catch {
      console.error("Failed to remove item");
      return false;
    }
  },

  // Clear all items
  clear: (options) => {
    try {
      getStorage(options).clear();
      return true;
    } catch {
      console.error("Failed to clear storage");
      return false;
    }
  }
};

export default Storage;
