// Customer numbers typed by the agent (kept in this browser). A number from the backend (`ph`) always wins.
import { useEffect, useState } from 'react';

const KEY = 'og_lead_numbers';
const EVT = 'og-numbers';
export const readNumbers = (): Record<string, string> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, string>; } catch { return {}; } };
export const savedNumber = (name: string): string => readNumbers()[name] || '';
export const saveNumber = (name: string, n: string): void => {
  try { const m = readNumbers(); m[name] = n; localStorage.setItem(KEY, JSON.stringify(m)); window.dispatchEvent(new Event(EVT)); } catch { /* ignore */ }
};
/** Returns a lookup: number for a lead name (backend `ph` first, then saved), or 'NA'. Re-renders when a number is saved. */
export function useNumberOf(): (name: string, ph?: string) => string {
  const [m, setM] = useState(readNumbers);
  useEffect(() => { const f = () => setM(readNumbers()); window.addEventListener(EVT, f); return () => window.removeEventListener(EVT, f); }, []);
  return (name, ph) => ph || m[name] || 'NA';
}
