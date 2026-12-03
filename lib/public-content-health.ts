import { AsyncLocalStorage } from "node:async_hooks";

// A failed public reader must not replace a complete cached homepage with a
// fallback. Request-local state also keeps concurrent visitors independent.
const renderHealth = new AsyncLocalStorage<{ healthy: boolean }>();

export function markPublicContentUnavailable() {
  const health = renderHealth.getStore();
  if (health) health.healthy = false;
}

export async function renderWithPublicContentHealth(render: () => Promise<Response>) {
  const health = { healthy: true };
  const response = await renderHealth.run(health, render);
  return { response, health };
}
