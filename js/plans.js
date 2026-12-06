
/* =========================
   積歩 SEKIHO
   予定管理
========================= */

import {
  saveData,
  getAllData,
  getData,
  deleteData
} from "./db.js";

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
    createdAt: new Date().toISOString()
  };

  if (!plan.date) {
    throw new Error("予定の日付を指定してください。");
  }

  if (plan.itemId === undefined || plan.itemId === null) {
    throw new Error("項目を選択してください。");
  }

  if (!plan.content) {
    throw new Error("予定の内容を入力してください。");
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

  return plans
    .filter(plan => plan.date === date)
    .sort((a, b) => a.id - b.id);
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
    updatedAt: new Date().toISOString()
  };

  if (!updatedPlan.date) {
    throw new Error("予定の日付を指定してください。");
  }

  if (updatedPlan.itemId === undefined || updatedPlan.itemId === null) {
    throw new Error("項目を選択してください。");
  }

  if (!updatedPlan.content) {
    throw new Error("予定の内容を入力してください。");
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
