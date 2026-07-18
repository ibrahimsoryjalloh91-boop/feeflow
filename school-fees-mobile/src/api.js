// All requests are relative to a base URL the student enters on the login
// screen (e.g. https://famous-berries-count.loca.lt or http://192.168.1.10:3000).
// This wrapper adds a timeout and returns the server's exact error message.

async function request(baseUrl, path, options = {}) {
  const cleanBaseUrl = baseUrl.trim().replace(/\/$/, '');
  const url = `${cleanBaseUrl}/student${path}`;
  const timeoutMs = 5000;
  const timeoutError = new Error('Request timed out after 5 seconds. Check your connection and try again.');

  let response;
  try {
    const fetchPromise = fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    response = await Promise.race([
      fetchPromise,
      new Promise((_, reject) => setTimeout(() => reject(timeoutError), timeoutMs)),
    ]);
  } catch (error) {
    throw new Error(error.message || 'Network error. Please check your connection.');
  }

  const text = await response.text().catch(() => '');
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }

  if (!response.ok) {
    const message = data?.error || `${response.status} ${response.statusText}` || 'Server returned an error.';
    throw new Error(message);
  }

  return data;
}

export const api = {
  getStudent: (baseUrl, studentId) => request(baseUrl, `/${studentId}`),

  getPayments: (baseUrl, studentId) => request(baseUrl, `/${studentId}/payments`),

  recordPayment: (baseUrl, studentId, payment) =>
    request(baseUrl, `/${studentId}/payments`, {
      method: 'POST',
      body: JSON.stringify(payment),
    }),
};
