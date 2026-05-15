export type CipherType = 'Caesar' | 'XOR' | 'Vigenere';

export interface CipherOptions {
  type: CipherType;
  key: string | number;
}

/**
 * Caesar Cipher: Shifts printable ASCII characters (32-126)
 */
export function caesarEncrypt(text: string, shift: number): string {
  return text.split('').map(char => {
    const code = char.charCodeAt(0);
    if (code < 32 || code > 126) return char; // Skip non-printable
    let shifted = ((code - 32 + shift) % 95 + 95) % 95 + 32;
    return String.fromCharCode(shifted);
  }).join('');
}

export function caesarDecrypt(text: string, shift: number): string {
  return caesarEncrypt(text, -shift);
}

/**
 * XOR Cipher: Bitwise XOR with a key
 */
export function xorCipher(text: string, key: string): string {
  return text.split('').map((char, i) => {
    const charCode = char.charCodeAt(0);
    const keyCode = key.charCodeAt(i % key.length);
    return String.fromCharCode(charCode ^ keyCode);
  }).join('');
}

/**
 * Vigenere Cipher: Polyalphabetic substitution
 */
export function vigenereEncrypt(text: string, key: string): string {
  return text.split('').map((char, i) => {
    const code = char.charCodeAt(0);
    if (code < 32 || code > 126) return char;
    const keyCode = key.charCodeAt(i % key.length);
    let shifted = ((code - 32 + (keyCode - 32)) % 95) + 32;
    return String.fromCharCode(shifted);
  }).join('');
}

export function vigenereDecrypt(text: string, key: string): string {
  return text.split('').map((char, i) => {
    const code = char.charCodeAt(0);
    if (code < 32 || code > 126) return char;
    const keyCode = key.charCodeAt(i % key.length);
    let shifted = ((code - 32 - (keyCode - 32) + 95) % 95) + 32;
    return String.fromCharCode(shifted);
  }).join('');
}

export function encrypt(text: string, options: CipherOptions): string {
  switch (options.type) {
    case 'Caesar':
      return caesarEncrypt(text, Number(options.key));
    case 'XOR':
      return xorCipher(text, String(options.key));
    case 'Vigenere':
      return vigenereEncrypt(text, String(options.key));
    default:
      return text;
  }
}

export function decrypt(text: string, options: CipherOptions): string {
  switch (options.type) {
    case 'Caesar':
      return caesarDecrypt(text, Number(options.key));
    case 'XOR':
      return xorCipher(text, String(options.key));
    case 'Vigenere':
      return vigenereDecrypt(text, String(options.key));
    default:
      return text;
  }
}
