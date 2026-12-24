/**
 * Ties a sign-in to the browser that started it. Without this, somebody could
 * send a link that signs the visitor in to a foreign account, and read what the
 * visitor uploads there.
 */

const KEY = 'ai-login-nonce';

const getNonce = () => {
  let nonce = localStorage.getItem(KEY);
  if (!nonce) {
    nonce = Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(KEY, nonce);
  }
  return nonce;
};

export const googleLoginUrl = () => `${import.meta.env.VITE_API_URL || '/api'}/auth/google?nonce=${getNonce()}`;

/** True once, when the sign-in was started in this browser. */
export const takeNonce = (nonce) => {
  const expected = localStorage.getItem(KEY);
  localStorage.removeItem(KEY);
  return Boolean(nonce) && nonce === expected;
};
