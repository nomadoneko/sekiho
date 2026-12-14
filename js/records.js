
/* =========================
   積歩 SEKIHO
   実績管理
========================= */

import {
  saveData,
  getAllData,
  getData,
  deleteData
} from "./db.js";

// 実施状況の定義
export const RECORD_STATUSES = {
  COMPLETED: "completed",
  PARTIAL: "partial",
  NOT_DONE: "not_done",
  POSTPONED: "postponed",
  CANCELLED: "cancelled"
};

/**
 * 実績を新規登録する
 */
export async function addRecord(recordData) {
  const record = {
    planId: recordData.planId ?? null,
    date: recordData.date,
    itemId: recordData.itemId,
    status: recordData.status,
    content: recordData.content || "",
    method: recordData.method || "",
    duration: recordData.duration ?? null,
    reason: recordData.reason || "",
    memo: recordData.memo || "",
    createdAt: new Date().toISOString()
  };

  if (!record.date) {
    throw new Error("実績の日付を指定してください。");
  }

  if (record.itemId === undefined || record.itemId === null) {
    throw new Error("項目を指定してください。");
  }

  if (!Object.values(RECORD_STATUSES).includes(record.status)) {
    throw new Error("有効な実施状況を選択してください。");
  }

  if (
    record.duration !== null &&
    (!Number.isFinite(record.duration) || record.duration < 0)
  ) {
    throw new Error("所要時間は0以上の数値で指定してください。");
  }

  return await saveData("records", record);
}

/**
 * 登録済みの実績をすべて取得する
 */
export async function getRecords() {
  return await getAllData("records");
}

/**
 * 日付を指定して実績を取得する
 */
export async function getRecordsByDate(date) {
  const records = await getRecords();

  return records
    .filter(record => record.date === date)
    .sort((a, b) => a.id - b.id);
}

/**
 * 実績を更新する
 */
export async function updateRecord(id, recordData) {
  const currentRecord = await getData("records", id);

  if (!currentRecord) {
    throw new Error("指定された実績が見つかりません。");
  }

  const updatedRecord = {
    ...currentRecord,
    ...recordData,
    id,
    updatedAt: new Date().toISOString()
  };

  if (!updatedRecord.date) {
    throw new Error("実績の日付を指定してください。");
  }

  if (
    updatedRecord.itemId === undefined ||
    updatedRecord.itemId === null
  ) {
    throw new Error("項目を指定してください。");
  }

  if (!Object.values(RECORD_STATUSES).includes(updatedRecord.status)) {
    throw new Error("有効な実施状況を選択してください。");
  }

  if (
    updatedRecord.duration !== null &&
    updatedRecord.duration !== undefined &&
    (!Number.isFinite(updatedRecord.duration) ||
      updatedRecord.duration < 0)
  ) {
    throw new Error("所要時間は0以上の数値で指定してください。");
  }

  return await saveData("records", updatedRecord);
}

/**
 * 実績を削除する
 */
export async function deleteRecord(id) {
  return await deleteData("records", id);
}
