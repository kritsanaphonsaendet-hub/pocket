# Pocket — แอปบันทึกรายรับ–รายจ่าย

เว็บแอปตัวอย่างสำหรับงานรายวิชา พัฒนาโดย HTML, CSS, JavaScript, Supabase และ GitHub Pages

## วิธีเริ่มต้น

1. สร้างโปรเจกต์ Supabase เลือก Region Singapore
2. เข้า SQL Editor แล้วเปิดไฟล์ `schema.sql` คัดลอกทั้งหมดไปรัน
3. ไปที่ Project Settings → API
4. คัดลอก Project URL และ anon/public key (หรือ publishable key)
5. เปิด `js/supabase.js` แล้วแทนค่าตัวอย่างด้วย URL และ key ของโปรเจกต์
6. เปิด `index.html` ด้วย Live Server ใน VS Code เพื่อทดสอบ

> ห้ามใช้ service_role หรือ secret key ในเว็บไซต์เด็ดขาด

## ตารางฐานข้อมูล

- `profiles` ข้อมูลสมาชิก
- `categories` หมวดหมู่รายรับ/รายจ่าย
- `transactions` รายการธุรกรรม
- `budgets` งบประมาณรายเดือน

## เผยแพร่ GitHub Pages

1. สร้าง Repository แบบ Public
2. อัปโหลดไฟล์ทั้งหมดไป branch `main`
3. เข้า Settings → Pages
4. ใน Build and deployment เลือก Deploy from a branch
5. เลือก branch `main` และ folder `/ (root)` แล้ว Save
6. รอให้ GitHub แสดง URL เว็บไซต์

## คำเตือนเรื่องความปลอดภัย

นโยบาย RLS ใน `schema.sql` ตั้งใจเปิดสิทธิ์ anon สำหรับการสาธิตในชั้นเรียน เพื่อให้เว็บ static บน GitHub Pages ทดลอง CRUD ได้ทันที ผู้เข้าชมเว็บไซต์จะสามารถอ่าน/เพิ่ม/แก้ไข/ลบข้อมูลร่วมกันได้ จึงควรใช้เฉพาะข้อมูลสมมติ ห้ามใส่ข้อมูลการเงินจริงหรือข้อมูลส่วนบุคคล หากนำไปใช้จริงต้องเพิ่มระบบ Supabase Auth และเปลี่ยน RLS ให้ผู้ใช้เข้าถึงเฉพาะข้อมูลของตนเอง
