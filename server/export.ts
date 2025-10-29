import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';

// ========== Excel Export ==========

export async function exportOrdersToExcel(orders: any[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Orders');

  // Define columns
  worksheet.columns = [
    { header: 'เลขที่ออร์เดอร์', key: 'orderNumber', width: 20 },
    { header: 'วันที่สั่งซื้อ', key: 'orderDate', width: 15 },
    { header: 'ลูกค้า', key: 'customerName', width: 25 },
    { header: 'ยอดรวม', key: 'totalAmount', width: 15 },
    { header: 'สถานะ', key: 'status', width: 15 },
    { header: 'สถานะชำระเงิน', key: 'paymentStatus', width: 15 },
  ];

  // Add rows
  orders.forEach(order => {
    worksheet.addRow({
      orderNumber: order.orderNumber,
      orderDate: new Date(order.orderDate).toLocaleDateString('th-TH'),
      customerName: order.customerName || '-',
      totalAmount: parseFloat(order.totalAmount),
      status: getStatusLabel(order.status),
      paymentStatus: order.paymentStatus === 'paid' ? 'ชำระแล้ว' : 'ยังไม่ชำระ',
    });
  });

  // Style header
  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  return workbook;
}

export async function exportProductsToExcel(products: any[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Products');

  worksheet.columns = [
    { header: 'SKU', key: 'sku', width: 15 },
    { header: 'ชื่อสินค้า', key: 'name', width: 30 },
    { header: 'ราคา', key: 'price', width: 12 },
    { header: 'คงเหลือ', key: 'stock', width: 12 },
  ];

  products.forEach(product => {
    worksheet.addRow({
      sku: product.sku,
      name: product.name,
      price: parseFloat(product.price),
      stock: product.stock,
    });
  });

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  return workbook;
}

export async function exportMaterialsToExcel(materials: any[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Materials');

  worksheet.columns = [
    { header: 'รหัส', key: 'code', width: 15 },
    { header: 'ชื่อวัตถุดิบ', key: 'name', width: 30 },
    { header: 'คงเหลือ', key: 'stock', width: 12 },
    { header: 'หน่วย', key: 'unit', width: 10 },
    { header: 'ขั้นต่ำ', key: 'minStock', width: 12 },
  ];

  materials.forEach(material => {
    worksheet.addRow({
      code: material.code,
      name: material.name,
      stock: parseFloat(material.stock),
      unit: material.unit,
      minStock: parseFloat(material.minStock),
    });
  });

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  return workbook;
}

export async function exportProductionToExcel(productions: any[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Production');

  worksheet.columns = [
    { header: 'เลขที่ใบสั่งผลิต', key: 'productionNumber', width: 20 },
    { header: 'เลขที่ออร์เดอร์', key: 'orderNumber', width: 20 },
    { header: 'สินค้า', key: 'productName', width: 30 },
    { header: 'จำนวนที่ต้องผลิต', key: 'quantity', width: 15 },
    { header: 'ผลิตได้', key: 'producedQuantity', width: 12 },
    { header: 'ของเสีย', key: 'defectQuantity', width: 12 },
    { header: 'สถานะ', key: 'status', width: 15 },
    { header: 'ครบกำหนด', key: 'dueDate', width: 15 },
  ];

  productions.forEach(prod => {
    worksheet.addRow({
      productionNumber: prod.productionNumber,
      orderNumber: prod.orderNumber || '-',
      productName: prod.productName || '-',
      quantity: prod.quantity,
      producedQuantity: prod.producedQuantity,
      defectQuantity: prod.defectQuantity,
      status: getProductionStatusLabel(prod.status),
      dueDate: new Date(prod.dueDate).toLocaleDateString('th-TH'),
    });
  });

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  return workbook;
}

export async function exportDeliveriesToExcel(deliveries: any[]) {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Deliveries');

  worksheet.columns = [
    { header: 'เลขที่ใบส่งสินค้า', key: 'deliveryNumber', width: 20 },
    { header: 'เลขที่ออร์เดอร์', key: 'orderNumber', width: 20 },
    { header: 'บริษัทขนส่ง', key: 'carrier', width: 20 },
    { header: 'Tracking Number', key: 'trackingNumber', width: 25 },
    { header: 'สถานะ', key: 'status', width: 15 },
    { header: 'ที่อยู่จัดส่ง', key: 'deliveryAddress', width: 40 },
  ];

  deliveries.forEach(delivery => {
    worksheet.addRow({
      deliveryNumber: delivery.deliveryNumber,
      orderNumber: delivery.orderNumber || '-',
      carrier: delivery.carrier || '-',
      trackingNumber: delivery.trackingNumber || '-',
      status: getDeliveryStatusLabel(delivery.status),
      deliveryAddress: delivery.deliveryAddress,
    });
  });

  worksheet.getRow(1).font = { bold: true };
  worksheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' }
  };

  return workbook;
}

// ========== PDF Export ==========

export function generateQuotationPDF(order: any, customer: any, items: any[]) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  
  // Register Thai font (using default for now)
  doc.fontSize(20).text('QUOTATION', { align: 'center' });
  doc.moveDown();
  
  doc.fontSize(12);
  doc.text(`Order Number: ${order.orderNumber}`);
  doc.text(`Date: ${new Date(order.orderDate).toLocaleDateString('th-TH')}`);
  doc.moveDown();
  
  doc.text('Customer Information:');
  doc.fontSize(10);
  doc.text(`Name: ${customer?.name || '-'}`);
  doc.text(`Address: ${customer?.address || '-'}`);
  doc.text(`Phone: ${customer?.phone || '-'}`);
  doc.moveDown();
  
  // Items table
  doc.fontSize(12).text('Items:', { underline: true });
  doc.moveDown(0.5);
  
  let y = doc.y;
  doc.fontSize(10);
  
  // Table header
  doc.text('Product', 50, y, { width: 200 });
  doc.text('Qty', 250, y, { width: 50 });
  doc.text('Price', 300, y, { width: 80 });
  doc.text('Subtotal', 380, y, { width: 100 });
  
  y += 20;
  doc.moveTo(50, y).lineTo(550, y).stroke();
  y += 10;
  
  // Table rows
  items.forEach(item => {
    doc.text(item.productName || '-', 50, y, { width: 200 });
    doc.text(item.quantity.toString(), 250, y, { width: 50 });
    doc.text(`฿${parseFloat(item.price).toFixed(2)}`, 300, y, { width: 80 });
    doc.text(`฿${parseFloat(item.subtotal).toFixed(2)}`, 380, y, { width: 100 });
    y += 20;
  });
  
  y += 10;
  doc.moveTo(50, y).lineTo(550, y).stroke();
  y += 20;
  
  // Total
  doc.fontSize(12).text(`Total Amount: ฿${parseFloat(order.totalAmount).toFixed(2)}`, 380, y, { width: 150 });
  
  doc.end();
  return doc;
}

export function generateInvoicePDF(order: any, customer: any, items: any[]) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  
  doc.fontSize(20).text('INVOICE', { align: 'center' });
  doc.moveDown();
  
  doc.fontSize(12);
  doc.text(`Invoice Number: ${order.orderNumber}`);
  doc.text(`Date: ${new Date(order.orderDate).toLocaleDateString('th-TH')}`);
  doc.text(`Payment Status: ${order.paymentStatus === 'paid' ? 'PAID' : 'UNPAID'}`);
  doc.moveDown();
  
  doc.text('Bill To:');
  doc.fontSize(10);
  doc.text(`Name: ${customer?.name || '-'}`);
  doc.text(`Address: ${customer?.address || '-'}`);
  doc.text(`Phone: ${customer?.phone || '-'}`);
  doc.moveDown();
  
  // Items table
  doc.fontSize(12).text('Items:', { underline: true });
  doc.moveDown(0.5);
  
  let y = doc.y;
  doc.fontSize(10);
  
  // Table header
  doc.text('Product', 50, y, { width: 200 });
  doc.text('Qty', 250, y, { width: 50 });
  doc.text('Price', 300, y, { width: 80 });
  doc.text('Subtotal', 380, y, { width: 100 });
  
  y += 20;
  doc.moveTo(50, y).lineTo(550, y).stroke();
  y += 10;
  
  // Table rows
  items.forEach(item => {
    doc.text(item.productName || '-', 50, y, { width: 200 });
    doc.text(item.quantity.toString(), 250, y, { width: 50 });
    doc.text(`฿${parseFloat(item.price).toFixed(2)}`, 300, y, { width: 80 });
    doc.text(`฿${parseFloat(item.subtotal).toFixed(2)}`, 380, y, { width: 100 });
    y += 20;
  });
  
  y += 10;
  doc.moveTo(50, y).lineTo(550, y).stroke();
  y += 20;
  
  // Total
  doc.fontSize(12).text(`Total Amount: ฿${parseFloat(order.totalAmount).toFixed(2)}`, 380, y, { width: 150 });
  
  if (order.paymentStatus === 'paid') {
    doc.fontSize(14).fillColor('green').text('PAID', 50, y + 30);
  } else {
    doc.fontSize(14).fillColor('red').text('UNPAID', 50, y + 30);
  }
  
  doc.end();
  return doc;
}

export function generateDeliveryNotePDF(delivery: any, order: any, items: any[]) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  
  doc.fontSize(20).text('DELIVERY NOTE', { align: 'center' });
  doc.moveDown();
  
  doc.fontSize(12);
  doc.text(`Delivery Number: ${delivery.deliveryNumber}`);
  doc.text(`Order Number: ${order?.orderNumber || '-'}`);
  doc.text(`Date: ${new Date(delivery.createdAt).toLocaleDateString('th-TH')}`);
  doc.moveDown();
  
  doc.text('Delivery Information:');
  doc.fontSize(10);
  doc.text(`Carrier: ${delivery.carrier || '-'}`);
  doc.text(`Tracking Number: ${delivery.trackingNumber || '-'}`);
  doc.text(`Status: ${getDeliveryStatusLabel(delivery.status)}`);
  doc.moveDown();
  
  doc.text('Delivery Address:');
  doc.text(delivery.deliveryAddress);
  doc.moveDown();
  
  // Items
  doc.fontSize(12).text('Items:', { underline: true });
  doc.moveDown(0.5);
  doc.fontSize(10);
  
  items?.forEach((item, index) => {
    doc.text(`${index + 1}. ${item.productName || '-'} x ${item.quantity}`);
  });
  
  doc.moveDown(2);
  doc.text('Signature: _____________________');
  doc.text('Date: _____________________');
  
  doc.end();
  return doc;
}

// Helper functions
function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'รอดำเนินการ',
    production: 'กำลังผลิต',
    delivered: 'จัดส่งแล้ว',
    cancelled: 'ยกเลิก',
  };
  return labels[status] || status;
}

function getProductionStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    waiting: 'รอผลิต',
    producing: 'กำลังผลิต',
    completed: 'เสร็จสิ้น',
  };
  return labels[status] || status;
}

function getDeliveryStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    pending: 'รอจัดส่ง',
    shipping: 'กำลังจัดส่ง',
    delivered: 'จัดส่งแล้ว',
  };
  return labels[status] || status;
}
