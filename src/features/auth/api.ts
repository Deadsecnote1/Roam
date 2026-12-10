export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
  }
}

export async function authRequest(
  path: string,
  body?: unknown,
  accessToken?: string,
): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`https://dummyjson.com${path}`, {
      method: body ? 'POST' : 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
      signal: controller.signal,
    });
    const data = await response.json();
    if (!response.ok) throw new ApiError(data.message || 'Please try again.', response.status);
    return data;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error('Could not reach the sign-in service. Check your connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}
