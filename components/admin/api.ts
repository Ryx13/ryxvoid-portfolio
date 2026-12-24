export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

// Every admin request goes through here, so errors always reach the screen.
export async function api<T = any>(path: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, body === undefined ? undefined : {
      method: 'POST',
      headers: body instanceof FormData ? undefined : { 'Content-Type': 'application/json' },
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check your connection and try again.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new ApiError(response.status, data?.error || `The server replied with an error (${response.status}).`);
  return data;
}

export function download(name: string, data: unknown) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function timeAgo(when: number | string) {
  const minutes = Math.round((Date.now() - new Date(when).getTime()) / 60000);
  if (Number.isNaN(minutes)) return String(when);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 48 * 60) return `${Math.round(minutes / 60)} h ago`;
  return new Date(when).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}
