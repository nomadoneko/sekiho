
/* =========================
   積歩 SEKIHO
   項目管理
========================= */

import {
  saveData,
  getAllData,
  deleteData
} from "./db.js";

/**
 * 項目を新規登録する
 */
export async function addItem(itemData) {
  const item = {
    name: itemData.name.trim(),
    methods: itemData.methods || [],
    memo: itemData.memo || "",
    hidden: false,
    createdAt: new Date().toISOString()
  };

  if (!item.name) {
    throw new Error("項目名を入力してください。");
  }

  return await saveData("items", item);
}

/**
 * 項目を編集する
 */
export async function updateItem(id, itemData) {
  const item = {
    id,
    name: itemData.name.trim(),
    methods: itemData.methods || [],
    memo: itemData.memo || "",
    hidden: itemData.hidden ?? false,
    updatedAt: new Date().toISOString()
  };

  if (!item.name) {
    throw new Error("項目名を入力してください。");
  }

  return await saveData("items", item);
}

/**
 * 登録済み項目をすべて取得する
 */
export async function getItems() {
  return await getAllData("items");
}

/**
 * 通常表示する項目だけ取得する
 */
export async function getVisibleItems() {
  const items = await getItems();

  return items.filter(item => !item.hidden);
}

/**
 * 項目の表示・非表示を切り替える
 */
export async function setItemVisibility(id, hidden) {
  const items = await getItems();
  const item = items.find(item => item.id === id);

  if (!item) {
    throw new Error("指定された項目が見つかりません。");
  }

  item.hidden = hidden;

  return await saveData("items", item);
}

/**
 * 項目を削除する
 */
export async function removeItem(id) {
  return await deleteData("items", id);
}
