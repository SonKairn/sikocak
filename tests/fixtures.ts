// Minimal stand-in for an admin-uploaded template. Only used by tests.
export const INITIAL_TEST_TEMPLATE =
  '<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0}</style></head><body>' +
  '<main id="app"></main><script>window.__GUTTA_DATA__ = window.__GUTTA_DATA__ || {};' +
  'postMessage({type:"gutta:resize",height:720},"*");</script></body></html>';
