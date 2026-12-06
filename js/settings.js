
/* =========================
   積歩 SEKIHO
   設定・固定メモ管理
========================= */

import {
  saveData,
  getData,
  deleteData
} from "./db.js";

// 固定メモの保存キー
const FIXED_MEMO_KEY = "fixedMemo";

/**
 * 固定メモを取得する
 */
export async function getFixedMemo() {
  return await getData("settings", FIXED_MEMO_KEY);
}

/**
 * 固定メモを保存・更新する
 */
export async function saveFixedMemo(text) {
  const currentMemo = await getFixedMemo();

  const memo = {
    key: FIXED_MEMO_KEY,
    text: text.trim(),
    visible: currentMemo?.visible ?? true,
    updatedAt: new Date().toISOString()
  };

  if (!memo.text) {
    throw new Error("固定メモの内容を入力してください。");
  }

  return await saveData("settings", memo);
}

/**
 * 固定メモを削除する
 */
export async function deleteFixedMemo() {
  return await deleteData("settings", FIXED_MEMO_KEY);
}

/**
 * 固定メモの表示・非表示を切り替える
 */
export async function setFixedMemoVisibility(visible) {
  const memo = await getFixedMemo();

  if (!memo) {
    throw new Error("固定メモが登録されていません。");
  }

  memo.visible = visible;
  memo.updatedAt = new Date().toISOString();

  return await saveData("settings", memo);
}
