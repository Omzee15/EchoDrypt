// Steganography utility functions for encoding and decoding messages in images

export type SteganographyMethod = 'lsb' | 'lsb-rgb' | 'alpha' | 'bit-pattern';

export interface MethodInfo {
  id: SteganographyMethod;
  name: string;
  description: string;
  requiresAlpha: boolean;
}

export const METHODS: MethodInfo[] = [
  {
    id: 'lsb',
    name: 'LSB (Least Significant Bit)',
    description: 'Hides data in the least significant bit of the red channel. Most common technique.',
    requiresAlpha: false,
  },
  {
    id: 'lsb-rgb',
    name: 'LSB RGB',
    description: 'Uses all three color channels (R, G, B) for higher capacity.',
    requiresAlpha: false,
  },
  {
    id: 'alpha',
    name: 'Alpha Channel',
    description: 'Hides data in the alpha (transparency) channel. Best for PNG images.',
    requiresAlpha: true,
  },
  {
    id: 'bit-pattern',
    name: 'Bit Pattern',
    description: 'Uses alternating bit positions across pixels for better distribution.',
    requiresAlpha: false,
  },
];

// Convert string to binary representation
function stringToBinary(str: string): string {
  let binary = '';
  for (let i = 0; i < str.length; i++) {
    const charCode = str.charCodeAt(i);
    binary += charCode.toString(2).padStart(8, '0');
  }
  return binary;
}

// Convert binary to string
function binaryToString(binary: string): string {
  let str = '';
  for (let i = 0; i < binary.length; i += 8) {
    const byte = binary.substring(i, i + 8);
    if (byte.length === 8) {
      const charCode = parseInt(byte, 2);
      if (charCode === 0) break; // End of message
      str += String.fromCharCode(charCode);
    }
  }
  return str;
}

// Delimiter to mark end of message
const DELIMITER = '\0\0\0';

// LSB Encoding - hides in red channel only
export function encodeLSB(imageData: ImageData, message: string): ImageData {
  const data = new Uint8ClampedArray(imageData.data);
  const fullMessage = message + DELIMITER;
  const binary = stringToBinary(fullMessage);
  
  let binaryIndex = 0;
  
  for (let i = 0; i < data.length && binaryIndex < binary.length; i += 4) {
    // Modify red channel LSB
    const bit = parseInt(binary[binaryIndex], 10);
    data[i] = (data[i] & 0xFE) | bit;
    binaryIndex++;
  }
  
  return new ImageData(data, imageData.width, imageData.height);
}

// LSB Decoding
export function decodeLSB(imageData: ImageData): string {
  const data = imageData.data;
  let binary = '';
  
  for (let i = 0; i < data.length; i += 4) {
    binary += (data[i] & 1).toString();
  }
  
  const result = binaryToString(binary);
  const delimiterIndex = result.indexOf('\0\0\0');
  return delimiterIndex !== -1 ? result.substring(0, delimiterIndex) : result;
}

// LSB RGB Encoding - uses all color channels
export function encodeLSBRGB(imageData: ImageData, message: string): ImageData {
  const data = new Uint8ClampedArray(imageData.data);
  const fullMessage = message + DELIMITER;
  const binary = stringToBinary(fullMessage);
  
  let binaryIndex = 0;
  
  for (let i = 0; i < data.length && binaryIndex < binary.length; i++) {
    // Skip alpha channel
    if ((i + 1) % 4 === 0) continue;
    
    const bit = parseInt(binary[binaryIndex], 10);
    data[i] = (data[i] & 0xFE) | bit;
    binaryIndex++;
  }
  
  return new ImageData(data, imageData.width, imageData.height);
}

// LSB RGB Decoding
export function decodeLSBRGB(imageData: ImageData): string {
  const data = imageData.data;
  let binary = '';
  
  for (let i = 0; i < data.length; i++) {
    // Skip alpha channel
    if ((i + 1) % 4 === 0) continue;
    binary += (data[i] & 1).toString();
  }
  
  const result = binaryToString(binary);
  const delimiterIndex = result.indexOf('\0\0\0');
  return delimiterIndex !== -1 ? result.substring(0, delimiterIndex) : result;
}

// Alpha Channel Encoding
export function encodeAlpha(imageData: ImageData, message: string): ImageData {
  const data = new Uint8ClampedArray(imageData.data);
  const fullMessage = message + DELIMITER;
  const binary = stringToBinary(fullMessage);
  
  let binaryIndex = 0;
  
  for (let i = 3; i < data.length && binaryIndex < binary.length; i += 4) {
    // Ensure alpha is high enough to be visible
    if (data[i] < 255) {
      data[i] = 255;
    }
    
    // Use lower 2 bits of alpha
    const bits = binary.substring(binaryIndex, binaryIndex + 2).padEnd(2, '0');
    const value = parseInt(bits, 2);
    data[i] = (data[i] & 0xFC) | value;
    binaryIndex += 2;
  }
  
  return new ImageData(data, imageData.width, imageData.height);
}

// Alpha Channel Decoding
export function decodeAlpha(imageData: ImageData): string {
  const data = imageData.data;
  let binary = '';
  
  for (let i = 3; i < data.length; i += 4) {
    const bits = (data[i] & 3).toString(2).padStart(2, '0');
    binary += bits;
  }
  
  const result = binaryToString(binary);
  const delimiterIndex = result.indexOf('\0\0\0');
  return delimiterIndex !== -1 ? result.substring(0, delimiterIndex) : result;
}

// Bit Pattern Encoding - alternating pattern
export function encodeBitPattern(imageData: ImageData, message: string): ImageData {
  const data = new Uint8ClampedArray(imageData.data);
  const fullMessage = message + DELIMITER;
  const binary = stringToBinary(fullMessage);
  
  let binaryIndex = 0;
  let channelIndex = 0; // 0=R, 1=G, 2=B
  
  for (let pixel = 0; pixel < data.length / 4 && binaryIndex < binary.length; pixel++) {
    const i = pixel * 4 + channelIndex;
    const bit = parseInt(binary[binaryIndex], 10);
    data[i] = (data[i] & 0xFE) | bit;
    
    binaryIndex++;
    channelIndex = (channelIndex + 1) % 3; // Cycle through R, G, B
  }
  
  return new ImageData(data, imageData.width, imageData.height);
}

// Bit Pattern Decoding
export function decodeBitPattern(imageData: ImageData): string {
  const data = imageData.data;
  let binary = '';
  let channelIndex = 0;
  
  for (let pixel = 0; pixel < data.length / 4; pixel++) {
    const i = pixel * 4 + channelIndex;
    binary += (data[i] & 1).toString();
    channelIndex = (channelIndex + 1) % 3;
  }
  
  const result = binaryToString(binary);
  const delimiterIndex = result.indexOf('\0\0\0');
  return delimiterIndex !== -1 ? result.substring(0, delimiterIndex) : result;
}

// Main encode function
export function encodeMessage(
  imageData: ImageData,
  message: string,
  method: SteganographyMethod
): ImageData {
  switch (method) {
    case 'lsb':
      return encodeLSB(imageData, message);
    case 'lsb-rgb':
      return encodeLSBRGB(imageData, message);
    case 'alpha':
      return encodeAlpha(imageData, message);
    case 'bit-pattern':
      return encodeBitPattern(imageData, message);
    default:
      throw new Error(`Unknown method: ${method}`);
  }
}

// Main decode function for a single method
export function decodeMessage(
  imageData: ImageData,
  method: SteganographyMethod
): string {
  try {
    switch (method) {
      case 'lsb':
        return decodeLSB(imageData);
      case 'lsb-rgb':
        return decodeLSBRGB(imageData);
      case 'alpha':
        return decodeAlpha(imageData);
      case 'bit-pattern':
        return decodeBitPattern(imageData);
      default:
        throw new Error(`Unknown method: ${method}`);
    }
  } catch {
    return '';
  }
}

// Decode using all methods
export function decodeAllMethods(imageData: ImageData): Record<SteganographyMethod, string> {
  return {
    'lsb': decodeMessage(imageData, 'lsb'),
    'lsb-rgb': decodeMessage(imageData, 'lsb-rgb'),
    'alpha': decodeMessage(imageData, 'alpha'),
    'bit-pattern': decodeMessage(imageData, 'bit-pattern'),
  };
}

// Calculate maximum message capacity for an image
export function calculateCapacity(
  width: number,
  height: number,
  method: SteganographyMethod
): number {
  const totalPixels = width * height;
  
  switch (method) {
    case 'lsb':
      return Math.floor(totalPixels / 8); // 1 bit per pixel
    case 'lsb-rgb':
      return Math.floor((totalPixels * 3) / 8); // 3 bits per pixel
    case 'alpha':
      return Math.floor((totalPixels * 2) / 8); // 2 bits per pixel
    case 'bit-pattern':
      return Math.floor(totalPixels / 8); // 1 bit per pixel
    default:
      return 0;
  }
}

// Check if a result looks like valid text (not garbage)
export function isValidResult(text: string): boolean {
  if (!text || text.length === 0) return false;
  
  // Check if most characters are printable ASCII
  let printableCount = 0;
  for (let i = 0; i < Math.min(text.length, 100); i++) {
    const code = text.charCodeAt(i);
    if (code >= 32 && code <= 126) {
      printableCount++;
    }
  }
  
  const ratio = printableCount / Math.min(text.length, 100);
  return ratio > 0.7; // At least 70% printable characters
}
