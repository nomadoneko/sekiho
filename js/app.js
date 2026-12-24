/* =========================
   積歩 SEKIHO
   アプリ全体の管理
========================= */

import { openDB } from "./db.js";

import {
  addItem,
  updateItem,
  getItems,
  getVisibleItems,
  setItemVisibility,
  removeItem,
} from "./items.js";

import {
  getFixedMemo,
  saveFixedMemo,
  deleteFixedMemo,
  setFixedMemoVisibility,
  getActiveDate,
  saveActiveDate,
} from "./settings.js";

import {
  addPlan,
  getPlans,
  getPlansByDate,
  deletePlan,
  deletePlanWithRecord,
  updatePlanStatus,
  updatePlanWithRecord,
} from "./plans.js";

import {
  addRecord,
  getRecords,
  getRecordsByDate,
  updateRecord,
  deleteRecord,
} from "./records.js";

import {
  getReflectionByDate,
  saveReflection,
  completeReflection,
} from "./reflections.js";

// 現在編集中の項目ID
let editingItemId = null;

// 現在実績を入力している予定ID
let recordingPlanId = null;

// 現在編集中の予定外実績ID
let editingUnplannedRecordId = null;
// 現在編集中の予定ID
let editingPlanId = null;
// 記録画面で編集中の予定実績ID
let editingPlannedRecordId = null;
// 記録画面で編集中の予定ID
let editingPlannedRecordPlanId = null;
// ホーム画面で現在進行中の活動日
let activeDate = null;
// 記録画面で現在表示している日付
let selectedRecordDate = getLocalDateString();

// 現地の日付を YYYY-MM-DD 形式で取得
function getLocalDateString() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// 時間入力ボタンの設定
function setupDurationInput(inputId) {
  const hiddenInput = document.getElementById(inputId);
  const formGroup = hiddenInput.closest(".form-group");
  const buttons = formGroup.querySelectorAll("[data-duration]");
  const customArea = formGroup.querySelector(".duration-custom");
  const customInput = customArea.querySelector("input");

  buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.duration;
    const isSelected = button.classList.contains("active");

    // 選択済みのボタンを再度押した場合は解除
    if (isSelected) {
      buttons.forEach((item) => {
        item.classList.remove("active");
      });

      hiddenInput.value = "";
      customInput.value = "";
      customArea.hidden = true;
      return;
    }

    buttons.forEach((item) => {
      item.classList.toggle("active", item === button);
    });

    if (value === "custom") {
      customArea.hidden = false;
      hiddenInput.value = customInput.value;
      customInput.focus();
    } else {
      hiddenInput.value = value;
      customArea.hidden = true;
      customInput.value = "";
    }
  });
});

  customInput.addEventListener("input", () => {
    hiddenInput.value = customInput.value;
  });

    // フォームのリセット時に表示も初期化
  hiddenInput.form.addEventListener("reset", () => {
    customInput.value = "";
    customArea.hidden = true;

    buttons.forEach((button) => {
      button.classList.remove("active");
    });
  });
}

// 登録済みの時間を入力欄に復元
function setDurationInputValue(inputId, value) {
  const hiddenInput = document.getElementById(inputId);
  const formGroup = hiddenInput.closest(".form-group");
  const buttons = formGroup.querySelectorAll("[data-duration]");
  const customArea = formGroup.querySelector(".duration-custom");
  const customInput = customArea.querySelector("input");

  const duration = value === null || value === "" ? "" : String(value);

  hiddenInput.value = duration;
  customInput.value = "";
  customArea.hidden = true;

  buttons.forEach((button) => {
    const selected = button.dataset.duration === duration;

    button.classList.toggle("active", selected);

    if (button.dataset.duration === "custom" && duration !== "") {
      const isPreset = ["3", "15", "30", "60", "90"].includes(duration);

      if (!isPreset) {
        button.classList.add("active");
        customArea.hidden = false;
        customInput.value = duration;
      }
    }
  });
}

/* -------------------------
   アプリの初期化
------------------------- */

async function initializeApp() {
  try {
    await openDB();

    console.log("積歩：データベースに接続しました。");

    activeDate = await getActiveDate();

    // 記録画面の初期表示日を進行中の活動日に合わせる
    selectedRecordDate = activeDate;
    document.getElementById("record-date").value = activeDate;

    setupNavigation();
    setupItemForm();
    setupFixedMemoForm();
    setupPlanForm();

    setupDurationInput("record-duration");
    setupDurationInput("unplanned-record-duration");
    setupDurationInput("planned-record-duration");

    setupRecordForm();
    setupUnplannedRecordForm();
    setupPlannedRecordForm();
    setupDailyReflectionForm();
    setupRecordDateSelector();

    // 記録画面の日付選択を設定
    function setupRecordDateSelector() {
      const dateInput = document.getElementById("record-date");

      // 初期表示の日付を設定
      dateInput.value = selectedRecordDate;

      // 日付が変更されたら表示対象の日付を更新
      dateInput.addEventListener("change", async () => {
        selectedRecordDate = dateInput.value;

        await renderTodayRecords();
        await renderTodayReflection();
      });
    }

    await renderItems();
    await renderFixedMemo();
    await renderTodayPlans();
    await renderTodayRecords();
    await renderSimpleRecords();
    await renderTodayReflection();
  } catch (error) {
    console.error("アプリの初期化に失敗しました。", error);
    alert("アプリの起動に失敗しました。");
  }
}

/* -------------------------
   画面切り替え
------------------------- */

function showPage(pageName) {
  const navButtons = document.querySelectorAll(".nav-item");

  // すべての画面を非表示
  document.querySelectorAll(".page").forEach((page) => {
    page.hidden = true;
  });

  // 選択した画面を表示
  const targetPage = document.getElementById(`${pageName}-page`);

  if (targetPage) {
    targetPage.hidden = false;
  }

  // 選択中のナビゲーションを変更
  navButtons.forEach((nav) => {
    nav.classList.toggle("active", nav.dataset.page === pageName);
  });
}

function setupNavigation() {
  const navButtons = document.querySelectorAll(".nav-item");

  navButtons.forEach((button) => {
    button.addEventListener("click", () => {
      showPage(button.dataset.page);
    });
  });
}

/* -------------------------
   項目登録フォーム
------------------------- */

function setupItemForm() {
  const form = document.getElementById("item-form");
  const cancelButton = document.getElementById("cancel-item-edit");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("item-name").value;

    const methodsText = document.getElementById("item-methods").value;

    const memo = document.getElementById("item-memo").value;

    const itemData = {
      name,
      methods: methodsText
        .split("\n")
        .map((method) => method.trim())
        .filter((method) => method !== ""),
      memo,
    };

    try {
      if (editingItemId === null) {
        await addItem(itemData);
        alert("項目を登録しました。");
      } else {
        const currentItems = await getItems();
        const currentItem = currentItems.find(
          (item) => item.id === editingItemId,
        );

        await updateItem(editingItemId, {
          ...itemData,
          hidden: currentItem?.hidden ?? false,
        });

        alert("項目を更新しました。");
      }

      resetItemForm();
      await renderItems();
    } catch (error) {
      console.error("項目の保存に失敗しました。", error);
      alert(error.message || "項目を保存できませんでした。");
    }
  });

  cancelButton.addEventListener("click", () => {
    resetItemForm();
  });
}

/* -------------------------
   フォームを初期状態に戻す
------------------------- */

function resetItemForm() {
  document.getElementById("item-form").reset();

  editingItemId = null;

  document.getElementById("save-item-button").textContent = "項目を登録する";

  document.getElementById("cancel-item-edit").hidden = true;
}

/* -------------------------
   登録済み項目の表示
------------------------- */

async function renderItems() {
  const list = document.getElementById("item-list");
  const items = await getItems();

  list.replaceChildren();

  if (items.length === 0) {
    const message = document.createElement("p");
    message.textContent = "登録された項目はありません。";
    list.appendChild(message);
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "item-card";

    const title = document.createElement("h3");
    title.textContent = item.name;

    if (item.hidden) {
      const hiddenLabel = document.createElement("span");
      hiddenLabel.textContent = "（非表示）";
      title.appendChild(hiddenLabel);
    }

    card.appendChild(title);

    if (item.methods?.length > 0) {
      const methods = document.createElement("p");
      methods.textContent = "方法：" + item.methods.join("、");
      card.appendChild(methods);
    }

    if (item.memo) {
      const memo = document.createElement("p");
      memo.textContent = "メモ：" + item.memo;
      card.appendChild(memo);
    }

    // 編集ボタン
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "編集";

    editButton.addEventListener("click", () => {
      startEditingItem(item);
    });

    card.appendChild(editButton);

    // 表示・非表示ボタン
    const visibilityButton = document.createElement("button");
    visibilityButton.type = "button";
    visibilityButton.textContent = item.hidden ? "再表示" : "非表示";

    visibilityButton.addEventListener("click", async () => {
      try {
        await setItemVisibility(item.id, !item.hidden);
        await renderItems();
      } catch (error) {
        console.error(error);
        alert("表示状態を変更できませんでした。");
      }
    });

    card.appendChild(visibilityButton);

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm(
        `「${item.name}」を削除しますか？\nこの操作は取り消せません。`,
      );

      if (!confirmed) {
        return;
      }

      try {
        await removeItem(item.id);

        // 削除した項目を編集中ならフォームをリセット
        if (editingItemId === item.id) {
          resetItemForm();
        }

        await renderItems();

        alert("項目を削除しました。");
      } catch (error) {
        console.error("項目の削除に失敗しました。", error);
        alert("項目を削除できませんでした。");
      }
    });

    card.appendChild(deleteButton);

    list.appendChild(card);
  });
}

/* -------------------------
   項目の編集開始
------------------------- */

function startEditingItem(item) {
  editingItemId = item.id;

  document.getElementById("item-name").value = item.name;

  document.getElementById("item-methods").value = (item.methods || []).join(
    "\n",
  );

  document.getElementById("item-memo").value = item.memo || "";

  document.getElementById("save-item-button").textContent = "変更を保存する";

  document.getElementById("cancel-item-edit").hidden = false;

  // フォームが見える位置へ移動
  document.getElementById("item-form").scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

/* -------------------------
   固定メモの表示
------------------------- */

async function renderFixedMemo() {
  const display = document.getElementById("fixed-memo");
  const controls = document.getElementById("fixed-memo-controls");
  const toggleButton = document.getElementById("toggle-fixed-memo-button");
  const input = document.getElementById("fixed-memo-input");

  const memo = await getFixedMemo();

  display.textContent = "";

  if (!memo) {
    display.textContent = "固定メモは登録されていません。";
    controls.hidden = true;
    input.value = "";
    return;
  }

  input.value = memo.text;

  if (memo.visible) {
    display.textContent = memo.text;
  } else {
    display.textContent = "固定メモは非表示です。";
  }

  controls.hidden = false;

  toggleButton.textContent = memo.visible
    ? "ホーム画面で非表示にする"
    : "ホーム画面に表示する";
}

/* -------------------------
   固定メモの登録・編集
------------------------- */

function setupFixedMemoForm() {
  const form = document.getElementById("fixed-memo-form");
  const input = document.getElementById("fixed-memo-input");

  const toggleButton = document.getElementById("toggle-fixed-memo-button");

  const deleteButton = document.getElementById("delete-fixed-memo-button");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      await saveFixedMemo(input.value);
      await renderFixedMemo();

      alert("固定メモを保存しました。");
    } catch (error) {
      console.error("固定メモの保存に失敗しました。", error);
      alert(error.message || "固定メモを保存できませんでした。");
    }
  });

  // 表示・非表示の切り替え
  toggleButton.addEventListener("click", async () => {
    try {
      const memo = await getFixedMemo();

      if (!memo) {
        return;
      }

      await setFixedMemoVisibility(!memo.visible);
      await renderFixedMemo();
    } catch (error) {
      console.error("固定メモの表示変更に失敗しました。", error);
      alert("表示状態を変更できませんでした。");
    }
  });

  // 固定メモの削除
  deleteButton.addEventListener("click", async () => {
    const confirmed = confirm(
      "固定メモを削除しますか？\nこの操作は取り消せません。",
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteFixedMemo();
      await renderFixedMemo();

      alert("固定メモを削除しました。");
    } catch (error) {
      console.error("固定メモの削除に失敗しました。", error);
      alert("固定メモを削除できませんでした。");
    }
  });
}

/* -------------------------
   予定フォームの設定
------------------------- */

function setupPlanForm() {
  const openButton = document.getElementById("add-plan-button");
  const cancelButton = document.getElementById("cancel-plan-button");
  const formSection = document.getElementById("plan-form-section");

  const itemSelect = document.getElementById("plan-item");
  const dateInput = document.getElementById("plan-date");
  const methodInput = document.getElementById("plan-method");
  const methodOptions = document.getElementById("plan-method-options");

  // 今日の日付を取得する
  function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  // 項目一覧を選択欄に表示する
  async function loadPlanItems() {
    const items = await getVisibleItems();

    itemSelect.innerHTML = '<option value="">項目を選択してください</option>';

    items.forEach((item) => {
      const option = document.createElement("option");
      option.value = item.id;
      option.textContent = item.name;
      itemSelect.appendChild(option);
    });
  }

  // 選択した項目の学習方法を候補に表示する
  async function loadPlanMethods() {
    const itemId = Number(itemSelect.value);
    const items = await getVisibleItems();
    const selectedItem = items.find((item) => item.id === itemId);

    methodOptions.innerHTML = "";

    if (!selectedItem) {
      return;
    }

    (selectedItem.methods || []).forEach((method) => {
      const option = document.createElement("option");
      option.value = method;
      methodOptions.appendChild(option);
    });
  }

  // 予定作成ボタン
  openButton.addEventListener("click", async () => {
    editingPlanId = null;

    try {
      await loadPlanItems();

      dateInput.value = activeDate;
      methodInput.value = "";

      await loadPlanMethods();

      formSection.hidden = false;
    } catch (error) {
      console.error("項目一覧の読み込みに失敗しました。", error);
      alert("項目一覧を読み込めませんでした。");
    }
  });

  // 項目を選択したとき
  itemSelect.addEventListener("change", async () => {
    methodInput.value = "";
    await loadPlanMethods();
  });

  // キャンセルボタン
  cancelButton.addEventListener("click", () => {
    const planForm = document.getElementById("plan-form");

    planForm.reset();
    formSection.hidden = true;
    editingPlanId = null;
  });

  // 予定を登録・更新する
  const planForm = document.getElementById("plan-form");

  planForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const planData = {
        date: dateInput.value,
        itemId: Number(itemSelect.value),
        content: document.getElementById("plan-content").value,
        method: methodInput.value,
      };

      if (editingPlanId !== null) {
        // 既存の予定と実績を更新
        await updatePlanWithRecord(editingPlanId, planData);

        // 表示日付も変更後の日付に合わせる
        selectedRecordDate = planData.date;
        document.getElementById("record-date").value = selectedRecordDate;

        editingPlanId = null;
      } else {
        // 現在進行中の日付より先の予定は作成できない
        if (planData.date > activeDate) {
          alert(
            "現在の日の振り返りを完了するまで、翌日以降の予定は作成できません。",
          );
          return;
        }

        await addPlan(planData);
      }

      await renderTodayPlans();
      await renderTodayRecords();

      planForm.reset();
      formSection.hidden = true;
    } catch (error) {
      console.error("予定の保存に失敗しました。", error);
      alert(error.message || "予定を保存できませんでした。");
    }
  });
}

/* -------------------------
   今日の予定を表示
------------------------- */

async function renderTodayPlans() {
  const list = document.getElementById("today-plans");
  // 進行中の活動日を表示
  const dateDisplay = document.getElementById("active-date-display");
  const [year, month, day] = activeDate.split("-");

  dateDisplay.textContent = `${year}年${Number(month)}月${Number(day)}日`;

  // 現在進行中の日付を取得
  const todayDate = activeDate;

  // 予定と項目を取得
  const plans = await getPlansByDate(todayDate);
  const records = await getRecordsByDate(todayDate);
  const items = await getItems();

  list.replaceChildren();

  if (plans.length === 0) {
    const message = document.createElement("p");
    message.textContent = "今日の予定はありません。";
    list.appendChild(message);
    return;
  }

  plans.forEach((plan) => {
    const card = document.createElement("div");
    card.className = "plan-card";

    const item = items.find((item) => item.id === plan.itemId);
    const record = records.find((record) => record.planId === plan.id);

    const title = document.createElement("h3");
    title.textContent = item ? item.name : "項目が見つかりません";
    card.appendChild(title);

    const content = document.createElement("p");
    content.textContent = plan.content || "予定内容なし";
    card.appendChild(content);

    if (plan.method) {
      const method = document.createElement("p");
      method.textContent = "方法：" + plan.method;
      card.appendChild(method);
    }

    // 実績の登録状況を表示
    const recordStatus = document.createElement("p");

    const statusLabels = {
      completed: "実施済み",
      partial: "一部実施",
      not_done: "未実施",
      postponed: "延期",
      cancelled: "中止",
    };

    if (!record) {
      recordStatus.textContent = "未登録";
    } else {
      const label = statusLabels[record.status] || record.status;
      recordStatus.textContent = `実績登録済み・${label}`;

      if (record.status === "completed") {
        recordStatus.classList.add("record-status-completed");
      } else if (record.status === "partial") {
        recordStatus.classList.add("record-status-partial");
      }
    }

    card.appendChild(recordStatus);

    // 実績入力ボタン
    const recordButton = document.createElement("button");
    recordButton.type = "button";
    recordButton.textContent = "実績を記録する";

    recordButton.addEventListener("click", () => {
      recordingPlanId = plan.id;
      openRecordForm(plan);
    });

    card.appendChild(recordButton);

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm("この予定を削除しますか？");

      if (!confirmed) {
        return;
      }

      try {
        await deletePlan(plan.id);
        await renderTodayPlans();
        alert("予定を削除しました。");
      } catch (error) {
        console.error("予定の削除に失敗しました。", error);
        alert("予定を削除できませんでした。");
      }
    });

    card.appendChild(deleteButton);

    list.appendChild(card);
  });
}

// 記録画面に今日の予定と実績を表示
async function renderTodayRecords() {
  const list = document.getElementById("records-list");

  const date = selectedRecordDate;

  const plans = await getPlansByDate(date);
  const records = await getRecordsByDate(date);
  const items = await getItems();

  list.replaceChildren();

  const heading = document.createElement("h3");
  heading.textContent = "今日の記録";
  list.appendChild(heading);

  // 予定に基づく記録
  const plannedHeading = document.createElement("h4");
  plannedHeading.textContent = "予定した行動";
  list.appendChild(plannedHeading);

  if (plans.length === 0) {
    const message = document.createElement("p");
    message.textContent = "今日の予定はありません。";
    list.appendChild(message);
  }

  plans.forEach((plan) => {
    const item = items.find((item) => item.id === plan.itemId);
    const record = records.find((record) => record.planId === plan.id);

    const card = document.createElement("div");
    card.className = "record-card";

    const name = document.createElement("h4");
    name.textContent = item ? item.name : "登録項目なし";
    card.appendChild(name);

    const content = document.createElement("p");
    content.textContent = `予定：${plan.content || "内容なし"}`;
    card.appendChild(content);

    const statusLabels = {
      completed: "実施済み",
      partial: "一部実施",
      not_done: "未実施",
      postponed: "延期",
      cancelled: "中止",
    };

    const status = document.createElement("p");

    if (!record) {
      status.textContent = "実施状況：未記録";
    } else {
      status.textContent = `実施状況：${statusLabels[record.status] || record.status}`;

      if (record.status === "completed") {
        status.classList.add("record-status-completed");
      } else if (record.status === "partial") {
        status.classList.add("record-status-partial");
      }
    }

    card.appendChild(status);

    if (record) {
      const result = document.createElement("p");
      result.textContent = record.content
        ? `実績：${record.content}`
        : "実績：内容の記録なし";

      card.appendChild(result);
    }
    // 実績編集・登録ボタン
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = record ? "実績を編集" : "実績を登録";

    editButton.addEventListener("click", async () => {
      try {
        const formSection = document.getElementById(
          "planned-record-form-section",
        );
        const recordForm = document.getElementById("planned-record-form");

        // 編集対象の実績IDと予定IDを保持
        editingPlannedRecordId = record?.id ?? null;
        editingPlannedRecordPlanId = plan.id;

        // フォームを初期化
        recordForm.reset();

        // 予定の日付と項目を表示
        document.getElementById("planned-record-date").textContent = plan.date;
        document.getElementById("planned-record-item").textContent = item
          ? item.name
          : "登録項目なし";

        // 今日の実績がなければ、同じ項目の過去の実績を取得
        let previousRecord = null;

        if (!record) {
          const allRecords = await getRecords();

          previousRecord =
            allRecords
              .filter((r) => r.itemId === plan.itemId && r.date < plan.date)
              .sort((a, b) => b.date.localeCompare(a.date))[0] || null;
        }

        // 今日の実績、または前回の実績をフォームに反映
        const recordToUse = record || previousRecord;

        document.getElementById("planned-record-status").value =
          recordToUse?.status || "";
        document.getElementById("planned-record-content").value =
          recordToUse?.content || "";
        document.getElementById("planned-record-method").value =
          recordToUse?.method || plan.method || "";
        setDurationInputValue(
          "planned-record-duration",
          recordToUse?.duration ?? "",
        );
        document.getElementById("planned-record-reason").value =
          recordToUse?.reason || "";
        document.getElementById("planned-record-memo").value =
          recordToUse?.memo || "";

        // 予定専用フォームを表示
        formSection.hidden = false;
        formSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } catch (error) {
        console.error("実績の編集フォームを開けませんでした。", error);
        alert("編集フォームを開けませんでした。");
      }
    });

    card.appendChild(editButton);

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "予定を削除";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm("この予定と、それに紐づく実績を削除しますか？");

      if (!confirmed) return;

      try {
        await deletePlanWithRecord(plan.id);

        await renderTodayPlans();
        await renderTodayRecords();
      } catch (error) {
        console.error("予定の削除に失敗しました。", error);
        alert("予定を削除できませんでした。");
      }
    });

    card.appendChild(deleteButton);

    list.appendChild(card);
  });

  // 予定外の記録
  const unplannedHeading = document.createElement("h4");
  unplannedHeading.textContent = "予定外の行動";
  list.appendChild(unplannedHeading);

  const unplannedRecords = records.filter((record) => record.planId === null);

  if (unplannedRecords.length === 0) {
    const message = document.createElement("p");
    message.textContent = "予定外の記録はありません。";
    list.appendChild(message);
  }

  unplannedRecords.forEach((record) => {
    const item = items.find((item) => item.id === record.itemId);

    const card = document.createElement("div");
    card.className = "record-card";

    const name = document.createElement("h4");
    name.textContent = item ? item.name : "登録項目なし";
    card.appendChild(name);

    const statusLabels = {
      completed: "実施済み",
      partial: "一部実施",
      not_done: "未実施",
      postponed: "延期",
      cancelled: "中止",
    };

    const status = document.createElement("p");
    status.textContent = `実施状況：${statusLabels[record.status] || record.status}`;

    if (record.status === "completed") {
      status.classList.add("record-status-completed");
    } else if (record.status === "partial") {
      status.classList.add("record-status-partial");
    }

    card.appendChild(status);

    const content = document.createElement("p");
    content.textContent = record.content
      ? `実績：${record.content}`
      : "実績：内容の記録なし";
    card.appendChild(content);

    // 編集ボタン
    const editButton = document.createElement("button");
    editButton.textContent = "編集";

    editButton.addEventListener("click", async () => {
      try {
        const formSection = document.getElementById(
          "unplanned-record-form-section",
        );
        const recordForm = document.getElementById("unplanned-record-form");
        const itemSelect = document.getElementById("unplanned-record-item");

        // 編集対象のIDを保持
        editingUnplannedRecordId = record.id;

        // 項目一覧を読み込む
        const allItems = await getItems();
        itemSelect.replaceChildren();

        allItems.forEach((item) => {
          const option = document.createElement("option");
          option.value = item.id;
          option.textContent = item.name;
          itemSelect.appendChild(option);
        });

        // 既存の記録をフォームに読み込む
        recordForm.reset();

        document.getElementById("unplanned-record-date").value = record.date;
        itemSelect.value = String(record.itemId);

        document.getElementById("unplanned-record-status").value =
          record.status;
        document.getElementById("unplanned-record-content").value =
          record.content || "";
        document.getElementById("unplanned-record-method").value =
          record.method || "";
        setDurationInputValue(
          "unplanned-record-duration",
          record.duration ?? "",
        );
        document.getElementById("unplanned-record-reason").value =
          record.reason || "";
        document.getElementById("unplanned-record-memo").value =
          record.memo || "";

        formSection.hidden = false;

        formSection.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      } catch (error) {
        console.error("実績の編集フォームを開けませんでした。", error);
        alert("編集フォームを開けませんでした。");
      }
    });

    card.appendChild(editButton);

    // 削除ボタン
    const deleteButton = document.createElement("button");
    deleteButton.textContent = "削除";

    deleteButton.addEventListener("click", async () => {
      const confirmed = confirm("この予定外の行動の記録を削除しますか？");

      if (!confirmed) return;

      try {
        await deleteRecord(record.id);

        await renderTodayRecords();
      } catch (error) {
        console.error("予定外の実績の削除に失敗しました。", error);
        alert("実績を削除できませんでした。");
      }
    });

    card.appendChild(deleteButton);

    list.appendChild(card);
  });
}

// 簡易登録欄に過去の予定を表示
async function renderSimpleRecords() {
  const list = document.getElementById("simple-records-list");

  const plans = await getPlans();
  const items = await getItems();

  // 活動日の前日を取得
  const previousDate = new Date(`${activeDate}T00:00:00`);
  previousDate.setDate(previousDate.getDate() - 1);

  const previousDateString = `${previousDate.getFullYear()}-${String(previousDate.getMonth() + 1).padStart(2, "0")}-${String(previousDate.getDate()).padStart(2, "0")}`;

  // すでに簡易登録に使用された元の予定IDを取得
  const registeredSourcePlanIds = new Set(
    plans
      .filter(
        (plan) => plan.sourcePlanId !== null && plan.sourcePlanId !== undefined,
      )
      .map((plan) => plan.sourcePlanId),
  );

  list.replaceChildren();

  // 過去に予定を作成した項目を抽出
  const plannedItemIds = [...new Set(plans.map((plan) => plan.itemId))];

  if (plannedItemIds.length === 0) {
    const message = document.createElement("p");
    message.textContent = "過去の予定がある項目はありません。";
    list.appendChild(message);
    return;
  }

  let displayedCount = 0;

  plannedItemIds.forEach((itemId) => {
    const item = items.find((item) => item.id === itemId);

    if (!item) return;

    const itemPlans = plans
      .filter(
        (plan) =>
          plan.itemId === itemId &&
          plan.date === previousDateString &&
          !registeredSourcePlanIds.has(plan.id),
      )
      .sort((a, b) => b.date.localeCompare(a.date));

    if (itemPlans.length === 0) return;

    displayedCount++;

    const card = document.createElement("div");
    card.className = "simple-record-card";

    const heading = document.createElement("h4");
    heading.textContent = item.name;
    card.appendChild(heading);

    const dateSelect = document.createElement("select");

    itemPlans.forEach((plan) => {
      const option = document.createElement("option");
      option.value = plan.id;
      option.textContent = `${plan.date}：${plan.content || "内容なし"}`;
      dateSelect.appendChild(option);
    });

    card.appendChild(dateSelect);

    const content = document.createElement("p");
    const method = document.createElement("p");

    function updateSelectedPlan() {
      const selectedPlan = itemPlans.find(
        (plan) => plan.id === Number(dateSelect.value),
      );

      content.textContent = `予定内容：${selectedPlan.content || "内容なし"}`;

      method.textContent = `方法：${selectedPlan.method || "指定なし"}`;
    }

    dateSelect.addEventListener("change", updateSelectedPlan);

    updateSelectedPlan();

    card.appendChild(content);
    card.appendChild(method);

    // 今日の予定として登録するボタン
    const registerButton = document.createElement("button");
    registerButton.type = "button";
    registerButton.textContent = "今日の予定に登録";

    registerButton.addEventListener("click", async () => {
      const selectedPlan = itemPlans.find(
        (plan) => plan.id === Number(dateSelect.value),
      );

      if (!selectedPlan) return;

      try {
        await addPlan({
          date: activeDate,
          itemId: itemId,
          content: selectedPlan.content || "",
          method: selectedPlan.method || "",
          sourcePlanId: selectedPlan.id,
        });

        await renderTodayPlans();
        await renderTodayRecords();
        await renderSimpleRecords();

        alert("今日の予定に登録しました。");
      } catch (error) {
        console.error("簡易登録に失敗しました。", error);
        alert("今日の予定を登録できませんでした。");
      }
    });

    card.appendChild(registerButton);

    list.appendChild(card);
  });

  if (displayedCount === 0) {
    const message = document.createElement("p");
    message.textContent = "引き継げる過去の予定はありません。";
    list.appendChild(message);
  }
}

// 今日の振り返りを読み込む
async function renderTodayReflection() {
  const date = selectedRecordDate;

  const reflection = await getReflectionByDate(date);

  document.getElementById("daily-reflection-insights").value =
    reflection?.insights || "";

  document.getElementById("daily-reflection-improvements").value =
    reflection?.improvements || "";

  document.getElementById("daily-reflection-memo").value =
    reflection?.memo || "";
}

// 一日の振り返りフォームを設定
function setupDailyReflectionForm() {
  const form = document.getElementById("daily-reflection-form");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const date = selectedRecordDate;

      const reflectionData = {
        insights: document.getElementById("daily-reflection-insights").value,
        improvements: document.getElementById("daily-reflection-improvements")
          .value,
        memo: document.getElementById("daily-reflection-memo").value,
      };

      // 入力内容を保存
      await saveReflection(date, reflectionData);

      // 振り返りを完了状態にする
      await completeReflection(date);

      // 現在進行中の日付の振り返りを完了した場合、翌日に進める
      if (date === activeDate) {
        const nextDate = new Date(`${activeDate}T00:00:00`);
        nextDate.setDate(nextDate.getDate() + 1);

        const year = nextDate.getFullYear();
        const month = String(nextDate.getMonth() + 1).padStart(2, "0");
        const day = String(nextDate.getDate()).padStart(2, "0");

        activeDate = `${year}-${month}-${day}`;

        await saveActiveDate(activeDate);

        // 記録画面の日付も新しい活動日に変更
        selectedRecordDate = activeDate;
        document.getElementById("record-date").value = activeDate;

        // 画面を更新
        await renderTodayPlans();
        await renderTodayRecords();
        await renderTodayReflection();
        await renderSimpleRecords();
      }

      alert("一日の振り返りを完了しました。");
    } catch (error) {
      console.error("振り返りの完了に失敗しました。", error);
      alert("振り返りを完了できませんでした。");
    }
  });
}

// 実績入力フォームを開く
async function openRecordForm(plan) {
  const formSection = document.getElementById("record-form-section");
  const recordForm = document.getElementById("record-form");

  try {
    recordingPlanId = plan.id;

    // フォームを初期化
    recordForm.reset();

    // 予定の学習方法を引き継ぐ
    document.getElementById("record-method").value = plan.method || "";

    // 同じ予定に紐づく既存の実績を取得
    const records = await getRecordsByDate(plan.date);
    const existingRecord = records.find((record) => record.planId === plan.id);

    // 既存の実績があればフォームに反映
    if (existingRecord) {
      document.getElementById("record-status").value =
        existingRecord.status || "";

      document.getElementById("record-content").value =
        existingRecord.content || "";

      document.getElementById("record-method").value =
        existingRecord.method || "";

      setDurationInputValue("record-duration", existingRecord.duration ?? "");

      document.getElementById("record-reason").value =
        existingRecord.reason || "";

      document.getElementById("record-memo").value = existingRecord.memo || "";
    }

    // フォームを表示
    formSection.hidden = false;

    // 予定入力フォームが開いていれば閉じる
    document.getElementById("plan-form-section").hidden = true;

    // 実績入力フォームまで画面を移動
    formSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  } catch (error) {
    console.error("実績の読み込みに失敗しました。", error);
    alert("実績を読み込めませんでした。");
  }
}

// 予定外の実績入力フォームを設定
function setupUnplannedRecordForm() {
  const formSection = document.getElementById("unplanned-record-form-section");
  const recordForm = document.getElementById("unplanned-record-form");
  const addButton = document.getElementById("add-unplanned-record-button");
  const cancelButton = document.getElementById(
    "cancel-unplanned-record-button",
  );
  const itemSelect = document.getElementById("unplanned-record-item");

  // 新しい項目の登録欄
  const showNewItemButton = document.getElementById(
    "show-new-unplanned-item-button",
  );
  const newItemSection = document.getElementById("new-unplanned-item-section");
  const newItemNameInput = document.getElementById("new-unplanned-item-name");
  const saveNewItemButton = document.getElementById(
    "save-new-unplanned-item-button",
  );
  const cancelNewItemButton = document.getElementById(
    "cancel-new-unplanned-item-button",
  );

  // 新しい項目の登録欄を表示
  showNewItemButton.addEventListener("click", () => {
    newItemNameInput.value = "";
    newItemSection.hidden = false;
    newItemNameInput.focus();
  });

  // 新しい項目の登録をキャンセル
  cancelNewItemButton.addEventListener("click", () => {
    newItemNameInput.value = "";
    newItemSection.hidden = true;
  });

  // 新しい項目を保存
  saveNewItemButton.addEventListener("click", async () => {
    try {
      const name = newItemNameInput.value.trim();

      if (!name) {
        alert("項目名を入力してください。");
        return;
      }

      const newItemId = await addItem({
        name,
        methods: [],
        memo: "",
      });

      // 項目選択欄を最新の登録内容に更新
      const items = await getVisibleItems();
      itemSelect.replaceChildren();

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "項目を選択してください";
      itemSelect.appendChild(placeholder);

      items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name;
        itemSelect.appendChild(option);
      });

      // 登録した項目を自動選択
      itemSelect.value = String(newItemId);

      newItemNameInput.value = "";
      newItemSection.hidden = true;

      // 設定画面の項目一覧も更新
      await renderItems();

      alert("項目を登録しました。");
    } catch (error) {
      console.error("新しい項目の登録に失敗しました。", error);
      alert("項目を登録できませんでした。");
    }
  });

  // 登録ボタン
  addButton.addEventListener("click", async () => {
    editingUnplannedRecordId = null;
    // 予定実績の編集状態を解除
    editingPlannedRecordId = null;
    editingPlannedRecordPlanId = null;

    try {
      const items = await getVisibleItems();

      itemSelect.replaceChildren();

      const placeholder = document.createElement("option");
      placeholder.value = "";
      placeholder.textContent = "項目を選択してください";
      itemSelect.appendChild(placeholder);

      items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.id;
        option.textContent = item.name;
        itemSelect.appendChild(option);
      });

      recordForm.reset();

      // 今日の日付を設定
      document.getElementById("unplanned-record-date").value =
        selectedRecordDate;

      formSection.hidden = false;

      formSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    } catch (error) {
      console.error("予定外の実績フォームを開けませんでした。", error);
      alert("フォームを開けませんでした。");
    }
  });

  // 予定外の実績を保存
  recordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const status = document.getElementById("unplanned-record-status").value;
      const durationValue = document.getElementById(
        "unplanned-record-duration",
      ).value;

      // 予定外の実績データを作成
      const recordData = {
        planId: null,
        date: document.getElementById("unplanned-record-date").value,
        itemId: Number(itemSelect.value),
        status,
        content: document.getElementById("unplanned-record-content").value,
        method: document.getElementById("unplanned-record-method").value,
        duration: durationValue === "" ? null : Number(durationValue),
        reason: document.getElementById("unplanned-record-reason").value,
        memo: document.getElementById("unplanned-record-memo").value,
      };

      if (editingUnplannedRecordId !== null) {
        // 既存の予定外実績を更新
        await updateRecord(editingUnplannedRecordId, recordData);
      } else {
        // 新しい予定外実績を登録
        await addRecord(recordData);
      }

      await renderTodayRecords();

      recordForm.reset();
      formSection.hidden = true;
      editingUnplannedRecordId = null;
    } catch (error) {
      console.error("予定外の実績の保存に失敗しました。", error);
      alert("実績を保存できませんでした。");
    }
  });

  // キャンセルボタン
  cancelButton.addEventListener("click", () => {
    recordForm.reset();
    formSection.hidden = true;
    editingUnplannedRecordId = null;
  });
}

// 記録画面の予定専用フォームを設定
function setupPlannedRecordForm() {
  const formSection = document.getElementById("planned-record-form-section");
  const recordForm = document.getElementById("planned-record-form");
  const cancelButton = document.getElementById("cancel-planned-record-button");

  // 予定実績を保存
  recordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      if (editingPlannedRecordPlanId === null) {
        alert("対象の予定が指定されていません。");
        return;
      }

      // 編集対象の予定を取得
      const plans = await getPlansByDate(selectedRecordDate);
      const plan = plans.find((plan) => plan.id === editingPlannedRecordPlanId);

      if (!plan) {
        alert("対象の予定が見つかりません。");
        return;
      }

      const status = document.getElementById("planned-record-status").value;
      const durationValue = document.getElementById(
        "planned-record-duration",
      ).value;

      // 予定に紐づく実績データを作成
      const recordData = {
        planId: plan.id,
        date: plan.date,
        itemId: plan.itemId,
        status,
        content: document.getElementById("planned-record-content").value,
        method: document.getElementById("planned-record-method").value,
        duration: durationValue === "" ? null : Number(durationValue),
        reason: document.getElementById("planned-record-reason").value,
        memo: document.getElementById("planned-record-memo").value,
      };

      // 既存の実績があれば更新、なければ新規登録
      if (editingPlannedRecordId !== null) {
        await updateRecord(editingPlannedRecordId, recordData);
      } else {
        await addRecord(recordData);
      }

      // 予定の状態も更新
      const statusLabels = {
        completed: "実施済み",
        partial: "一部実施",
        not_done: "未実施",
        postponed: "延期",
        cancelled: "中止",
      };

      await updatePlanStatus(plan.id, statusLabels[status]);

      // フォームを閉じて編集状態を解除
      recordForm.reset();
      formSection.hidden = true;
      editingPlannedRecordId = null;
      editingPlannedRecordPlanId = null;

      // 記録画面とホーム画面を更新
      await renderTodayPlans();
      await renderTodayRecords();

      alert("実績を保存しました。");
    } catch (error) {
      console.error("予定実績の保存に失敗しました。", error);
      alert("実績を保存できませんでした。");
    }
  });

  // キャンセルボタン
  cancelButton.addEventListener("click", () => {
    recordForm.reset();
    formSection.hidden = true;
    editingPlannedRecordId = null;
    editingPlannedRecordPlanId = null;
  });
}

// 実績入力フォームの設定
function setupRecordForm() {
  const formSection = document.getElementById("record-form-section");
  const recordForm = document.getElementById("record-form");
  const cancelButton = document.getElementById("cancel-record-button");

  // キャンセルボタン
  cancelButton.addEventListener("click", () => {
    recordForm.reset();
    formSection.hidden = true;
    recordingPlanId = null;
  });

  // 予定に紐づく実績の保存
  recordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (recordingPlanId === null) {
      alert("対象の予定が指定されていません。");
      return;
    }

    try {
      const plans = await getPlansByDate(selectedRecordDate);
      const plan = plans.find((p) => p.id === recordingPlanId);

      if (!plan) {
        alert("対象の予定が見つかりません。");
        return;
      }

      const status = document.getElementById("record-status").value;
      const durationValue = document.getElementById("record-duration").value;

      const recordData = {
        planId: plan.id,
        date: plan.date,
        itemId: plan.itemId,
        status,
        content: document.getElementById("record-content").value,
        method: document.getElementById("record-method").value,
        duration: durationValue === "" ? null : Number(durationValue),
        reason: document.getElementById("record-reason").value,
        memo: document.getElementById("record-memo").value,
      };

      const records = await getRecordsByDate(plan.date);
      const existingRecord = records.find(
        (record) => record.planId === plan.id,
      );

      if (existingRecord) {
        await updateRecord(existingRecord.id, recordData);
      } else {
        await addRecord(recordData);
      }

      const statusLabels = {
        completed: "実施済み",
        partial: "一部実施",
        not_done: "未実施",
        postponed: "延期",
        cancelled: "中止",
      };

      await updatePlanStatus(plan.id, statusLabels[status]);

      recordForm.reset();
      formSection.hidden = true;
      recordingPlanId = null;

      await renderTodayPlans();
      await renderTodayRecords();

      alert("実績を保存しました。");
    } catch (error) {
      console.error("実績の保存に失敗しました。", error);
      alert("実績を保存できませんでした。");
    }
  });
}

// アプリ起動
initializeApp();
