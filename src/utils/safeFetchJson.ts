export async function safeParseJsonResponse<T = Record<string, any>>(
  response: Response
): Promise<T | null> {
  try {
    const contentType = response.headers.get('content-type') || '';
    const rawText = await response.text();
    const trimmed = rawText.trim();
    if (!trimmed) return null;

    if (
      trimmed.startsWith('<!') ||
      trimmed.startsWith('<html') ||
      (!contentType.includes('application/json') && trimmed.startsWith('<'))
    ) {
      return null;
    }

    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}
