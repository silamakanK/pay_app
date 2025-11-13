const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api/v1';

let eventSource = null;

export const connectRealtime = (token, handlers = {}) => {
  if (eventSource) {
    eventSource.close();
  }

  const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
  const url = `${base}/realtime/events?token=${encodeURIComponent(token)}`;

  eventSource = new EventSource(url);

  if (handlers.onMessage) {
    eventSource.onmessage = (event) => handlers.onMessage(event);
  }

  if (handlers.onTransactionUpdate) {
    eventSource.addEventListener('transaction.updated', (event) => {
      try {
        const data = JSON.parse(event.data);
        handlers.onTransactionUpdate(data);
      } catch (error) {
        console.error('Failed to parse transaction update', error);
      }
    });
  }

  eventSource.onerror = (event) => {
    console.error('[realtime] error', event);
  };

  return eventSource;
};

export const disconnectRealtime = () => {
  if (eventSource) {
    eventSource.close();
    eventSource = null;
  }
};
