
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


/**
 * 現在進行中の日付を取得する
 */
export async function getActiveDate() {
  const setting = await getData("settings", "activeDate");

  // 保存済みの日付があれば、それを返す
  if (setting) {
    return setting.date;
  }

  // 初回起動時は今日の日付を設定して保存する
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  const date = `${year}-${month}-${day}`;

  await saveActiveDate(date);

  return date;
}

/**
 * 現在進行中の日付を保存する
 */
export async function saveActiveDate(date) {
  if (!date) {
    throw new Error("日付を指定してください。");
  }

  return await saveData("settings", {
    key: "activeDate",
    date,
    updatedAt: new Date().toISOString()
  });
}

