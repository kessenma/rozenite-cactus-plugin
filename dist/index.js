// src/index.tsx
function postInspectorEvent(evt) {
  const client = globalThis.__ROZENITE_DEVTOOLS_CLIENT__;
  if (client && __DEV__) {
    client.send("cactus-plugin:event", evt);
  }
}
export {
  postInspectorEvent
};
