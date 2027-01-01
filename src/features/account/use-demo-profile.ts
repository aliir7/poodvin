"use client";
import { useEffect, useState } from "react";
import { emptyProfile, profileKey, restoreProfile, validateProfile, type DemoProfile } from "./demo-profile";

export function useDemoProfile(phone: string, enabled: boolean) {
  const active = enabled && Boolean(phone);
  const [loaded, setLoaded] = useState<{ phone: string; value: DemoProfile; temporary: boolean }>();
  useEffect(() => {
    if (!active) { setLoaded(undefined); return; }
    try { setLoaded({ phone, value: restoreProfile(localStorage.getItem(profileKey(phone))), temporary: false }); }
    catch { setLoaded({ phone, value: emptyProfile, temporary: true }); }
  }, [phone, active]);
  const current = active && loaded?.phone === phone ? loaded : undefined;
  const save = (value: DemoProfile) => {
    if (!current) return false;
    const parsed = validateProfile(value);
    if (!parsed) return false;
    let temporary = current.temporary;
    try { localStorage.setItem(profileKey(phone), JSON.stringify(parsed)); }
    catch { temporary = true; }
    setLoaded({ phone, value: parsed, temporary });
    return true;
  };
  return { profile: current?.value ?? emptyProfile, ready: Boolean(current), temporary: Boolean(current?.temporary), save };
}
