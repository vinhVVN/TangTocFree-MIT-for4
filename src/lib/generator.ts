export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Extreme';

const WORD_POOL = [
  "Binary", "Digital", "Network", "Signal", "Code", "Data", "Bit", "Byte", "ASCII", "Stream",
  "Sender", "Receiver", "Protocol", "Logic", "Pulse", "Sync", "Frame", "Packet", "Layer", "Base",
  "Challenge", "Speed", "Timing", "Accuracy", "Competition", "Practice", "System", "Flow", "Buffer", "State"
];

const VIETNAMESE_WORDS = [
  "Tang", "Toc", "Chien", "Thang", "Co", "Len", "Doi", "Tuyen", "Quoc", "Gia",
  "Ky", "Thuat", "Thong", "Tin", "Lap", "Trinh", "May", "Tinh", "Dai", "Hoc"
];

const ABBREVIATIONS = ["HCMUT", "UIT", "HUST", "VNU", "SPKT", "CNTT", "K18", "AI", "ML", "IOT"];

function getRandomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

export function generateMessage(difficulty: Difficulty): string {
  let message = "";
  const length = getRandomInt(24, 36);

  switch (difficulty) {
    case 'Easy':
      // Normal English phrases
      while (message.length < length) {
        message += getRandomElement(WORD_POOL) + " ";
      }
      break;

    case 'Medium':
      // Mixed uppercase/lowercase + numbers
      while (message.length < length) {
        let word = getRandomElement([...WORD_POOL, ...VIETNAMESE_WORDS]);
        if (Math.random() > 0.5) word = word.toUpperCase();
        if (Math.random() > 0.7) word = word.replace(/[aeios]/gi, (m) => ({'a':'4', 'e':'3', 'i':'1', 'o':'0', 's':'5'}[m.toLowerCase()] || m));
        message += word + " ";
      }
      break;

    case 'Hard':
      // Abbreviations + punctuation + symbol-heavy
      const hardPool = [...ABBREVIATIONS, ...WORD_POOL, ...VIETNAMESE_WORDS];
      const symbols = ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")", "_", "+", "-", "=", ":", ";", "/", "?", ".", ","];
      while (message.length < length) {
        let word = getRandomElement(hardPool);
        if (Math.random() > 0.3) word = word.toUpperCase();
        if (Math.random() > 0.5) word += getRandomElement(symbols);
        message += word + (Math.random() > 0.8 ? "  " : " ");
      }
      break;

    case 'Extreme':
      // Fast-changing ASCII patterns with difficult visual decoding
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+-=[]{}|;':\",./<>?";
      for (let i = 0; i < length; i++) {
        message += chars.charAt(Math.floor(Math.random() * chars.length));
        if (Math.random() > 0.9) message += " ";
      }
      break;
  }

  return message.trim().slice(0, length);
}
