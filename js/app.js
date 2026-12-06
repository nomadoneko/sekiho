
/* =========================
   積歩 SEKIHO
   アプリ全体の管理
========================= */

import { openDB } from "./db.js";

import {
  addItem,
  updateItem,
  getItems,
  setItemVisibility,
  removeItem
} from "./items.js";

import {
  getFixedMemo,
  saveFixedMemo,
  deleteFixedMemo,
  setFixedMemoVisibility
} from "./settings.js";

// 現在編集中の項目ID
let editingItemId = null;

/* -------------------------
   アプリの初期化
------------------------- */

async function initializeApp() {
  try {
    await openDB();

    console.log("積歩：データベースに接続しました。");

    setupNavigation();
    setupItemForm();
    setupFixedMemoForm();

    await renderItems();
    await renderFixedMemo();

  } catch (error) {
    console.error("アプリの初期化に失敗しました。", error);
    alert("アプリの起動に失敗しました。");
  }
}

/* -------------------------
   画面切り替え
------------------------- */

function setupNavigation() {
  const navButtons = document.querySelectorAll(".nav-item");

  navButtons.forEach(button => {
    button.addEventListener("click", () => {
      const pageName = button.dataset.page;

      // すべての画面を非表示
      document.querySelectorAll(".page").forEach(page => {
        page.hidden = true;
      });

      // 選択した画面を表示
      const targetPage = document.getElementById(`${pageName}-page`);

      if (targetPage) {
        targetPage.hidden = false;
      }

      // 選択中のナビゲーションを変更
      navButtons.forEach(nav => {
        nav.classList.remove("active");
      });

      button.classList.add("active");
    });
  });
}

/* -------------------------
   項目登録フォーム
------------------------- */

function setupItemForm() {
  const form = document.getElementById("item-form");
  const cancelButton = document.getElementById("cancel-item-edit");

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document.getElementById("item-name").value;

    const methodsText =
      document.getElementById("item-methods").value;

    const memo =
      document.getElementById("item-memo").value;

    const itemData = {
      name,
      methods: methodsText
        .split("\n")
        .map(method => method.trim())
        .filter(method => method !== ""),
      memo
    };

    try {
      if (editingItemId === null) {
        await addItem(itemData);
        alert("項目を登録しました。");
      } else {
        const currentItems = await getItems();
        const currentItem = currentItems.find(
          item => item.id === editingItemId
        );

        await updateItem(editingItemId, {
          ...itemData,
          hidden: currentItem?.hidden ?? false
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

  document.getElementById("save-item-button").textContent =
    "項目を登録する";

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

  items.forEach(item => {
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
      methods.textContent =
        "方法：" + item.methods.join("、");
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
    visibilityButton.textContent =
      item.hidden ? "再表示" : "非表示";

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
    `「${item.name}」を削除しますか？\nこの操作は取り消せません。`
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

  document.getElementById("item-name").value =
    item.name;

  document.getElementById("item-methods").value =
    (item.methods || []).join("\n");

  document.getElementById("item-memo").value =
    item.memo || "";

  document.getElementById("save-item-button").textContent =
    "変更を保存する";

  document.getElementById("cancel-item-edit").hidden = false;

  // フォームが見える位置へ移動
  document.getElementById("item-form").scrollIntoView({
    behavior: "smooth",
    block: "start"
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

  const toggleButton =
    document.getElementById("toggle-fixed-memo-button");

  const deleteButton =
    document.getElementById("delete-fixed-memo-button");

  form.addEventListener("submit", async event => {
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
      "固定メモを削除しますか？\nこの操作は取り消せません。"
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

// アプリ起動
initializeApp();
