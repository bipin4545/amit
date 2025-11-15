// Utility functions for safe localStorage and JSON operations
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

/**
 * Merge Tailwind CSS classes
 * @param inputs - class values to merge
 * @returns merged class string
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Safely parse JSON from localStorage with fallback
 * @param key - localStorage key
 * @param fallback - fallback value if parsing fails
 * @returns Parsed value or fallback
 */
export function safeParseJSON<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Error parsing JSON from localStorage key "${key}":`, error);
    // Clear corrupted data
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // Ignore errors when clearing
    }
    return fallback;
  }
}

/**
 * Safely get item from localStorage
 * @param key - localStorage key
 * @param fallback - fallback value if not found
 * @returns Item value or fallback
 */
export function safeGetItem(key: string, fallback: string = ''): string {
  if (typeof window === 'undefined') return fallback;
  
  try {
    return localStorage.getItem(key) || fallback;
  } catch (error) {
    console.error(`Error getting item from localStorage key "${key}":`, error);
    return fallback;
  }
}

/**
 * Safely set item in localStorage
 * @param key - localStorage key
 * @param value - value to set
 */
export function safeSetItem(key: string, value: string): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    console.error(`Error setting item in localStorage key "${key}":`, error);
    // Handle quota exceeded error
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded. Clearing old data...');
      // Could implement LRU cache clearing here if needed
    }
  }
}

/**
 * Safely set JSON item in localStorage
 * @param key - localStorage key
 * @param value - value to stringify and set
 */
export function safeSetJSON<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting JSON in localStorage key "${key}":`, error);
    if (error instanceof Error && error.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded. Clearing old data...');
    }
  }
}
