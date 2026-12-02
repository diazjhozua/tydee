import type { BrowserContext } from "@playwright/test";

/**
 * Aborts every request in the context whose URL matches `host` and returns the URLs it refused. A redirect that
 * leaves the app origin fails before it reaches the network, and the returned list shows what was attempted.
 */
export async function refuseRequestsTo(context: BrowserContext, host: RegExp): Promise<string[]> {
  const refused: string[] = [];

  await context.route(host, (route) => {
    refused.push(route.request().url());

    return route.abort();
  });

  return refused;
}
