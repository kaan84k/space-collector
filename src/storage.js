// Very small async wrapper around localStorage to mimic window.storage API used in the game
// API: get(key, shared?), set(key, value, shared?)
(function attachStorageShim(){
  if (window.storage) return; // if host provides one, use it
  window.storage = {
    get: async (key) => {
      const value = localStorage.getItem(key);
      return value ? { value } : null;
    },
    set: async (key, value) => {
      localStorage.setItem(key, value);
      return true;
    }
  };
})();
