// Youssef Gamil Org Course - Client-Side IndexedDB Media Storage
// Stores real uploaded MP4 videos, PDF files, and sheet music images locally with zero backend.

class OrgMediaDB {
  constructor() {
    this.dbName = 'youssef_org_course_media_db';
    this.dbVersion = 1;
    this.storeName = 'media_files';
    this.dbPromise = null;
    this.objectUrlCache = new Map();
  }

  open() {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error('المتصفح لا يدعم IndexedDB لحفظ الملفات محلياً.'));
        return;
      }
      const req = indexedDB.open(this.dbName, this.dbVersion);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.storeName)) {
          db.createObjectStore(this.storeName, { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = (e) => reject(e.target.error || new Error('فشل فتح قاعدة البيانات المحلية'));
    });
    return this.dbPromise;
  }

  async saveFile(file, meta = {}) {
    const db = await this.open();
    const id = meta.id || `media_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const record = {
      id,
      name: file.name || meta.name || 'file',
      type: file.type || meta.type || 'application/octet-stream',
      size: file.size || 0,
      blob: file,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.put(record);
      req.onsuccess = () => resolve({
        id: record.id,
        name: record.name,
        type: record.type,
        size: record.size,
        createdAt: record.createdAt
      });
      req.onerror = () => reject(req.error || new Error('فشل حفظ الملف'));
    });
  }

  async getFileRecord(id) {
    if (!id) return null;
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readonly');
      const store = tx.objectStore(this.storeName);
      const req = store.get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async getFileUrl(id) {
    if (!id) return null;
    if (this.objectUrlCache.has(id)) {
      return this.objectUrlCache.get(id);
    }
    const record = await this.getFileRecord(id);
    if (!record || !record.blob) return null;
    const url = URL.createObjectURL(record.blob);
    this.objectUrlCache.set(id, url);
    return url;
  }

  async deleteFile(id) {
    if (!id) return;
    if (this.objectUrlCache.has(id)) {
      URL.revokeObjectURL(this.objectUrlCache.get(id));
      this.objectUrlCache.delete(id);
    }
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.storeName, 'readwrite');
      const store = tx.objectStore(this.storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    });
  }

  formatFileSize(bytes) {
    if (!bytes || bytes <= 0) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let val = bytes;
    while (val >= 1024 && i < units.length - 1) {
      val /= 1024;
      i++;
    }
    return `${val.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
  }
}

window.orgMediaDB = new OrgMediaDB();
