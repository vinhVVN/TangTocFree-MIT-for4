export function charToAscii(char: string): number {
  return char.charCodeAt(0);
}

export function charToBinary(char: string): string {
  return char.charCodeAt(0).toString(2).padStart(8, '0');
}

export function textToBinaryStream(text: string): string {
  return text.split('').map(char => charToBinary(char)).join('');
}

export function binaryToText(binary: string): string {
  const bytes = binary.match(/.{1,8}/g) || [];
  return bytes.map(byte => String.fromCharCode(parseInt(byte, 2))).join('');
}

export function getBinaryGroups(text: string): string[][] {
  return text.split('').map(char => charToBinary(char).split(''));
}
