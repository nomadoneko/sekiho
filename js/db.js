
/* =========================
   積歩 SEKIHO
   IndexedDB 管理
========================= */

const DB_NAME = "sekihoDB";
const DB_VERSION = 1;

let dbInstance = null;

/**
 * データベースを開く
 */
export function openDB() {
  return new Promise((resolve, reject) => {

    if (dbInstance) {
      resolve(dbInstance);
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;

      // 項目
      if (!db.objectStoreNames.contains("items")) {
        db.createObjectStore("items", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // 予定
      if (!db.objectStoreNames.contains("plans")) {
        db.createObjectStore("plans", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // 実績
      if (!db.objectStoreNames.contains("records")) {
        db.createObjectStore("records", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // 振り返り
      if (!db.objectStoreNames.contains("reflections")) {
        db.createObjectStore("reflections", {
          keyPath: "id",
          autoIncrement: true
        });
      }

      // 設定
      if (!db.objectStoreNames.contains("settings")) {
        db.createObjectStore("settings", {
          keyPath: "key"
        });
      }
    };

    request.onsuccess = () => {
      dbInstance = request.result;
      resolve(dbInstance);
    };

    request.onerror = () => {
      reject(request.error);
    };
  });
}

/**
 * データを追加・保存する
 */
export async function saveData(storeName, data) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);

    const request = store.put(data);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * 全データを取得する
 */
export async function getAllData(storeName) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);

    const request = store.getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * IDを指定してデータを取得する
 */
export async function getData(storeName, id) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readonly");
    const store = transaction.objectStore(storeName);

    const request = store.get(id);

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

/**
 * IDを指定してデータを削除する
 */
export async function deleteData(storeName, id) {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, "readwrite");
    const store = transaction.objectStore(storeName);

    const request = store.delete(id);

    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}
