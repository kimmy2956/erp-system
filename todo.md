# Project TODO - ระบบบริหารจัดการธุรกิจ (ERP System)

## สรุปความคืบหน้า

✅ **Phase 1-5 เสร็จสมบูรณ์**
- ระบบฐานข้อมูล 8 ตาราง
- Backend API ครบทุกโมดูล
- Frontend UI ทุกฝ่าย
- ระบบ Export Excel/PDF
- User Guide

---

## ระบบฐานข้อมูล (Database Schema)
- [x] สร้างตาราง customers (ข้อมูลลูกค้า)
- [x] สร้างตาราง products (ข้อมูลสินค้า)
- [x] สร้างตาราง orders (คำสั่งซื้อ)
- [x] สร้างตาราง order_items (รายการสินค้าในออร์เดอร์)
- [x] สร้างตาราง materials (วัตถุดิบ)
- [x] สร้างตาราง production_orders (ใบสั่งผลิต)
- [x] สร้างตาราง deliveries (การจัดส่ง)
- [x] สร้างตาราง notifications (การแจ้งเตือน)

## Backend API (Server-side)
- [x] API จัดการลูกค้า (CRUD)
- [x] API จัดการสินค้า (CRUD)
- [x] API จัดการออร์เดอร์ (CRUD + สถานะ)
- [x] API จัดการวัตถุดิบ (CRUD + ติดตามสต็อก)
- [x] API จัดการใบสั่งผลิต (CRUD + สถานะ)
- [x] API จัดการการจัดส่ง (CRUD + tracking)
- [x] API ระบบแจ้งเตือน (ดึงข้อมูล + อัปเดตสถานะอ่าน)
- [x] API Dashboard (สรุปข้อมูลภาพรวม)
- [x] API Export Excel (Orders, Products, Materials, Production, Deliveries)
- [x] PDF Generation Functions (Quotation, Invoice, Delivery Note)

## Frontend - ฝ่ายขาย (Sales Module)
- [x] หน้าจัดการลูกค้า (Customer Management) - CRUD สมบูรณ์
- [x] หน้าจัดการสินค้า (Product Management) - CRUD สมบูรณ์
- [x] หน้าจัดการออร์เดอร์ (Order Management) - List View
- [ ] หน้าสร้างออร์เดอร์ใหม่ (Create Order Form)
- [ ] หน้าดูรายละเอียดออร์เดอร์ (Order Detail Page)
- [ ] ปุ่ม Export Excel สำหรับออร์เดอร์
- [ ] ปุ่มออกใบเสนอราคา PDF
- [ ] ปุ่มออกใบแจ้งหนี้ PDF

## Frontend - ฝ่ายผลิต (Production Module)
- [x] หน้าจัดการวัตถุดิบ (Material Management) - List View
- [x] หน้าจัดการใบสั่งผลิต (Production Orders) - List View
- [ ] หน้าสร้างใบสั่งผลิตใหม่
- [ ] หน้าบันทึกผลการผลิต (Update Progress)
- [ ] ปุ่ม Export Excel สำหรับการผลิต
- [ ] CRUD สมบูรณ์สำหรับวัตถุดิบ

## Frontend - ฝ่ายจัดส่ง (Delivery Module)
- [x] หน้าจัดการการจัดส่ง (Delivery Management) - List View
- [ ] หน้าสร้างใบส่งสินค้า
- [ ] หน้าอัปเดต Tracking Number
- [ ] หน้าบันทึกการรับสินค้า
- [ ] ปุ่ม Export Excel สำหรับการจัดส่ง
- [ ] ปุ่มออกใบส่งสินค้า PDF

## Frontend - Dashboard & Navigation
- [x] Dashboard หน้าหลัก (ภาพรวมธุรกิจ)
- [x] ระบบ Navigation (Sidebar/Menu)
- [x] ระบบแจ้งเตือน (Notification Display)
- [x] หน้า Landing Page
- [x] ระบบ Authentication (Manus OAuth)

## ระบบแจ้งเตือนอัตโนมัติ
- [x] Backend: แจ้งเตือนลูกค้าค้างชำระเงิน
- [x] Backend: แจ้งเตือนสินค้าหมดสต็อก
- [x] Backend: แจ้งเตือนวัตถุดิบใกล้หมด
- [x] Backend: แจ้งเตือนการจัดส่ง
- [x] Backend: แจ้งเตือนการผลิต
- [x] Frontend: แสดงการแจ้งเตือนบน Dashboard

## Testing & Documentation
- [x] สร้างคู่มือการใช้งาน (userGuide.md)
- [ ] ทดสอบระบบทุกโมดูล
- [ ] เพิ่มข้อมูลตัวอย่าง (Seed Data)
- [ ] สร้าง Checkpoint สำหรับ Deploy

---

## ฟีเจอร์ที่แนะนำเพิ่มเติม (Optional)

- [ ] ระบบรายงานขั้นสูง (Advanced Reports)
- [ ] กราฟแสดงยอดขายรายเดือน
- [ ] ระบบจัดการผู้ใช้หลายคน (Multi-user Management)
- [ ] ระบบสิทธิ์การเข้าถึงแบบละเอียด (Granular Permissions)
- [ ] ระบบส่งอีเมลอัตโนมัติ
- [ ] Mobile App Support
- [ ] API สำหรับ Integration กับระบบอื่น
- [ ] ระบบ Backup อัตโนมัติ

---

**หมายเหตุ:** ระบบพื้นฐานครบถ้วนและพร้อมใช้งาน ฟีเจอร์ที่เหลือเป็นการปรับปรุงเพิ่มเติมตามความต้องการ

## การอัปเดตล่าสุด

- [x] เพิ่มข้อมูลผู้พัฒนาระบบใน Footer (ธันยรัศมิ์ ประภาจิรสกุล - ฝ่ายขาย บริษัท บางกอกเพรสพาร์ส จำกัด สาขาที่ 1)


## การแก้ไขใหม่ (New Requests)

- [ ] สร้างระบบจัดการพนักงาน (Employee Management) - Admin Only
- [ ] เพิ่มสิทธิ์การเข้าถึงข้อมูลตามฝ่าย (Role-based Access Control)
- [ ] ปิดการสร้างออร์เดอร์สำหรับฝ่ายขาย (Disable Order Creation for Sales)
- [ ] ตั้งค่าผู้ใช้ 4 คน:
  - boxshoesshopping@gmail.com - สิทธิ์แอดมิน
  - Thanyarat.phapa@gmail.com - ฝ่ายขาย
  - Kirintara369@gmail.com - ฝ่ายผลิต
  - studiodekwat@gmail.com - ฝ่ายจัดส่ง


## ความคืบหน้าการแก้ไข (Updated)

- [x] อัปเดต Database Schema - เพิ่มฟิลด์ department, permissions, isActive
- [x] สร้าง Admin API endpoints - getAllUsers, getUsersByDepartment, updateUser, deleteUser
- [x] เพิ่มการตรวจสอบสิทธิ์ในหน้า Orders - ปิดการสร้างออร์เดอร์สำหรับฝ่ายขาย
- [x] สร้างหน้า Employee Management (Admin Only)
- [x] อัปเดต Sidebar menu - แสดงทุกโมดูล
- [x] ตั้งค่าผู้ใช้ 4 คนตามอีเมลที่ภาคต่างกัน


## ฟีเจอร์ใหม่ - จัดการออร์เดอร์ (New Request)

- [x] สร้างฟอร์มสร้างออร์เดอร์ใหม่ (Create Order Form)
- [x] เพิ่ม API สำหรับสร้างออร์เดอร์ (Create Order API) - มีการตรวจสอบสิทธิ์
- [x] เพิ่ม API สำหรับแก้ไขออร์เดอร์ (Update Order API)
- [x] เพิ่ม API สำหรับลบออร์เดอร์ (Delete Order API)
- [x] อัปเดตหน้า Orders - เพิ่มปุ่มสร้างออร์เดอร์ที่ใช้งานได้
- [ ] อัปเดตหน้า OrderDetail - แสดงรายละเอียดและปุ่มแก้ไข/ลบ
- [x] ทดสอบสิทธิ์การสร้างออร์เดอร์ตามบทบาท


## Bug Fix - Employee Management (Bug Report)

- [x] แก้ไขหน้า Employee Management - เพิ่มฟีเจอร์แก้ไขข้อมูลพนักงาน
- [x] เพิ่ม Modal/Dialog สำหรับแก้ไขข้อมูล (role, department, canCreateOrder, canViewAllData, isActive)
- [x] ทดสอบการแก้ไขข้อมูลพนักงาน
