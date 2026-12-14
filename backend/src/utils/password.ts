import { randomInt } from "node:crypto";

// Letters and digits that are easy to read (no 0/O or 1/l/I).
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnopqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "!@#$%&*?-_+=";
const ALL = UPPER + LOWER + DIGITS + SYMBOLS;

function pick(characters: string): string {
  return characters.charAt(randomInt(characters.length));
}

// Makes a random password of 16 characters. It always has an uppercase letter,
// a lowercase letter, a digit and a symbol. It uses the secure random generator.
export function generateTemporaryPassword(length = 16): string {
  const characters = [pick(UPPER), pick(LOWER), pick(DIGITS), pick(SYMBOLS)];
  while (characters.length < length) {
    characters.push(pick(ALL));
  }

  // Shuffle, so the first 4 characters are not always the same kinds.
  for (let i = characters.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const temp = characters[i];
    characters[i] = characters[j];
    characters[j] = temp;
  }

  return characters.join("");
}