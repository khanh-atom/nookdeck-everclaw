import markSvg from "../docs/brand/nookdeck-mark.svg" with { type: "text" };
import { languageOfLocale, type Language } from "./i18n";

const TEXT: Record<Language, { title: string; lead: string; open: string; back: string; lang: string }> = {
  en: {
    title: "Management page is only on the computer",
    lead: "For safety, Nookdeck's management page only opens on the computer it runs on.",
    open: "Open this address on that computer:",
    back: "Back to the phone panel",
    lang: "en",
  },
  vi: {
    title: "Trang quản lý chỉ mở được trên máy tính",
    lead: "Vì an toàn, trang quản lý của Nookdeck chỉ mở được trên chính máy tính đang chạy nó.",
    open: "Hãy mở địa chỉ này trên máy tính đó:",
    back: "Quay lại bảng điều khiển trên điện thoại",
    lang: "vi",
  },
  zh: {
    title: "管理页面只能在电脑上打开",
    lead: "为了安全，Nookdeck 的管理页面只能在运行它的那台电脑上打开。",
    open: "请在那台电脑上打开此地址：",
    back: "返回手机控制面板",
    lang: "zh",
  },
  fr: {
    title: "La page de gestion ne s'ouvre que sur l'ordinateur",
    lead: "Par sécurité, la page de gestion de Nookdeck ne s'ouvre que sur l'ordinateur où il tourne.",
    open: "Ouvrez cette adresse sur cet ordinateur :",
    back: "Retour au panneau du téléphone",
    lang: "fr",
  },
  pt: {
    title: "A página de gerenciamento só abre no computador",
    lead: "Por segurança, a página de gerenciamento do Nookdeck só abre no computador em que ele está rodando.",
    open: "Abra este endereço nesse computador:",
    back: "Voltar ao painel do celular",
    lang: "pt-BR",
  },
};

/** The language of the page: the saved theme language when there is one, else the browser's Accept-Language. */
export function pickLanguage(themeLanguage: unknown, acceptLanguage: string | null): Language {
  if (typeof themeLanguage === "string" && Object.hasOwn(TEXT, themeLanguage)) return themeLanguage as Language;
  return languageOfLocale((acceptLanguage ?? "").split(/[,;]/)[0]); // the first (preferred) language: fr-CA, pt-PT and pt-BR count too
}

/** A request for a page (not the JSON API) that the localhost guard refused. */
export function wantsPage(method: string, path: string): boolean {
  return (method === "GET" || method === "HEAD") && !path.startsWith("/api/");
}

/**
 * Run in the 403 page. EverClaw's Remote access shows its apps at this computer's network address, so the management
 * page refuses them. When the page is inside EverClaw, it asks EverClaw (its `everclaw:app-chat` bridge) to open the
 * app through EverClaw's proxy instead. The proxy reaches Nookdeck from this computer and on Remote access admits only
 * browsers signed in to EverClaw, so the server's localhost-only rule decides as before and nothing here grants access.
 * Only the availability probe goes to any origin; the proxy request goes to the EverClaw that answered. No reply: the
 * page stays as it is.
 */
export const EVERCLAW_PROXY_SCRIPT = `(function () {
  if (window.parent === window) return;
  var CHANNEL = "everclaw:app-chat";
  function ask(action, origin, ms) {
    return new Promise(function (resolve, reject) {
      var id = Array.prototype.map.call(window.crypto.getRandomValues(new Uint8Array(16)), function (b) { return (b + 256).toString(16).slice(1); }).join("");
      var timer;
      function receive(event) {
        var data = event.data;
        if (event.source !== window.parent || (origin !== "*" && event.origin !== origin)
          || !data || data.type !== CHANNEL + ":result" || data.id !== id) return;
        clearTimeout(timer);
        window.removeEventListener("message", receive);
        if (data.ok === false) reject(new Error(data.error || "EverClaw refused the request."));
        else resolve(event.origin);
      }
      window.addEventListener("message", receive);
      timer = setTimeout(function () { window.removeEventListener("message", receive); reject(new Error("EverClaw did not answer.")); }, ms);
      window.parent.postMessage({ type: CHANNEL, id: id, action: action }, origin);
    });
  }
  ask("availability", "*", 3000).then(function (origin) { return ask("proxy", origin, 20000); }).catch(function () {});
})();`;

/** The HTML 403 shown to a browser on another machine instead of raw JSON. */
export function forbiddenPage(port: number, lang: Language): string {
  const x = TEXT[lang];
  const url = `http://localhost:${Number(port) | 0}/manage/`;
  const mark = markSvg.replace(/<svg /, '<svg class="mark" aria-hidden="true" ');
  return `<!doctype html>
<html lang="${x.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${x.title} - Nookdeck</title>
<style>
  :root { color-scheme: dark; --bg: #0b0d10; --card: #12161b; --line: #232a32; --text: #e8edf2; --dim: #9aa6b2; --key: #22d3ee; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: var(--bg); color: var(--text); font: 16px/1.55 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  main { width: 100%; max-width: 520px; background: var(--card); border: 1px solid var(--line); border-radius: 20px; padding: 32px 28px; }
  .mark { width: 56px; height: 56px; display: block; margin-bottom: 20px; }
  h1 { margin: 0 0 10px; font-size: 22px; line-height: 1.25; letter-spacing: -0.01em; }
  p { margin: 0 0 18px; color: var(--dim); }
  code { display: block; margin: 0 0 22px; padding: 12px 14px; border-radius: 12px; background: #0b0d10; border: 1px solid var(--line); color: var(--key); font: 15px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; word-break: break-all; user-select: all; }
  a { color: var(--key); text-decoration: none; font-weight: 600; }
  a:hover, a:focus-visible { text-decoration: underline; }
</style>
</head>
<body>
<main>
${mark}
<h1>${x.title}</h1>
<p>${x.lead}</p>
<p>${x.open}</p>
<code>${url}</code>
<a href="/">${x.back}</a>
</main>
<script>${EVERCLAW_PROXY_SCRIPT}</script>
</body>
</html>
`;
}
