const { EventEmitter } = require('events');

const emitter = new EventEmitter();

const emit = (eventName, payload) => {
  emitter.emit(eventName, payload);
  console.log(`[realtime] ${eventName}`, JSON.stringify(payload));
};

const subscribe = (eventName, listener) => {
  emitter.on(eventName, listener);
  return () => emitter.off(eventName, listener);
};

module.exports = {
  emit,
  subscribe,
};
