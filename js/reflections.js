
/* =========================
   積歩 SEKIHO
   一日の振り返り管理
========================= */

import {
  saveData,
  getData,
  deleteData
} from "./db.js";

// 日付を指定して振り返りを取得
export async function getReflectionByDate(date) {
  return await getData("reflections", date);
}


// 振り返りを保存・更新
export async function saveReflection(date, reflectionData) {
  if (!date) {
    throw new Error("振り返りの日付を指定してください。");
  }

  const currentReflection = await getReflectionByDate(date);

  const reflection = {
    id: date,
    date,
    insights: reflectionData.insights || "",
    improvements: reflectionData.improvements || "",
    memo: reflectionData.memo || "",
    completed: currentReflection?.completed ?? false,
    completedAt: currentReflection?.completedAt ?? null,
    updatedAt: new Date().toISOString()
  };

  return await saveData("reflections", reflection);
}


// 振り返りを完了する
export async function completeReflection(date) {
  if (!date) {
    throw new Error("振り返りの日付を指定してください。");
  }

  const currentReflection = await getReflectionByDate(date);

  const reflection = {
    id: date,
    date,
    insights: currentReflection?.insights || "",
    improvements: currentReflection?.improvements || "",
    memo: currentReflection?.memo || "",
    completed: true,
    completedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  return await saveData("reflections", reflection);
}


// 振り返りを削除
export async function deleteReflection(date) {
  return await deleteData("reflections", date);
}
