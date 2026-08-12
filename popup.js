// 開発中は localhost、本番運用に切り替えるときはここを書き換える
const APP_BASE_URL = "https://asterism.dougu.dev";

const statusEl = document.getElementById("status");
const linkEl = document.getElementById("link");

function showLoginRequired() {
  statusEl.textContent = "ログインが必要です";
  linkEl.href = `${APP_BASE_URL}/sign-in`;
  linkEl.textContent = "ログインする →";
  linkEl.hidden = false;
}

async function main() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab?.url) {
    statusEl.textContent = "保存できませんでした";
    return;
  }

  try {
    const res = await fetch(`${APP_BASE_URL}/api/items`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: tab.url }),
    });

    if (res.ok) {
      const data = await res.json();
      statusEl.textContent = "保存しました";
      linkEl.href = `${APP_BASE_URL}/item/${data.id}`;
      linkEl.textContent = "Asterismで見る →";
      linkEl.hidden = false;
    } else if (res.status === 401) {
      showLoginRequired();
    } else {
      statusEl.textContent = "保存に失敗しました";
    }
  } catch {
    // セッションが古い場合、ClerkのミドルウェアがAPIホスト外のフロントエンドAPI
    // ドメインへリダイレクトすることがある。そのドメインはhost_permissionsに
    // 含まれないためfetchは通信エラーとして失敗するが、実質的には未ログインと
    // 同じ状態なので401と同じ扱いにする。
    showLoginRequired();
  }
}

main();
