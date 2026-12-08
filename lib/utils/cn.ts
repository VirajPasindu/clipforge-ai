import clsx, { type ClassValue } from "clsx";

/** Merge conditional class names. Kept tiny on purpose — no extra dependency. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
