"use client";
import { useState } from "react";
import { MapPin, Plus, Pencil, Trash2, Star, UserRound } from "lucide-react";
import { useStore } from "@/commerce/store-provider";
import { t } from "@/lib/i18n";
import type { DemoProfile, DemoAddress } from "./demo-profile";

type SettingsProps = { profile: DemoProfile; save: (p: DemoProfile) => boolean };
export function ProfileSettings({ profile, save }: SettingsProps) {
  const { lang, phone, notify } = useStore();
  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [error, setError] = useState(false);
  return <form className="form-panel account-editor" onSubmit={(event) => {
    event.preventDefault();
    const ok = save({ ...profile, name, email });
    setError(!ok);
    if (ok) notify({ title: t(lang, "اطلاعات نمونه ذخیره شد", "Sample profile saved") });
  }}>
    <h2><UserRound size={22}/>{t(lang, "اطلاعات حساب", "Account information")}</h2>
    <p className="muted">{t(lang, "از اطلاعات واقعی استفاده نکنید. این حساب صرفاً برای آزمایش است.", "Use sample details only. This account is for testing.")}</p>
    <label>{t(lang, "نام نمونه", "Sample name")}<input value={name} maxLength={100} onChange={(e) => setName(e.target.value)}/></label>
    <label>{t(lang, "ایمیل نمونه (اختیاری)", "Sample email (optional)")}<input dir="ltr" type="email" value={email} maxLength={200} onChange={(e) => setEmail(e.target.value)}/></label>
    <label>{t(lang, "شماره موبایل نمونه", "Sample mobile")}<input type="tel" value={phone} dir="ltr" readOnly/></label>
    <small>{t(lang, "برای تغییر شماره، از حساب خارج شوید و با شماره نمونه دیگر وارد شوید.", "To change your number, sign out and use another sample number.")}</small>
    {error && <p role="alert">{t(lang, "اطلاعات را بررسی کنید.", "Check your details.")}</p>}
    <button className="button" type="submit">{t(lang, "ذخیره اطلاعات", "Save details")}</button>
  </form>;
}
export function AddressSettings({ profile, save }: SettingsProps) {
  const { lang, notify } = useStore();
  const [editing, setEditing] = useState<string | null>(null);
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState(false);
  const open = (item?: DemoAddress) => {
    setEditing(item?.id ?? "");
    setLabel(item?.label ?? "");
    setAddress(item?.address ?? "");
    setError(false);
  };
  const update = (next: DemoProfile, title: string) => {
    if (!save(next)) { setError(true); return false; }
    notify({ title }); return true;
  };
  return <section className="account-section">
    <div className="section-heading"><h2>{t(lang, "آدرس‌های من", "My addresses")}</h2>
      <button type="button" className="button" disabled={profile.addresses.length >= 10 || editing !== null}
        onClick={() => open()}><Plus size={18}/>{t(lang, "افزودن آدرس", "Add address")}</button></div>
    <p className="muted">{t(lang, "فقط نشانی ساختگی وارد کنید؛ حداکثر ۱۰ نشانی.", "Enter fictional addresses only; up to 10.")}</p>
    {!profile.addresses.length && editing === null && <div className="account-empty"><MapPin size={36}/><h3>{t(lang, "آدرسی ثبت نشده", "No saved addresses")}</h3></div>}
    {editing !== null && <form className="form-panel" onSubmit={(event) => {
      event.preventDefault();
      const item = { id: editing || Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2,"0")).join(""), label, address };
      const addresses = editing ? profile.addresses.map((a) => a.id === editing ? item : a) : [...profile.addresses,item];
      if (update({ ...profile, addresses, primaryAddress: profile.primaryAddress || item.id },
        t(lang, "آدرس نمونه ذخیره شد", "Sample address saved"))) setEditing(null);
    }}>
      <label>{t(lang, "عنوان آدرس", "Address label")}<input value={label} onChange={(e) => setLabel(e.target.value)} required maxLength={50}/></label>
      <label>{t(lang, "نشانی نمونه", "Sample address")}<textarea value={address} onChange={(e) => setAddress(e.target.value)} required minLength={5} maxLength={500}/></label>
      {error && <p role="alert">{t(lang, "عنوان و نشانی را بررسی کنید.", "Check the label and address.")}</p>}
      <div className="account-actions"><button className="button" type="submit">{t(lang, "ذخیره آدرس", "Save address")}</button>
        <button type="button" className="secondary-button" onClick={() => setEditing(null)}>{t(lang, "انصراف", "Cancel")}</button></div>
    </form>}
    <div className="address-grid">{profile.addresses.map((a) => <article key={a.id} className="form-panel address-card">
      <div className="section-heading"><h3><MapPin size={20}/>{a.label}</h3>{profile.primaryAddress === a.id && <span className="order-status">{t(lang, "پیش‌فرض", "Default")}</span>}</div>
      <p>{a.address}</p>
      <div className="account-actions">
        <button className="secondary-button" onClick={() => open(a)} type="button"><Pencil size={17}/>{t(lang, "ویرایش", "Edit")}</button>
        {profile.primaryAddress !== a.id && <button className="secondary-button" type="button" onClick={() => update({ ...profile, primaryAddress: a.id }, t(lang, "آدرس پیش‌فرض تغییر کرد", "Default address updated"))}><Star size={17}/>{t(lang, "پیش‌فرض", "Set default")}</button>}
        <button className="secondary-button danger-link" type="button" onClick={() => {
          if (!window.confirm(t(lang, "این آدرس نمونه حذف شود؟", "Remove this sample address?"))) return;
          if (update({ ...profile, addresses: profile.addresses.filter((item) => item.id !== a.id) }, t(lang, "آدرس حذف شد", "Address removed")) && editing === a.id) setEditing(null);
        }}><Trash2 size={17}/>{t(lang, "حذف", "Remove")}</button>
      </div>
    </article>)}</div>
  </section>;
}
