# SSSFN V2 — Independent Rebuild Specification

สถานะ: เอกสารฐานสำหรับการพัฒนา (ยังไม่ใช่ระบบพร้อมใช้งานจริง)
ฐานอ้างอิง: `main` ของ `Supaqz/SSSFN-V2`
สาขาพัฒนาแยก: `sssfn-v2-independent`

## 1. เป้าหมายและขอบเขต

สร้าง SSSFN V2 ใหม่ทั้งระบบ โดยใช้ระบบเดิมและไฟล์ Excel ที่ผู้ใช้ให้เป็นแหล่งอ้างอิงกติกาธุรกิจและโครงสร้างข้อมูลเท่านั้น ไม่ยกโค้ด GAS/Firebase/Sheets/Drive/Pusher เดิมมาเป็น runtime ของระบบใหม่ และไม่เชื่อมต่อ Production เดิม

ต้องครอบคลุม:
- นักศึกษา, โปรไฟล์, ห้อง, บทบาทและสิทธิ์
- การเงินห้อง, รอบเรียกเก็บ, การชำระ, สลิป, เงินฝากส่วนบุคคล, ประวัติและรายงาน
- ค่าใช้จ่ายกิจกรรมห้องเรียน (Classroom Activity Expense)
- กิจกรรม, ลงทะเบียน, QR, เช็กชื่อ, Geofence
- คะแนน, ประวัติคะแนน, Point Shop และการแจกโดยผู้ดูแล
- คลังเอกสารรายวิชาและการอนุมัติก่อนเผยแพร่
- การแจ้งเตือนในระบบและอีเมล
- Audit Log, การตั้งค่าระบบ, การส่งออก/กู้คืนข้อมูล

## 2. สถาปัตยกรรมเป้าหมาย

- Frontend: React + TypeScript + Vite + Tailwind CSS
- Static hosting: Cloudflare Pages (Free)
- API/Backend: Cloudflare Workers / Pages Functions (Free)
- Canonical relational database: Supabase PostgreSQL (Free)
- Authentication: Supabase Auth; ค่าเริ่มต้นที่เสนอคือ Google OAuth จำกัดโดเมน `@rmuti.ac.th` โดยตรวจสอบฝั่ง server ด้วย
- Realtime: Supabase Realtime พร้อม resync เมื่อ reconnect
- Object storage: Cloudflare R2 (Free allowance), private bucket
- Email delivery: Resend Free ผ่าน Workers; queue, history และ idempotency เก็บใน Supabase
- Source control / CI: GitHub Free

ห้ามใช้ Google Apps Script, Google Sheets, Google Drive, Firebase หรือ Pusher เป็น runtime dependency ของ V2

## 3. Free Tier และค่าใช้จ่าย

ทุกบริการต้องอยู่บน Free Tier/Free allowance เท่านั้น ห้ามเปิด Billing, Paid Plan, Pay-as-you-go หรือบริการคิดเงินโดยอัตโนมัติ ต้องมี resource usage dashboard และแจ้งเตือน 70%, 85%, 95%

เมื่อใกล้หรือถึงโควตา:
- ปิด/จำกัดงานที่ไม่จำเป็นก่อน
- ห้ามลบข้อมูลการเงินหรือสลิปเพื่อคืนพื้นที่
- หยุดรับไฟล์ใหม่เมื่อ R2 เต็ม พร้อมแจ้งผู้ดูแล
- เก็บอีเมลในคิวเมื่อถึงโควตา Resend และส่งต่อเมื่อโควตากลับมา
- แสดงสถานะ degradation อย่างชัดเจน
- ไม่สร้างค่าใช้จ่ายจากการ retry loop หรือ background job

Free Tier ไม่มีทรัพยากรไม่จำกัด และไม่มีการรับประกัน uptime/backup แบบแพ็กเกจเสียเงิน จึงต้องแสดงข้อจำกัดนี้แก่ผู้ดูแล

## 4. สลิปและไฟล์

- เก็บสลิปต้นฉบับใน R2 แบบถาวร ไม่มี lifecycle auto-delete
- Bucket เป็น private; อ่านผ่าน backend authorization และ signed URL อายุสั้น
- เก็บ metadata, checksum/hash, uploader, เวลา, ขนาด, MIME type และสถานะตรวจสอบใน Supabase
- ไฟล์ต้นฉบับ immutable; อัปโหลดซ้ำสร้าง object ใหม่และบันทึกความสัมพันธ์
- สลิปหนึ่งใบเชื่อมกับหลายรอบบิลได้เมื่อเป็นการจ่ายรวม
- มีคิวตรวจสลิปที่จับคู่เจ้าของ/รอบบิลไม่ได้
- การลบโดยผู้มีอำนาจเป็น exceptional action ต้องมีเหตุผล, ผู้อนุมัติคนละคน และ Audit Log
- Permanent retention ไม่เท่ากับ backup: ต้องมี export/replication และขั้นตอน restore แยกต่างหาก โดยห้ามพึ่ง R2 lifecycle deletion

## 5. กติกาการเงิน

- ยอดนักศึกษาและผู้ดูแลต้องคำนวณจาก ledger เดียวกัน
- บันทึกทุกการเปลี่ยนยอด/สถานะพร้อม before/after, actor, operation, source และเวลา
- เงินที่จ่ายเกินหรือฝากเข้าระบบเป็นเงินฝากส่วนบุคคล `dep` ทันที ไม่ใช่เงินกองกลาง จนกว่าจะนำไปหักชำระรอบบิลห้องจริง
- ห้ามนับเงินฝากเป็นเงินกองกลางซ้ำ
- รองรับ `allowPayWithOldDebt`, การหักอัตโนมัติ/ด้วยมือ และสถานะเดิมที่จำเป็น
- ตัวเลือกชำระ: รอบค้างแรก, ชำระทั้งหมดถึงรอบปัจจุบัน, รอบปัจจุบันเท่านั้น; ห้ามเลือกเฉพาะรอบปัจจุบันเมื่อยังมีหนี้เก่าค้าง
- การจ่ายรวมต้องระบุรอบบิลที่ครอบคลุมอย่างชัดเจน
- รองรับการอัปโหลดพร้อมกันเป้าหมาย 20 คำขอ, idempotency และป้องกันรายการซ้ำ
- การแก้ไขยอด/ยกเลิก/คืนเงินต้องผ่าน backend transaction และมี audit

สถานะที่ต้องรองรับตามระบบเดิม ได้แก่ ยังไม่ชำระ, รอตรวจสอบ, รอดำเนินการ, จ่ายแล้ว, จ่ายแล้ว (เงินสด), จ่ายแล้ว (หักเงินฝาก), ค้างชำระ, ค้างชำระ (ผ่อน), ค้างชำระ (หักเงินฝากบางส่วน), ตีกลับ

## 6. Classroom Activity Expense

- แหล่งเงิน = เงินกองกลางห้อง
- คำนวณเฉลี่ยสมาชิกทุกคนในห้อง ณ วันที่จัดกิจกรรม และเก็บจำนวนสมาชิก ณ วันนั้นเป็น snapshot ถาวร
- อนุญาตบันทึกค่าใช้จ่ายที่ทำให้ยอดกองกลางติดลบได้ แต่ต้องแจ้งเตือน
- ผู้อนุมัติต้องไม่ใช่ผู้บันทึก
- รายการรออนุมัติ/ถูกปฏิเสธไม่เปลี่ยนยอดกองกลาง
- นักศึกษาเห็นยอดรวมกิจกรรมและยอดส่วนตัว
- แยกหน้าประวัติค่าใช้จ่ายออกจากหน้ายอดเงิน
- ยอดคงเหลือรายเดือนใช้หลักยกยอด
- โมดูลนี้แสดงผลและทำบัญชีค่าใช้จ่ายกิจกรรม โดยไม่เปลี่ยนยอดเงินฝากส่วนตัวของนักศึกษา

## 7. กิจกรรม, QR และ Geofence

- สถานะอนุมัติ, การแสดงกิจกรรม, การเปิดลงทะเบียน และการเปิดรอบเช็กชื่อเป็นคนละสถานะ
- กิจกรรมที่อนุมัติแล้วยังไม่แสดงต่อผู้ใช้จนกว่าผู้ดูแลสั่งแสดง
- รอบลงทะเบียนที่ปิดแล้วไม่แสดงในรายการ QR
- เช็กชื่อด้วยตนเองต้องได้รับสิทธิ์ตำแหน่งและผ่าน Geofence
- QR นักศึกษาหมุนเวียนทุก 30–60 วินาทีและลงลายเซ็นจาก server
- หน้า Scan นักศึกษาใช้ QR/Barcode บัตรนักศึกษา ไม่ใช่ QR กิจกรรม และต้องแสดงข้อมูลก่อนยืนยัน
- Auto-Confirm เป็นการตั้งค่าแยกตาม flow
- QR ต้องผูกกับ activity/round ที่ถูกต้องและตรวจสอบ signature ฝั่ง server

## 8. คะแนนและ Point Shop

- สินค้าดิจิทัล
- การหักคะแนนแบบ hold/reserve ก่อนยืนยัน
- ผู้จัดการร้าน: Leader, Deputy, Treasurer ตามสิทธิ์ที่กำหนด
- สถานะยกเลิกคำขอโดยนักศึกษา: student_pending
- ผู้ดูแลสามารถแจกสิทธิ์/รางวัลโดยตรงได้โดยไม่ต้องให้ผู้เรียนแลกโค้ด
- ทุกการเปลี่ยนคะแนนต้องลง ledger และ audit

## 9. คลังเอกสาร

- นักศึกษาทุกคนเห็นเอกสารที่เผยแพร่แล้วทุกวิชา
- ไฟล์ที่นักศึกษาหรือผู้ดูแลอัปโหลดต้องผ่านการอนุมัติก่อนเผยแพร่
- ผู้อนุมัติ: Leader/Deputy เท่านั้น
- จำกัดไฟล์ 100 MB โดยต้องคำนึงถึงโควตา R2 Free
- เก็บไฟล์ใน private R2 โดยจัด object key ตามรายวิชา/ภาคเรียน
- รองรับ preview/download อย่างปลอดภัย รวมถึงไฟล์ PPT เก่า
- เรียงตามวันที่ใหม่หรือค่าที่ผู้ดูแลเลือก; filter วิชา/ผู้สอน/ภาคเรียน
- Audit UI จำกัดเฉพาะผู้มีสิทธิ์ แต่ audit data ต้องเก็บ

## 10. Roles และความปลอดภัย

รองรับ Leader, Deputy, Treasurer, Activity Manager, Document Manager, Student และ Auditor รวมถึงบัญชีที่มีหลายบทบาท
- RBAC และ granular permissions
- ตรวจสิทธิ์ทุก mutation ที่ backend; การซ่อนปุ่มใน frontend ไม่ใช่ security control
- RLS สำหรับตารางที่ client เข้าถึง
- ผู้บันทึกและผู้อนุมัติรายการควบคุมต้องเป็นคนละคน
- secrets อยู่ใน Cloudflare secrets/Supabase secrets เท่านั้น ไม่ใส่ใน source หรือ browser bundle
- ห้ามนำ credentials, OAuth client secrets, Script Properties หรือ token จาก Production เดิมมาใช้

## 11. Realtime และความถูกต้องของข้อมูล

- บันทึกสำเร็จก่อนส่ง realtime event เสมอ
- ใช้ transaction, idempotency key และ optimistic concurrency/version check
- เมื่อ conflict ให้ reject และให้ผู้ใช้โหลดข้อมูลล่าสุด ไม่เขียนทับเงียบ ๆ
- reconnect แล้ว resync จาก canonical database
- partial updates ต้องไม่ทำให้ยอดรวมคลาดเคลื่อน
- background jobs มี retry แบบจำกัด, exponential backoff และ dead-letter/error state

## 12. Email / Resend

- Resend เป็นผู้ให้บริการส่งอีเมลเท่านั้น
- Supabase เก็บ queue, template metadata, delivery history; Workers ควบคุม dispatch
- รองรับเตือนบิลก่อนครบกำหนดและค้างชำระ, ผลตรวจสลิป, ผลชำระเงิน, กิจกรรม, การอนุมัติเอกสาร และงานค้างผู้ดูแล
- ใช้ idempotency, rate limit, retry แบบจำกัด และ Resend webhook สำหรับสถานะ delivery
- ต้องตั้งค่า verified sending domain และเก็บ API key เป็น Worker secret
- เมื่อ Free quota เต็มให้พักคิว ไม่เปลี่ยนแพ็กเกจเอง

## 13. Backup / Recovery

- ฐานข้อมูล: export แบบกำหนดรอบไปยังไฟล์ที่เข้ารหัสและเก็บนอกฐานข้อมูลหลัก โดยใช้พื้นที่ฟรีที่ผู้ใช้ควบคุม
- R2: สำรอง object และ manifest/hash แยกจาก bucket หลัก; ไม่ถือว่า retention คือ backup
- มี restore runbook และทดสอบ restore เป็นระยะ
- บันทึกเวลา backup ล่าสุด, ผลสำเร็จ/ล้มเหลว และความครบถ้วนของ checksum
- ห้ามอ้างว่ามี automatic backup ของ Supabase Free หากไม่ได้ตั้งระบบเสริมและทดสอบจริง

## 14. แผนพัฒนา

พัฒนาแบบ staged แต่ขอบเขตสุดท้ายครอบคลุมทุกโมดูล:
1. Foundation: app shell, routing, design system, auth, roles, environment isolation, CI
2. Data foundation: schema, RLS, audit, seed/test data, import validation
3. Finance ledger, bills, payments, deposits, slip intake/review, email queue
4. Activities, QR, geofence, attendance
5. Classroom Activity Expense
6. Points, Point Shop
7. Course document library
8. Admin reports, notifications, resource usage, backup/restore
9. Integration, security, accessibility, responsive and regression testing

## 15. ข้อจำกัดและค่าเริ่มต้นที่ใช้ระหว่างพัฒนา

- เริ่มจากฐานข้อมูลใหม่และข้อมูลทดสอบเท่านั้น
- ไฟล์ Excel ที่ผู้ใช้ส่งเป็นแหล่งอ้างอิงสำหรับ mapping; ต้องตรวจหัวคอลัมน์/สูตร/ชนิดข้อมูลและทำ dry-run ก่อน import จริง
- ค่าเริ่มต้นที่เสนอเพื่อไม่ให้การพัฒนาหยุด: hosting Cloudflare Pages + Workers, Google OAuth จำกัด @rmuti.ac.th, ทุกโมดูลตามขอบเขตด้านบน และนำเข้าข้อมูลจริงหลังผู้ใช้ตรวจผล dry-run
- ต้องมี Supabase project, Cloudflare account/R2 bucket และ Resend verified domain/API key ที่แยกจาก Production ก่อนเปิด integration จริง
- ไม่ Deploy, ไม่เปลี่ยน DNS/OAuth, ไม่ตั้ง secrets และไม่ทำ Production cutover จากการแก้ repository เพียงอย่างเดียว
- สถานะพร้อมทดสอบต้องผ่าน build, automated tests, migrations, RLS tests, API tests และ smoke tests ก่อนส่งให้ผู้ใช้
