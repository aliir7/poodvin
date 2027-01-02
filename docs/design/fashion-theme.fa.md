# دموی Fashion — Burgundy Couture / 1.1.0
تم مستقل با انتخاب در زمان ساخت. رنگ‌های مصوب Cream #F7F0E5، Burgundy #761F35، Champagne #B99573، Sand #E8D9CC و Ink #241C1E. تم تیره با سطح بورگاندی، متن کرم و ترجیح ذخیره‌شده مستقل.
 
- UI: هدر و فوتر، اسلایدر سه کالکشن با دکمه/لمس، قاب و لبه نامتقارن CSS، ناوبری موبایل چهار گزینه‌ای، کاتالوگ و فیلتر، گالری و رنگ/سایز و راهنمای سایز.
- تصاویر اختصاصی تولیدشده با هوش مصنوعی برای همین دمو؛ مدل‌ها و محصولات فرضی، بدون برند خارجی. تصاویر نمونه جزئیات پارچه و رنگ‌های جایگزین را در حد نمایش دمو نشان می‌دهند، نه مستندات واقعی محصول. پیش از فروش تجاری بازبینی حقوق دارایی‌ها و تصاویر دقیق هر رنگ لازم است.
- آداپتور Demo داده جدا؛ APIهای مشترک REST و Woo حفظ شده‌اند. قرارداد Variant دارای size/color/image اختیاری و Product دارای gallery/material اختیاری است. REST می‌تواند این فیلدها را ارائه کند؛ Woo در صورت نبود نگاشت ساختاری همچنان برچسب نسخه را نمایش می‌دهد.
- کدهای OTP، پرداخت و تماس آزمایشی؛ سفارش‌ها و سبد در مرورگر، هیچ پرداخت واقعی.
- کلیدهای Gaming بدون تغییر؛ Fashion پسوند :fashion دارد.
- Service Worker فقط سند عمومی Offline را کش می‌کند (نه سفارش و اطلاعات حساب).
 
## اجرا
```bash
npm ci
POODVIN_THEME=fashion npm run dev
POODVIN_THEME=fashion npm run build
POODVIN_THEME=fashion npm start
POODVIN_THEME=fashion npm run build:static
python3 tests/fixtures/serve-static.py
```
برای Gaming مقدار gaming یا پیش‌فرض را استفاده کنید. در Docker مقدار POODVIN_THEME در build-arg یا فایل .env.production.local مجاز است.
 
## تست
```bash
npm run typecheck
npm test
POODVIN_THEME=fashion npm run build
CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e -- e2e/fashion.spec.ts
POODVIN_THEME=gaming npm run build
CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e
```
