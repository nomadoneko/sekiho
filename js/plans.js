/* =========================
   積歩 SEKIHO
   予定管理
========================= */

import { saveData, getAllData, getData, deleteData } from "./db.js";

import { getRecordsByDate, deleteRecord, updateRecord } from "./records.js";

/**
 * 予定を新規登録する
 */
export async function addPlan(planData) {
  const plan = {
    date: planData.date,
    itemId: planData.itemId,
    content: planData.content.trim(),
    method: planData.method || "",
    status: "未記録",
    sourcePlanId: planData.sourcePlanId ?? null,
    createdAt: new Date().toISOString(),
  };

  if (!plan.date) {
    throw new Error("予定の日付を指定してください。");
  }

  if (plan.itemId === undefined || plan.itemId === null) {
    throw new Error("項目を選択してください。");
  }

  return await saveData("plans", plan);
}

/**
 * 登録済みの予定をすべて取得する
 */
export async function getPlans() {
  return await getAllData("plans");
}

/**
 * 日付を指定して予定を取得する
 */
export async function getPlansByDate(date) {
  const plans = await getPlans();

  return plans.filter((plan) => plan.date === date).sort((a, b) => a.id - b.id);
}

/**
 * 予定を更新する
 */
export async function updatePlan(id, planData) {
  const currentPlan = await getData("plans", id);

  if (!currentPlan) {
    throw new Error("指定された予定が見つかりません。");
  }

  const updatedPlan = {
    ...currentPlan,
    date: planData.date,
    itemId: planData.itemId,
    content: planData.content.trim(),
    method: planData.method || "",
    updatedAt: new Date().toISOString(),
  };

  if (!updatedPlan.date) {
    throw new Error("予定の日付を指定してください。");
  }

  if (updatedPlan.itemId === undefined || updatedPlan.itemId === null) {
    throw new Error("項目を選択してください。");
  }

  return await saveData("plans", updatedPlan);
}

/**
 * 予定の状態を更新する
 */
export async function updatePlanStatus(id, status) {
  const currentPlan = await getData("plans", id);

  if (!currentPlan) {
    throw new Error("指定された予定が見つかりません。");
  }

  currentPlan.status = status;
  currentPlan.updatedAt = new Date().toISOString();

  return await saveData("plans", currentPlan);
}

/**
 * 予定を削除する
 */
export async function deletePlan(id) {
  return await deleteData("plans", id);
}

// 予定と、それに紐づく実績を削除
export async function deletePlanWithRecord(planId) {
  const plan = await getData("plans", planId);

  if (!plan) {
    throw new Error("削除する予定が見つかりません。");
  }

  const records = await getRecordsByDate(plan.date);
  const record = records.find((item) => item.planId === planId);

  if (record) {
    await deleteRecord(record.id);
  }

  await deleteData("plans", planId);
}

// 予定と紐づく実績を連動して更新
export async function updatePlanWithRecord(id, planData) {
  const currentPlan = await getData("plans", id);

  if (!currentPlan) {
    throw new Error("指定された予定が見つかりません。");
  }

  const records = await getRecordsByDate(currentPlan.date);
  const record = records.find((item) => item.planId === id);

  if (record) {
    await updateRecord(record.id, {
      date: planData.date,
      itemId: Number(planData.itemId),
    });
  }

  await updatePlan(id, planData);
}
