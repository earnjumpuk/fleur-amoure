/**
 * Fleur Amoure — รับออเดอร์จากเว็บแล้วเพิ่มเป็นแถวใหม่ใน Google Sheet (ตาม Layout เดิมของร้าน)
 *
 * วิธีติดตั้ง: เปิด Google Sheet ของร้าน -> เมนู ส่วนขยาย (Extensions) -> Apps Script
 *   วางโค้ดนี้ทั้งหมด -> แก้ SHEET_NAME ให้ตรงชื่อแท็บ -> Deploy -> New deployment -> Web app
 *   Execute as: Me | Who has access: Anyone -> Deploy -> คัดลอก Web app URL ส่งให้ Claude
 *
 * คอลัมน์ที่เขียน (ตรงกับ Layout เดิม):
 *  A จำนวนดอก | B ประเภท | C สีดอก | D สีกระดาษ | E ช่องติ๊ก | F สถานะ | G วันที่รับ/ส่ง
 *  H โน้ต(ชื่อลูกค้า) | I (รูป เว้นว่าง) | J ราคา | K ช่องติ๊ก
 *  คอลัมน์เพิ่มทางขวา: L รายละเอียด(กระดาษ/ของตกแต่ง/การ์ด) | M ข้อมูลติดต่อ-ที่อยู่ | N รหัสออเดอร์ | O เวลาที่สั่ง | P ข้อความออเดอร์เต็ม
 */
const SHEET_NAME = 'Sheet1';        // <-- แก้เป็นชื่อแท็บที่เก็บออเดอร์
const TOKEN = 'fleur-amoure-2026';  // ต้องตรงกับ SHEET_TOKEN ในเว็บ (กันคนอื่นยิงมั่ว)
const DEFAULT_STATUS = 'ยังไม่ได้ทำ';
const ID_COL = 14;                  // N = รหัสออเดอร์ (ใช้กันบันทึกซ้ำ / อัปเดตแถวเดิม)

function doGet() {
  return ContentService.createTextOutput('Fleur Amoure order endpoint OK');
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.token !== TOKEN) return json_({ ok: false, error: 'bad token' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.getSheets()[0];

    // ขยายแท็บให้มีคอลัมน์ครบ (ถึง P = 16) ถ้าแท็บเล็กกว่านั้น
    if (sh.getMaxColumns() < 16) sh.insertColumnsAfter(sh.getMaxColumns(), 16 - sh.getMaxColumns());

    // 1) ถ้ามีรหัสออเดอร์นี้อยู่แล้ว -> อัปเดตแถวเดิม (ลูกค้ากดส่งซ้ำ/แก้ไข) ไม่เพิ่มแถวใหม่
    let row = findRowById_(sh, d.id);
    const isNew = row === 0;
    if (isNew) {
      row = lastDataRow_(sh) + 1;
      if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), row - sh.getMaxRows());
      if (row > 2) {   // คัดลอกรูปแบบ/ช่องเลือก/ชิปสีจากแถวบน ให้หน้าตาเหมือนแถวอื่น
        const src = sh.getRange(row - 1, 1, 1, 11), dst = sh.getRange(row, 1, 1, 11);
        src.copyTo(dst, SpreadsheetApp.CopyPasteType.PASTE_FORMAT, false);
        src.copyTo(dst, SpreadsheetApp.CopyPasteType.PASTE_DATA_VALIDATION, false);
      }
    }
    const date = d.date ? new Date(d.date + 'T00:00:00') : '';
    const status = isNew ? DEFAULT_STATUS : sh.getRange(row, 6).getValue() || DEFAULT_STATUS; // ไม่ทับสถานะที่ร้านเปลี่ยนแล้ว
    sh.getRange(row, 1, 1, 11).setValues([[
      d.count, d.type, d.flowers, d.paper, false, status, date, d.note, '', d.price, false
    ]]);
    sh.getRange(row, 5).insertCheckboxes().setValue(false);
    sh.getRange(row, 11).insertCheckboxes().setValue(false);
    sh.getRange(row, 7).setNumberFormat('dd/mm/yyyy');
    sh.getRange(row, 10).setNumberFormat('[$฿]#,##0.00');
    sh.getRange(row, 12, 1, 5).setValues([[
      d.detail, d.contact, d.id, Utilities.formatDate(new Date(), 'Asia/Bangkok', 'dd/MM/yyyy HH:mm'), d.message
    ]]);
    return json_({ ok: true, row: row, updated: !isNew });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// แถวสุดท้ายที่มีข้อมูลจริง (ไม่นับช่องติ๊กที่ลากยาวลงไปล่วงหน้า)
function lastDataRow_(sh) {
  const n = sh.getMaxRows();
  const v = sh.getRange(1, 1, n, 10).getValues();
  for (let r = n - 1; r >= 0; r--) {
    const x = v[r];
    if (x[0] !== '' || x[1] !== '' || x[2] !== '' || x[3] !== '' || x[7] !== '' || x[9] !== '') return r + 1;
  }
  return 1;
}

function findRowById_(sh, id) {
  if (!id) return 0;
  const last = lastDataRow_(sh);
  if (last < 2) return 0;
  const ids = sh.getRange(1, ID_COL, last, 1).getValues();
  for (let r = ids.length - 1; r >= 1; r--) if (ids[r][0] === id) return r + 1;
  return 0;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
