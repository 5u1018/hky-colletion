/* ==========================================================================
   黄可怡 · 作品集 — 交互与作品管理
   - 默认展示 8 件示例作品（影像 / 图像 / 链接 / 文档）
   - 作品资料保存在 localStorage；上传的图片 / 视频 / 文档保存在 IndexedDB
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Constants
     ------------------------------------------------------------------------ */

  const CATEGORIES = {
    video: { label: "影像", en: "Video", detail: "影像 / 视频" },
    image: { label: "图像", en: "Image", detail: "图像 / 图片" },
    link: { label: "链接", en: "Link", detail: "链接 / 外部页面" },
    document: { label: "文档", en: "Document", detail: "文档 / 文件" }
  };
  const CATEGORY_ORDER = ["video", "image", "link", "document"];
  const STORAGE_KEYS = {
    works: "hky-portfolio-works-v1",
    profile: "hky-portfolio-profile-v1"
  };
  const DB_NAME = "hky-portfolio-files-v1";
  const DB_STORE = "files";

  const DEFAULT_PROFILE = {
    name: "黄可怡",
    english: "Huang Keyi",
    role: "创作者 · 记录者",
    bio: "把每一次提交，整理成一份可以翻阅的档案。",
    aboutLead: "你好，我是黄可怡。",
    email: "1811257989@qq.com"
  };

  const DEFAULT_WORKS = [
    {
      id: "demo-moment",
      title: "一瞬",
      category: "video",
      year: "2026",
      role: "导演 / 剪辑",
      description: "花开的过程被放慢成十秒。一次关于时间、耐心与微小变化的实验影像。",
      cover: "assets/covers/moment-01.jpg",
      src: "assets/videos/moment.mp4",
      fileName: "moment.mp4",
      mime: "video/mp4",
      linkLabel: "",
      tags: ["实验影像", "慢镜头", "时间"],
      featured: true,
      createdAt: "2026-12-18T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-light",
      title: "光的形状",
      category: "image",
      year: "2025",
      role: "摄影 / 构成",
      description: "午后三点，光替房间画了一条线。用最少的元素，记录一束光在空间里停留的样子。",
      cover: "assets/covers/light.svg",
      src: "assets/covers/light.svg",
      fileName: "light.svg",
      mime: "image/svg+xml",
      linkLabel: "",
      tags: ["静物", "光影", "极简"],
      featured: true,
      createdAt: "2026-12-12T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-notes",
      title: "田野笔记：观察的十二种方式",
      category: "document",
      year: "2026",
      role: "撰文 / 排版",
      description: "一份关于“如何观看”的练习手册，整理了十二个随时可以开始的观察入口。",
      cover: "assets/covers/notes.svg",
      src: "assets/docs/field-notes.pdf",
      fileName: "田野笔记-观察的十二种方式.pdf",
      mime: "application/pdf",
      linkLabel: "",
      tags: ["手册", "观察", "PDF"],
      featured: true,
      createdAt: "2026-12-08T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-arena",
      title: "灵感采集簿",
      category: "link",
      year: "2026",
      role: "收藏 / 整理",
      description: "我的数字花园：把看到的、喜欢的、想记住的视觉片段，按主题收进同一个频道。",
      cover: "assets/covers/arena.svg",
      src: "https://www.are.na/",
      fileName: "",
      mime: "",
      linkLabel: "Are.na",
      tags: ["灵感", "收藏", "持续更新"],
      featured: false,
      createdAt: "2026-11-26T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-city",
      title: "城市切片",
      category: "image",
      year: "2025",
      role: "插画 / 平面构成",
      description: "把楼宇、窗格与落日重新拼贴，寻找城市里秩序与偶然之间的缝隙。",
      cover: "assets/covers/city.svg",
      src: "assets/covers/city.svg",
      fileName: "city.svg",
      mime: "image/svg+xml",
      linkLabel: "",
      tags: ["城市", "几何", "拼贴"],
      featured: false,
      createdAt: "2026-11-10T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-spring",
      title: "一页春天",
      category: "image",
      year: "2024",
      role: "纸本拼贴",
      description: "把春天夹进书里，等它慢慢变干。一次关于植物、纸张与时间的纸本练习。",
      cover: "assets/covers/spring.svg",
      src: "assets/covers/spring.svg",
      fileName: "spring.svg",
      mime: "image/svg+xml",
      linkLabel: "",
      tags: ["植物", "纸本", "拼贴"],
      featured: false,
      createdAt: "2026-10-22T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-typewolf",
      title: "Typewolf：字体与网页排版灵感索引",
      category: "link",
      year: "2025",
      role: "收藏 / 参考",
      description: "每次做版式前都会先翻一翻的字体参考站，按字体与风格整理了大量真实网页案例。",
      cover: "assets/covers/typewolf.svg",
      src: "https://www.typewolf.com/",
      fileName: "",
      mime: "",
      linkLabel: "Typewolf",
      tags: ["字体", "排版", "参考"],
      featured: false,
      createdAt: "2026-09-15T10:00:00+08:00",
      isDemo: true
    },
    {
      id: "demo-statement",
      title: "创作自述 2026",
      category: "document",
      year: "2026",
      role: "撰文",
      description: "关于为什么记录、正在做的事，以及接下来想继续深入的方向。",
      cover: "assets/covers/statement.svg",
      src: "assets/docs/statement.pdf",
      fileName: "创作自述-2026.pdf",
      mime: "application/pdf",
      linkLabel: "",
      tags: ["自述", "创作观", "PDF"],
      featured: false,
      createdAt: "2026-08-30T10:00:00+08:00",
      isDemo: true
    }
  ];

  const ICONS = {
    video: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 9.2v5.6l4.6-2.8L10 9.2Z" fill="currentColor"/></svg>',
    image: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="8.6" cy="9.6" r="1.5" fill="currentColor"/><path d="m4.5 17 4.8-4.6 3.5 3.4 2.8-2.6 4 3.8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.2 13.8a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1.4 1.4M13.8 10.2a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1.4-1.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    document: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 3.5h7l4 4v13h-11v-17Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M13.5 3.5v4h4M9.5 12h5M9.5 15.5h5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13l10.5-6.5L8.5 5.5Z" fill="currentColor"/></svg>',
    arrowUpRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowUp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0-5 5m5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0-5-5m5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.6 2.5 5.3 5.8.8-4.2 4.1 1 5.8-5.1-2.8-5.1 2.8 1-5.8-4.2-4.1 5.8-.8L12 3.6Z" fill="currentColor"/></svg>',
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4l10.5-10.5a2.12 2.12 0 0 0-3-3L5 17v3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m13.5 7.5 3 3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.5h5V7M7 7l.8 12.5h8.4L17 7M10 10.5v6M14 10.5v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8v5m0 3.2v.1M12 3.5 2.8 19.5h18.4L12 3.5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  /* ------------------------------------------------------------------------
     State & DOM
     ------------------------------------------------------------------------ */

  const state = {
    works: [],
    profile: Object.assign({}, DEFAULT_PROFILE),
    filter: "all",
    activeTab: "add",
    editingId: null,
    sourceModes: { video: "upload", image: "upload", document: "upload" },
    drawerOpen: false,
    lastFocused: null
  };

  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));

  const els = {
    siteHeader: $("#siteHeader"),
    brandMark: $("#brandMark"),
    brandName: $("#brandName"),
    heroRole: $("#heroRole"),
    heroPeriod: $("#heroPeriod"),
    heroName: $("#heroName"),
    heroEnglish: $("#heroEnglish"),
    heroBio: $("#heroBio"),
    heroFeature: $("#heroFeature"),
    heroStats: $("#heroStats"),
    filterBar: $("#filterBar"),
    worksGrid: $("#worksGrid"),
    worksEmpty: $("#worksEmpty"),
    emptyTitle: $("#emptyTitle"),
    emptyText: $("#emptyText"),
    emptyAddBtn: $("#emptyAddBtn"),
    aboutLead: $("#aboutLead"),
    factName: $("#factName"),
    factEmail: $("#factEmail"),
    footerEmail: $("#footerEmail"),
    copyEmailBtn: $("#copyEmailBtn"),
    yearNow: $("#yearNow"),
    openAdminBtn: $("#openAdminBtn"),
    footerAdminBtn: $("#footerAdminBtn"),
    workDialog: $("#workDialog"),
    dialogClose: $("#dialogClose"),
    dialogMedia: $("#dialogMedia"),
    dialogInfo: $("#dialogInfo"),
    adminLayer: $("#adminLayer"),
    adminDrawer: $("#adminDrawer"),
    drawerClose: $("#drawerClose"),
    drawerBody: $("#drawerBody"),
    manageCount: $("#manageCount"),
    workForm: $("#workForm"),
    editId: $("#editId"),
    workTitle: $("#workTitle"),
    workYear: $("#workYear"),
    workRole: $("#workRole"),
    workDesc: $("#workDesc"),
    descCount: $("#descCount"),
    workTags: $("#workTags"),
    workFeatured: $("#workFeatured"),
    videoFile: $("#videoFile"),
    videoFileName: $("#videoFileName"),
    videoUrl: $("#videoUrl"),
    imageFile: $("#imageFile"),
    imageFileName: $("#imageFileName"),
    imageUrl: $("#imageUrl"),
    linkUrl: $("#linkUrl"),
    linkName: $("#linkName"),
    documentFile: $("#documentFile"),
    documentFileName: $("#documentFileName"),
    documentUrl: $("#documentUrl"),
    coverFile: $("#coverFile"),
    coverFileName: $("#coverFileName"),
    coverUrl: $("#coverUrl"),
    coverHint: $("#coverHint"),
    submitWorkBtn: $("#submitWorkBtn"),
    cancelEditBtn: $("#cancelEditBtn"),
    manageList: $("#manageList"),
    resetBtn: $("#resetBtn"),
    profileForm: $("#profileForm"),
    profileName: $("#profileName"),
    profileEnglish: $("#profileEnglish"),
    profileRole: $("#profileRole"),
    profileBio: $("#profileBio"),
    profileAbout: $("#profileAbout"),
    profileEmail: $("#profileEmail"),
    toastRegion: $("#toastRegion")
  };

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function deepClone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function uid(prefix) {
    return (prefix || "work") + "-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function isValidHttpUrl(value) {
    try {
      const url = new URL(String(value).trim());
      return url.protocol === "http:" || url.protocol === "https:";
    } catch (err) {
      return false;
    }
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
  }

  function domainOf(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (err) {
      return "";
    }
  }

  function stripHash(url) {
    return String(url || "").split("#")[0];
  }

  function pathNoQuery(url) {
    return stripHash(url).split("?")[0];
  }

  function formatYearMonth(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "—";
    return date.getFullYear() + "." + String(date.getMonth() + 1).padStart(2, "0");
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return "—";
    return date.getFullYear() + "." + String(date.getMonth() + 1).padStart(2, "0") + "." + String(date.getDate()).padStart(2, "0");
  }

  function formatFileSize(bytes) {
    if (!Number.isFinite(bytes) || bytes <= 0) return "";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function parseTags(raw) {
    const seen = new Set();
    const result = [];
    String(raw || "").split(/[,，、;；]/).forEach(function (item) {
      const tag = item.trim().replace(/^#/, "");
      if (tag && !seen.has(tag)) {
        seen.add(tag);
        result.push(tag.slice(0, 16));
      }
    });
    return result.slice(0, 8);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function scrollToWorks() {
    const target = $("#works");
    if (!target) return;
    target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }

  /* ------------------------------------------------------------------------
     Persistence — localStorage for metadata, IndexedDB for uploaded files
     ------------------------------------------------------------------------ */

  function loadProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.profile);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return Object.assign({}, DEFAULT_PROFILE, parsed);
        }
      }
    } catch (err) {
      console.warn("读取基本资料失败", err);
    }
    return Object.assign({}, DEFAULT_PROFILE);
  }

  function normalizeWork(raw) {
    const source = raw && typeof raw === "object" ? raw : {};
    return {
      id: String(source.id || uid()),
      title: String(source.title || "未命名作品"),
      category: CATEGORIES[source.category] ? source.category : "image",
      year: String(source.year || ""),
      role: String(source.role || ""),
      description: String(source.description || ""),
      cover: typeof source.cover === "string" ? source.cover : "",
      coverKey: source.coverKey || null,
      src: typeof source.src === "string" ? source.src : "",
      srcKey: source.srcKey || null,
      linkLabel: String(source.linkLabel || ""),
      fileName: String(source.fileName || ""),
      mime: String(source.mime || ""),
      tags: Array.isArray(source.tags) ? source.tags.map(String).filter(Boolean).slice(0, 8) : [],
      featured: Boolean(source.featured),
      createdAt: source.createdAt || new Date().toISOString(),
      updatedAt: source.updatedAt || source.createdAt || new Date().toISOString(),
      isDemo: Boolean(source.isDemo)
    };
  }

  function loadWorks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.works);
      if (raw === null) return deepClone(DEFAULT_WORKS);
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map(normalizeWork);
    } catch (err) {
      console.warn("读取作品数据失败，已使用示例数据", err);
    }
    return deepClone(DEFAULT_WORKS);
  }

  function saveWorks() {
    try {
      const clean = state.works.map(function (work) {
        const copy = Object.assign({}, work);
        delete copy._coverUrl;
        delete copy._srcUrl;
        return copy;
      });
      localStorage.setItem(STORAGE_KEYS.works, JSON.stringify(clean));
      return true;
    } catch (err) {
      console.warn("保存作品数据失败", err);
      return false;
    }
  }

  function saveProfile() {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(state.profile));
      return true;
    } catch (err) {
      console.warn("保存基本资料失败", err);
      return false;
    }
  }

  let dbPromise = null;
  const urlCache = new Map();

  function openDB() {
    if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB unavailable"));
    if (!dbPromise) {
      dbPromise = new Promise(function (resolve, reject) {
        const request = indexedDB.open(DB_NAME, 1);
        request.onupgradeneeded = function () {
          const db = request.result;
          if (!db.objectStoreNames.contains(DB_STORE)) db.createObjectStore(DB_STORE);
        };
        request.onsuccess = function () {
          resolve(request.result);
        };
        request.onerror = function () {
          reject(request.error || new Error("无法打开本地文件库"));
        };
      });
    }
    return dbPromise;
  }

  function idbPut(key, blob) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).put(blob, key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error("文件保存失败")); };
        tx.onabort = function () { reject(tx.error || new Error("文件保存被中断")); };
      });
    });
  }

  function idbGet(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(DB_STORE, "readonly");
        const req = tx.objectStore(DB_STORE).get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { reject(req.error || new Error("文件读取失败")); };
      });
    });
  }

  function idbDelete(key) {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).delete(key);
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error("文件删除失败")); };
        tx.onabort = function () { reject(tx.error || new Error("文件删除被中断")); };
      });
    });
  }

  function idbClear() {
    return openDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        const tx = db.transaction(DB_STORE, "readwrite");
        tx.objectStore(DB_STORE).clear();
        tx.oncomplete = function () { resolve(); };
        tx.onerror = function () { reject(tx.error || new Error("文件库清理失败")); };
        tx.onabort = function () { reject(tx.error || new Error("文件库清理被中断")); };
      });
    });
  }

  function getObjectURL(key, blob) {
    if (urlCache.has(key)) return urlCache.get(key);
    const url = URL.createObjectURL(blob);
    urlCache.set(key, url);
    return url;
  }

  function revokeKey(key) {
    if (!key) return;
    if (urlCache.has(key)) {
      try { URL.revokeObjectURL(urlCache.get(key)); } catch (err) { /* ignore */ }
      urlCache.delete(key);
    }
  }

  async function discardKey(key) {
    if (!key) return;
    revokeKey(key);
    try { await idbDelete(key); } catch (err) { /* ignore */ }
  }

  async function hydrateMedia(works) {
    await Promise.all(works.map(async function (work) {
      if (work.coverKey && !work._coverUrl) {
        try {
          const blob = await idbGet(work.coverKey);
          if (blob) work._coverUrl = getObjectURL(work.coverKey, blob);
        } catch (err) { /* ignore */ }
      }
      if (work.srcKey && !work._srcUrl) {
        try {
          const blob = await idbGet(work.srcKey);
          if (blob) work._srcUrl = getObjectURL(work.srcKey, blob);
        } catch (err) { /* ignore */ }
      }
    }));
  }

  /* ------------------------------------------------------------------------
     Media helpers
     ------------------------------------------------------------------------ */

  const COVER_PALETTES = {
    video: { bg: "#28211e", fg: "#f6ebdd", sub: "rgba(246,235,221,.72)", accent: "#d4674c" },
    image: { bg: "#e5dccb", fg: "#1e1b17", sub: "rgba(30,27,23,.66)", accent: "#c4492d" },
    link: { bg: "#dce4d6", fg: "#1f2d25", sub: "rgba(31,45,37,.66)", accent: "#46604f" },
    document: { bg: "#ede4d3", fg: "#221f1b", sub: "rgba(34,31,27,.64)", accent: "#c4492d" }
  };

  function makeFallbackCover(work) {
    const category = CATEGORIES[work.category] ? work.category : "image";
    const cat = CATEGORIES[category];
    const palette = COVER_PALETTES[category] || COVER_PALETTES.image;
    const title = String(work.title || "未命名作品").trim() || "未命名作品";
    const year = String(work.year || "").trim();

    let maxChars = 6;
    let fontSize = 124;
    if (title.length > 12) { maxChars = 8; fontSize = 92; }
    if (title.length > 24) { maxChars = 7; fontSize = 74; }
    const lines = [];
    for (let i = 0; i < title.length && lines.length < 3; i += maxChars) {
      lines.push(title.slice(i, i + maxChars));
    }
    if (title.length > maxChars * 3) lines[2] = lines[2].slice(0, maxChars - 1) + "…";
    if (lines.length === 3) fontSize = Math.min(fontSize, 76);
    const lineHeight = Math.round(fontSize * 1.28);
    const startY = 1010 - (lines.length - 1) * lineHeight;

    const titleSvg = lines.map(function (line, index) {
      return '<text x="82" y="' + (startY + index * lineHeight) + '" font-size="' + fontSize + '" font-weight="600" letter-spacing="4">' + escapeHTML(line) + "</text>";
    }).join("");

    const svg = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1200">',
      "<defs>",
      '<filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.84" numOctaves="3" seed="9" stitchTiles="stitch" result="n"/><feColorMatrix in="n" type="saturate" values="0"/></filter>',
      "</defs>",
      '<rect width="1600" height="1200" fill="' + palette.bg + '"/>',
      '<circle cx="1236" cy="392" r="268" fill="' + palette.accent + '"/>',
      '<circle cx="1236" cy="392" r="196" fill="none" stroke="' + palette.fg + '" stroke-width="2" opacity="0.24"/>',
      '<circle cx="1236" cy="392" r="92" fill="' + palette.bg + '" opacity="0.9"/>',
      '<circle cx="1236" cy="392" r="34" fill="' + palette.accent + '"/>',
      '<g font-family="\'Noto Sans SC\', \'Microsoft YaHei\', Arial, sans-serif" fill="' + palette.sub + '" font-size="22" letter-spacing="5">',
      '<text x="82" y="102">黄可怡 / 作品集</text>',
      '<text x="1518" y="102" text-anchor="end">' + escapeHTML(year || cat.en.toUpperCase()) + "</text>",
      "</g>",
      '<g font-family="\'Noto Serif SC\', \'Songti SC\', SimSun, Georgia, serif" fill="' + palette.fg + '">',
      '<text x="78" y="352" font-size="184" font-weight="600" letter-spacing="12">' + escapeHTML(cat.label) + "</text>",
      '<text x="88" y="438" font-family="Georgia, \'Times New Roman\', serif" font-style="italic" font-size="56" fill="' + palette.accent + '">' + escapeHTML(cat.en) + " / Selected Work</text>",
      titleSvg,
      "</g>",
      '<line x1="88" y1="482" x2="1512" y2="482" stroke="' + palette.fg + '" stroke-width="1.5" opacity="0.28"/>',
      '<line x1="88" y1="1082" x2="1512" y2="1082" stroke="' + palette.fg + '" stroke-width="1.5" opacity="0.28"/>',
      '<g font-family="\'Noto Sans SC\', \'Microsoft YaHei\', Arial, sans-serif" fill="' + palette.sub + '" font-size="21" letter-spacing="4">',
      '<text x="88" y="1130">PORTFOLIO / ' + escapeHTML(cat.en.toUpperCase()) + "</text>",
      '<text x="1512" y="1130" text-anchor="end">黄可怡 · ' + escapeHTML(year || "作品集") + "</text>",
      "</g>",
      '<rect width="1600" height="1200" filter="url(#g)" opacity="0.14" style="mix-blend-mode:overlay"/>',
      "</svg>"
    ].join("");

    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function coverOf(work) {
    return work._coverUrl || work.cover || makeFallbackCover(work);
  }

  function sourceOf(work) {
    return work._srcUrl || work.src || "";
  }

  function isPdf(work) {
    const srcPath = pathNoQuery(sourceOf(work));
    const file = String(work.fileName || "");
    return work.mime === "application/pdf" || /\.pdf$/i.test(file) || /\.pdf$/i.test(srcPath);
  }

  function getVideoInfo(url) {
    const raw = String(url || "").trim();
    if (!raw) return { kind: "external", src: "" };
    if (/^(blob:|data:)/i.test(raw)) return { kind: "direct", src: raw };
    if (/\.(mp4|webm|ogv|ogg|m4v)(\?.*)?$/i.test(pathNoQuery(raw))) return { kind: "direct", src: raw };

    try {
      const parsed = new URL(raw);
      const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
      if (host === "youtu.be") {
        const id = parsed.pathname.split("/").filter(Boolean)[0];
        if (id) return { kind: "iframe", src: "https://www.youtube.com/embed/" + encodeURIComponent(id) };
      }
      if (host.endsWith("youtube.com")) {
        let id = "";
        if (parsed.pathname === "/watch") id = parsed.searchParams.get("v") || "";
        else {
          const match = parsed.pathname.match(/^\/(?:shorts|embed)\/([\w-]+)/);
          if (match) id = match[1];
        }
        if (id) return { kind: "iframe", src: "https://www.youtube.com/embed/" + encodeURIComponent(id) };
      }
      if (host.endsWith("bilibili.com")) {
        const match = raw.match(/\/(BV[0-9A-Za-z]+)/);
        if (match) return { kind: "iframe", src: "https://player.bilibili.com/player.html?bvid=" + match[1] + "&page=1&high_quality=1&danmaku=0" };
      }
    } catch (err) { /* ignore */ }
    return { kind: "external", src: raw };
  }

  function captureVideoFrame(file) {
    return new Promise(function (resolve) {
      const url = URL.createObjectURL(file);
      const video = document.createElement("video");
      let settled = false;
      let timer = null;

      function finish(blob) {
        if (settled) return;
        settled = true;
        if (timer) clearTimeout(timer);
        try { URL.revokeObjectURL(url); } catch (err) { /* ignore */ }
        video.removeAttribute("src");
        try { video.load(); } catch (err) { /* ignore */ }
        resolve(blob || null);
      }

      timer = setTimeout(function () { finish(null); }, 4000);
      video.preload = "metadata";
      video.muted = true;
      video.playsInline = true;
      video.src = url;

      video.onloadedmetadata = function () {
        const duration = Number.isFinite(video.duration) ? video.duration : 1;
        const seekTo = Math.min(Math.max(duration * 0.15, 0.1), 1.5);
        try { video.currentTime = seekTo; } catch (err) { finish(null); }
      };

      video.onseeked = function () {
        try {
          const width = video.videoWidth || 1280;
          const height = video.videoHeight || 720;
          const scale = Math.min(1, 1600 / width);
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          canvas.toBlob(function (blob) { finish(blob); }, "image/jpeg", 0.86);
        } catch (err) {
          finish(null);
        }
      };

      video.onerror = function () { finish(null); };
    });
  }

  /* ------------------------------------------------------------------------
     Rendering — hero, filters, works
     ------------------------------------------------------------------------ */

  function sealText() {
    const name = String(state.profile.name || "可怡").trim();
    return name.length <= 2 ? name : name.slice(-2);
  }

  function applyProfile() {
    const profile = state.profile;
    const name = String(profile.name || DEFAULT_PROFILE.name).trim() || DEFAULT_PROFILE.name;
    const email = String(profile.email || DEFAULT_PROFILE.email).trim() || DEFAULT_PROFILE.email;

    document.title = name + " · 作品集";
    els.brandName.textContent = name;
    els.brandMark.textContent = name.charAt(0) || "黄";
    els.heroName.textContent = name;
    els.heroEnglish.textContent = profile.english || DEFAULT_PROFILE.english;
    els.heroBio.textContent = profile.bio || DEFAULT_PROFILE.bio;
    els.heroRole.textContent = profile.role || DEFAULT_PROFILE.role;
    els.aboutLead.textContent = profile.aboutLead || ("你好，我是" + name + "。");
    els.factName.textContent = name;
    els.factEmail.textContent = email;
    els.factEmail.href = "mailto:" + email;
    els.footerEmail.innerHTML = escapeHTML(email) + " " + ICONS.arrowUpRight;
    els.footerEmail.href = "mailto:" + email;
  }

  function renderHero() {
    const profile = state.profile;
    els.heroRole.textContent = profile.role || DEFAULT_PROFILE.role;

    const eyebrow = $(".eyebrow");
    if (eyebrow) {
      eyebrow.innerHTML = '<span class="eyebrow-line" aria-hidden="true"></span>' +
        escapeHTML(String(profile.english || profile.name || "Huang Keyi").toUpperCase()) + " / SELECTED WORKS";
    }

    const years = state.works.map(function (work) { return Number(work.year); }).filter(function (year) {
      return Number.isInteger(year) && year > 1900 && year < 2200;
    });
    if (years.length) {
      const min = Math.min.apply(null, years);
      const max = Math.max.apply(null, years);
      els.heroPeriod.textContent = min === max ? String(min) : min + " — " + max;
    } else {
      els.heroPeriod.textContent = String(new Date().getFullYear());
    }

    const featured = state.works.find(function (work) { return work.featured; }) || state.works[0];
    if (!featured) {
      els.heroFeature.innerHTML =
        '<div class="feature-top"><span>本期精选</span><span>FEATURED</span></div>' +
        '<div class="feature-empty"><span>空</span><p>作品正在整理中，<br>很快就在这里见面。</p></div>';
    } else {
      const cat = CATEGORIES[featured.category] || CATEGORIES.image;
      const meta = [cat.label, featured.year, featured.role].filter(Boolean).map(escapeHTML).join(" · ");
      els.heroFeature.innerHTML =
        '<div class="feature-top"><span>本期精选</span><span>FEATURED</span></div>' +
        '<button class="feature-cover" type="button" data-open="' + escapeHTML(featured.id) + '" aria-label="查看精选作品：' + escapeHTML(featured.title) + '">' +
          '<img src="' + escapeHTML(coverOf(featured)) + '" alt="' + escapeHTML(featured.title) + ' 封面">' +
          '<span class="feature-badge">' + (ICONS[featured.category] || "") + cat.label + "</span>" +
          '<span class="feature-open">打开作品 ' + ICONS.arrowUpRight + "</span>" +
        "</button>" +
        '<div class="feature-caption">' +
          '<div class="feature-caption-text"><strong>' + escapeHTML(featured.title) + "</strong><small>" + meta + "</small></div>" +
          '<span class="feature-seal" aria-hidden="true">' + escapeHTML(sealText()) + "</span>" +
        "</div>";
    }

    const total = state.works.length;
    const mediaCount = new Set(state.works.map(function (work) { return work.category; })).size;
    const latest = state.works.reduce(function (max, work) {
      const time = Date.parse(work.updatedAt || work.createdAt || "");
      return Number.isFinite(time) ? Math.max(max, time) : max;
    }, 0);

    els.heroStats.innerHTML =
      "<div><dt>收录作品</dt><dd>" + String(total).padStart(2, "0") + "<small>件</small></dd></div>" +
      "<div><dt>覆盖媒介</dt><dd>" + String(mediaCount).padStart(2, "0") + "<small>类</small></dd></div>" +
      "<div><dt>最近更新</dt><dd>" + (latest ? formatYearMonth(latest) : "—") + "</dd></div>" +
      '<div><dt>当前状态</dt><dd class="stat-text"><span class="status-dot" aria-hidden="true"></span>持续收录中</dd></div>';
  }

  function renderFilters() {
    const filters = [{ key: "all", label: "全部" }].concat(CATEGORY_ORDER.map(function (key) {
      return { key: key, label: CATEGORIES[key].label };
    }));

    els.filterBar.innerHTML = filters.map(function (filter) {
      const count = filter.key === "all"
        ? state.works.length
        : state.works.filter(function (work) { return work.category === filter.key; }).length;
      const active = state.filter === filter.key;
      return '<button class="filter-btn' + (active ? " is-active" : "") + '" type="button" data-filter="' + filter.key + '" aria-pressed="' + active + '">' +
        filter.label + '<span class="filter-count">' + String(count).padStart(2, "0") + "</span></button>";
    }).join("");
  }

  function cardHTML(work, index) {
    const cat = CATEGORIES[work.category] || CATEGORIES.image;
    const cover = coverOf(work);
    const tags = (work.tags || []).slice(0, 3).map(function (tag) {
      return '<span class="work-tag">' + escapeHTML(tag) + "</span>";
    }).join("");

    return '<article class="work-card" style="--i:' + index + '">' +
      '<button class="work-cover" type="button" data-open="' + escapeHTML(work.id) + '" aria-label="查看作品：' + escapeHTML(work.title) + '">' +
        '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面" loading="lazy">' +
        '<span class="work-index">' + String(index + 1).padStart(2, "0") + "</span>" +
        '<span class="work-type">' + (ICONS[work.category] || "") + cat.label + "</span>" +
        (work.category === "video" ? '<span class="work-play" aria-hidden="true">' + ICONS.play + "</span>" : "") +
        '<span class="work-open">查看作品 ' + ICONS.arrowUpRight + "</span>" +
      "</button>" +
      '<div class="work-meta">' +
        '<div class="work-head">' +
          '<h3 class="work-title"><button type="button" data-open="' + escapeHTML(work.id) + '">' + escapeHTML(work.title) + "</button></h3>" +
          '<span class="work-year">' + escapeHTML(work.year || "") + "</span>" +
        "</div>" +
        (work.description ? '<p class="work-desc">' + escapeHTML(work.description) + "</p>" : "") +
        '<div class="work-foot">' +
          '<div class="work-tags">' + tags + "</div>" +
          (work.role ? '<span class="work-role">' + escapeHTML(work.role) + "</span>" : "") +
        "</div>" +
      "</div>" +
    "</article>";
  }

  function renderWorks() {
    const list = state.filter === "all"
      ? state.works
      : state.works.filter(function (work) { return work.category === state.filter; });

    els.worksGrid.innerHTML = list.map(cardHTML).join("");
    els.worksGrid.hidden = list.length === 0;
    els.worksEmpty.hidden = list.length !== 0;

    if (!list.length) {
      if (state.works.length === 0) {
        els.emptyTitle.textContent = "还没有收录作品";
        els.emptyText.textContent = "把第一件作品放进来，这份档案就开始生长了。";
        els.emptyAddBtn.textContent = "＋ 收录一件作品";
      } else {
        const cat = CATEGORIES[state.filter] || CATEGORIES.image;
        els.emptyTitle.textContent = "「" + cat.label + "」分类还没有作品";
        els.emptyText.textContent = "换一个分类看看，或者现在就收录一件" + cat.label + "作品。";
        els.emptyAddBtn.textContent = "＋ 收录" + cat.label + "作品";
      }
    }
  }

  function renderManageList() {
    els.manageCount.textContent = String(state.works.length);
    if (!state.works.length) {
      els.manageList.innerHTML = '<li class="manage-empty">还没有作品，去「收录作品」添加第一件吧。</li>';
      return;
    }

    els.manageList.innerHTML = state.works.map(function (work, index) {
      const cat = CATEGORIES[work.category] || CATEGORIES.image;
      const id = escapeHTML(work.id);
      const title = escapeHTML(work.title);
      return '<li class="manage-item" data-id="' + id + '">' +
        '<div class="manage-thumb"><img src="' + escapeHTML(coverOf(work)) + '" alt=""></div>' +
        '<div class="manage-main">' +
          "<strong>" + title + "</strong>" +
          "<span>" + cat.label + " · " + escapeHTML(work.year || "—") + (work.featured ? ' · <em class="mini-star">★ 精选</em>' : "") + "</span>" +
        "</div>" +
        '<div class="manage-actions">' +
          '<button type="button" class="mini-btn" data-action="up" data-id="' + id + '" aria-label="上移 ' + title + '" title="上移"' + (index === 0 ? " disabled" : "") + ">" + ICONS.arrowUp + "</button>" +
          '<button type="button" class="mini-btn" data-action="down" data-id="' + id + '" aria-label="下移 ' + title + '" title="下移"' + (index === state.works.length - 1 ? " disabled" : "") + ">" + ICONS.arrowDown + "</button>" +
          '<button type="button" class="mini-btn' + (work.featured ? " is-on" : "") + '" data-action="feature" data-id="' + id + '" aria-label="' + (work.featured ? "取消精选 " : "设为精选 ") + title + '" aria-pressed="' + Boolean(work.featured) + '" title="' + (work.featured ? "取消精选" : "设为精选") + '">' + ICONS.star + "</button>" +
          '<button type="button" class="mini-btn" data-action="edit" data-id="' + id + '" aria-label="编辑 ' + title + '" title="编辑">' + ICONS.edit + "</button>" +
          '<button type="button" class="mini-btn danger" data-action="delete" data-id="' + id + '" aria-label="删除 ' + title + '" title="删除">' + ICONS.trash + "</button>" +
        "</div>" +
      "</li>";
    }).join("");
  }

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  let revealObserver = null;

  function initReveal() {
    const items = $$(".reveal:not(.is-visible)");
    if (!items.length) return;
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      items.forEach(function (item) { item.classList.add("is-visible"); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });
    }
    items.forEach(function (item) { revealObserver.observe(item); });
  }

  function renderAll() {
    applyProfile();
    renderHero();
    renderFilters();
    renderWorks();
    renderManageList();
    initReveal();
  }

  function setFilter(key) {
    const allowed = ["all"].concat(CATEGORY_ORDER);
    state.filter = allowed.indexOf(key) >= 0 ? key : "all";
    renderFilters();
    renderWorks();
  }

  /* ------------------------------------------------------------------------
     Work detail dialog
     ------------------------------------------------------------------------ */

  function mediaHTML(work) {
    const cat = work.category;
    const cover = coverOf(work);
    const src = sourceOf(work);

    if (cat === "video") {
      if (src) {
        const info = getVideoInfo(src);
        if (info.kind === "direct") {
          return '<video controls playsinline preload="metadata" poster="' + escapeHTML(cover) + '" src="' + escapeHTML(info.src) + '"></video>';
        }
        if (info.kind === "iframe") {
          return '<div class="video-frame-wrap"><iframe src="' + escapeHTML(info.src) + '" title="' + escapeHTML(work.title) + '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen loading="lazy"></iframe></div>';
        }
        return '<div class="media-external">' +
          '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面">' +
          '<a class="btn btn-light" href="' + escapeHTML(info.src) + '" target="_blank" rel="noopener noreferrer">打开原视频 ' + ICONS.arrowUpRight + "</a>" +
        "</div>";
      }
      return '<div class="media-cover-stage"><img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面"></div>';
    }

    if (cat === "image") {
      return '<img src="' + escapeHTML(src || cover) + '" alt="' + escapeHTML(work.title) + '">';
    }

    if (cat === "link") {
      return '<div class="media-cover-stage">' +
        '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面">' +
        '<span class="media-chip">' + ICONS.link + escapeHTML(domainOf(work.src) || "外部链接") + "</span>" +
      "</div>";
    }

    if (isPdf(work) && src) {
      const pdfSrc = stripHash(src) + "#view=FitH";
      return '<iframe class="pdf-frame" src="' + escapeHTML(pdfSrc) + '" title="' + escapeHTML(work.title) + ' 文档预览"></iframe>';
    }

    const chip = work.fileName || (src ? domainOf(src) : "文档");
    return '<div class="media-cover-stage">' +
      '<img src="' + escapeHTML(cover) + '" alt="' + escapeHTML(work.title) + ' 封面">' +
      '<span class="media-chip">' + ICONS.document + escapeHTML(chip) + "</span>" +
    "</div>";
  }

  function infoHTML(work) {
    const cat = CATEGORIES[work.category] || CATEGORIES.image;
    const src = sourceOf(work);
    const index = state.works.findIndex(function (item) { return item.id === work.id; });
    const tags = (work.tags || []).map(function (tag) {
      return '<span class="detail-tag">#' + escapeHTML(tag) + "</span>";
    }).join("");

    let actions = "";
    if (work.category === "link" && work.src) {
      actions = '<a class="btn btn-ink" href="' + escapeHTML(work.src) + '" target="_blank" rel="noopener noreferrer">访问链接 ' + ICONS.arrowUpRight + "</a>";
    } else if (work.category === "document" && src) {
      const openLabel = isPdf(work) ? "在新窗口打开 PDF" : "打开文档";
      actions = '<a class="btn btn-ink" href="' + escapeHTML(src) + '" target="_blank" rel="noopener noreferrer">' + openLabel + " " + ICONS.arrowUpRight + "</a>" +
        '<a class="btn btn-ghost" href="' + escapeHTML(src) + '" download="' + escapeHTML(work.fileName || work.title) + '">下载文档</a>';
    } else if (work.category === "image") {
      const imageSrc = src || coverOf(work);
      actions = '<a class="btn btn-ink" href="' + escapeHTML(imageSrc) + '" target="_blank" rel="noopener noreferrer">查看原图 ' + ICONS.arrowUpRight + "</a>";
    } else if (work.category === "video" && work.src && !work.srcKey) {
      const info = getVideoInfo(work.src);
      if (info.kind === "iframe") {
        actions = '<a class="btn btn-ghost" href="' + escapeHTML(work.src) + '" target="_blank" rel="noopener noreferrer">在新窗口打开 ' + ICONS.arrowUpRight + "</a>";
      }
    }

    const regularMeta = [
      "<div><dt>类型</dt><dd>" + cat.detail + "</dd></div>",
      "<div><dt>年份</dt><dd>" + escapeHTML(work.year || "—") + "</dd></div>"
    ];
    if (work.role) regularMeta.push("<div><dt>身份 / 角色</dt><dd>" + escapeHTML(work.role) + "</dd></div>");
    if (work.category === "link" && work.linkLabel) regularMeta.push("<div><dt>链接名称</dt><dd>" + escapeHTML(work.linkLabel) + "</dd></div>");
    if (regularMeta.length % 2 === 1) {
      regularMeta[regularMeta.length - 1] = regularMeta[regularMeta.length - 1].replace("<div>", '<div class="full">');
    }
    const metaItems = regularMeta.slice();
    if (work.category === "link" && work.src) metaItems.push('<div class="full"><dt>链接地址</dt><dd>' + escapeHTML(work.src) + "</dd></div>");
    if (work.category === "document" && work.fileName) metaItems.push('<div class="full"><dt>文件</dt><dd>' + escapeHTML(work.fileName) + "</dd></div>");
    if (tags) metaItems.push('<div class="full"><dt>标签</dt><dd><div class="detail-tags">' + tags + "</div></dd></div>");

    const collected = work.updatedAt && work.updatedAt !== work.createdAt
      ? "更新于 " + formatDate(work.updatedAt)
      : "收录于 " + formatDate(work.createdAt);

    return '<p class="detail-kicker"><span class="dot" aria-hidden="true"></span>' +
        String(index + 1).padStart(2, "0") + " / " + escapeHTML(cat.en.toUpperCase()) + " · " + escapeHTML(work.year || "—") + "</p>" +
      '<h2 class="detail-title" id="dialogTitle">' + escapeHTML(work.title) + "</h2>" +
      (work.description ? '<p class="detail-desc">' + escapeHTML(work.description) + "</p>" : "") +
      '<dl class="detail-meta">' + metaItems.join("") + "</dl>" +
      (actions ? '<div class="detail-actions">' + actions + "</div>" : "") +
      '<p class="detail-collected">' + collected + (work.isDemo ? " · 示例作品" : "") + "</p>";
  }

  function openWork(id) {
    const work = state.works.find(function (item) { return item.id === id; });
    if (!work) return;
    const category = CATEGORIES[work.category] ? work.category : "image";
    els.dialogMedia.className = "dialog-media is-" + category;
    els.dialogMedia.innerHTML = mediaHTML(work);
    els.dialogInfo.innerHTML = infoHTML(work);
    if (!els.workDialog.open) {
      els.workDialog.showModal();
      document.body.classList.add("modal-open");
    }
    els.dialogInfo.scrollTop = 0;
  }

  function closeWorkDialog() {
    if (els.workDialog.open) els.workDialog.close();
  }

  /* ------------------------------------------------------------------------
     Drawer & tabs
     ------------------------------------------------------------------------ */

  function switchTab(tab) {
    const allowed = ["add", "manage", "profile"];
    state.activeTab = allowed.indexOf(tab) >= 0 ? tab : "add";
    $$(".drawer-tab").forEach(function (btn) {
      const active = btn.dataset.tab === state.activeTab;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    $$(".tab-panel").forEach(function (panel) {
      panel.hidden = panel.id !== "panel-" + state.activeTab;
    });
    if (els.drawerBody) els.drawerBody.scrollTop = 0;
    if (state.activeTab === "manage") renderManageList();
    if (state.activeTab === "profile") fillProfileForm();
  }

  function openDrawer(tab, category) {
    const targetTab = tab || "add";
    if (!state.drawerOpen) {
      state.lastFocused = document.activeElement;
      els.adminLayer.hidden = false;
      document.body.classList.add("modal-open");
      state.drawerOpen = true;
      window.requestAnimationFrame(function () {
        els.adminLayer.classList.add("is-open");
        els.adminDrawer.focus({ preventScroll: true });
      });
    }
    if (targetTab === "add") {
      resetWorkForm();
      if (category && CATEGORIES[category]) setCategory(category);
    }
    switchTab(targetTab);
  }

  function closeDrawer() {
    if (!state.drawerOpen) return;
    els.adminLayer.classList.remove("is-open");
    state.drawerOpen = false;
    document.body.classList.remove("modal-open");
    window.setTimeout(function () {
      if (!state.drawerOpen) els.adminLayer.hidden = true;
    }, 430);
    if (state.lastFocused && document.contains(state.lastFocused)) {
      state.lastFocused.focus({ preventScroll: true });
    }
    state.lastFocused = null;
  }

  /* ------------------------------------------------------------------------
     Form helpers
     ------------------------------------------------------------------------ */

  function selectedCategory() {
    const checked = $('input[name="category"]:checked', els.workForm);
    return checked && CATEGORIES[checked.value] ? checked.value : "video";
  }

  function sourceFileInput(category) {
    if (category === "video") return els.videoFile;
    if (category === "image") return els.imageFile;
    return els.documentFile;
  }

  function sourceUrlInput(category) {
    if (category === "video") return els.videoUrl;
    if (category === "image") return els.imageUrl;
    return els.documentUrl;
  }

  function sourceNameEl(category) {
    if (category === "video") return els.videoFileName;
    if (category === "image") return els.imageFileName;
    return els.documentFileName;
  }

  function setFileLabel(input, text, isExisting) {
    if (!input) return;
    const drop = input.closest(".file-drop");
    const nameEl = drop ? drop.querySelector(".file-name") : null;
    if (nameEl) nameEl.textContent = text || "";
    if (drop) drop.classList.toggle("has-file", Boolean(text || isExisting));
  }

  function setError(name, message) {
    const errorEl = document.querySelector('.field-error[data-error-for="' + name + '"]');
    if (!errorEl) return;
    errorEl.textContent = message || "";
    const row = errorEl.closest(".form-row");
    if (row) row.classList.toggle("has-error", Boolean(message));
  }

  function clearError(name) {
    setError(name, "");
  }

  function clearErrors() {
    $$(".field-error", els.workForm).forEach(function (errorEl) {
      errorEl.textContent = "";
      const row = errorEl.closest(".form-row");
      if (row) row.classList.remove("has-error");
    });
  }

  function focusFirstError() {
    const first = els.workForm.querySelector(".form-row.has-error input:not(.file-input), .form-row.has-error textarea");
    if (first) {
      first.focus({ preventScroll: false });
      return;
    }
    const block = document.querySelector(".source-block:not([hidden])");
    if (block) {
      const category = selectedCategory();
      if (category !== "link" && state.sourceModes[category] === "url") {
        sourceUrlInput(category).focus();
      } else if (category !== "link") {
        sourceFileInput(category).focus();
      } else {
        els.linkUrl.focus();
      }
    }
  }

  function setSourceMode(group, mode, clearErrorFlag) {
    if (!state.sourceModes.hasOwnProperty(group)) return;
    state.sourceModes[group] = mode === "url" ? "url" : "upload";
    $$('.seg-btn[data-group="' + group + '"]').forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.mode === state.sourceModes[group]);
    });
    $$('.source-pane[data-pane^="' + group + '-"]').forEach(function (pane) {
      pane.hidden = pane.dataset.pane !== group + "-" + state.sourceModes[group];
    });
    if (clearErrorFlag !== false) clearError("source");
  }

  function updateSourceVisibility() {
    const category = selectedCategory();
    $$(".source-block", els.workForm).forEach(function (block) {
      block.hidden = block.dataset.source !== category;
    });
  }

  function updateCoverHint() {
    const category = selectedCategory();
    let text = "";
    if (state.editingId) {
      text = "不选择新封面则保留当前封面；图像更换原图后会自动使用新图。";
    } else if (category === "image") {
      text = "不上传封面时，图像会自动使用原图作为封面。";
    } else if (category === "video") {
      text = "不上传封面时，会自动截取视频首帧作为封面。";
    } else {
      text = "不上传封面时，会根据标题自动生成一张设计封面。";
    }
    els.coverHint.textContent = text;
  }

  function setCategory(category, clearAll) {
    const value = CATEGORIES[category] ? category : "video";
    const radio = document.querySelector('input[name="category"][value="' + value + '"]');
    if (radio) radio.checked = true;
    updateSourceVisibility();
    updateCoverHint();
    if (clearAll !== false) clearErrors();
  }

  function resetWorkForm() {
    state.editingId = null;
    els.workForm.reset();
    els.editId.value = "";
    els.workYear.value = String(new Date().getFullYear());
    els.workFeatured.checked = false;
    els.descCount.textContent = "0 / 160";

    [els.videoFile, els.imageFile, els.documentFile, els.coverFile].forEach(function (input) {
      setFileLabel(input, "", false);
    });

    ["video", "image", "document"].forEach(function (group) { setSourceMode(group, "upload", false); });
    setCategory("video", false);
    clearErrors();

    els.submitWorkBtn.textContent = "收录到作品集";
    els.cancelEditBtn.hidden = true;
    updateCoverHint();
    updateSourceVisibility();
  }

  function populateWorkForm(work) {
    els.workForm.reset();
    clearErrors();
    state.editingId = work.id;
    els.editId.value = work.id;

    ["video", "image", "document"].forEach(function (group) { setSourceMode(group, "upload", false); });
    [els.videoFile, els.imageFile, els.documentFile, els.coverFile].forEach(function (input) {
      setFileLabel(input, "", false);
    });

    els.workTitle.value = work.title || "";
    const radio = document.querySelector('input[name="category"][value="' + work.category + '"]');
    if (radio) radio.checked = true;
    els.workYear.value = work.year || String(new Date().getFullYear());
    els.workRole.value = work.role || "";
    els.workDesc.value = work.description || "";
    els.workTags.value = (work.tags || []).join(", ");
    els.workFeatured.checked = Boolean(work.featured);
    els.descCount.textContent = els.workDesc.value.length + " / 160";

    if (work.category === "link") {
      els.linkUrl.value = work.src || "";
      els.linkName.value = work.linkLabel || "";
    } else {
      const urlInput = sourceUrlInput(work.category);
      if (work.srcKey) {
        setSourceMode(work.category, "upload", false);
        setFileLabel(sourceFileInput(work.category), "当前：" + (work.fileName || "已上传文件"), true);
      } else if (work.src && isValidHttpUrl(work.src)) {
        urlInput.value = work.src;
        setSourceMode(work.category, "url", false);
      } else {
        setSourceMode(work.category, "upload", false);
        const fallbackName = work.fileName || (work.src ? work.src.split("/").pop() : "示例作品");
        setFileLabel(sourceFileInput(work.category), "当前：" + fallbackName, true);
      }
    }

    els.submitWorkBtn.textContent = "保存修改";
    els.cancelEditBtn.hidden = false;
    updateSourceVisibility();
    updateCoverHint();
  }

  /* ------------------------------------------------------------------------
     Add / edit work
     ------------------------------------------------------------------------ */

  async function handleWorkSubmit(event) {
    event.preventDefault();
    clearErrors();

    const title = els.workTitle.value.trim();
    const category = selectedCategory();
    const yearRaw = els.workYear.value.trim();
    const year = yearRaw || String(new Date().getFullYear());
    const role = els.workRole.value.trim();
    const description = els.workDesc.value.trim();
    const tags = parseTags(els.workTags.value);
    const featured = els.workFeatured.checked;
    const editing = state.editingId
      ? state.works.find(function (work) { return work.id === state.editingId; }) || null
      : null;

    if (!title) setError("workTitle", "请填写作品名称");
    if (!/^\d{4}$/.test(year)) setError("workYear", "请填写四位年份，例如 2026");

    const mode = category === "link" ? "url" : state.sourceModes[category];
    let contentFile = null;
    let contentUrl = "";
    let linkName = "";

    if (category === "link") {
      contentUrl = els.linkUrl.value.trim();
      linkName = els.linkName.value.trim();
      if (!contentUrl) setError("source", "请填写链接地址");
      else if (!isValidHttpUrl(contentUrl)) setError("source", "链接地址需要以 http:// 或 https:// 开头");
    } else if (mode === "upload") {
      const input = sourceFileInput(category);
      contentFile = input.files && input.files[0] ? input.files[0] : null;
      if (!contentFile) {
        const keepExisting = editing && editing.category === category && (editing.srcKey || editing.src);
        if (!keepExisting) {
          const message = category === "video"
            ? "请选择要上传的视频，或切换到「视频链接」"
            : category === "image"
              ? "请选择要上传的图片，或切换到「图片链接」"
              : "请选择要上传的文档，或切换到「文档链接」";
          setError("source", message);
        }
      }
    } else {
      contentUrl = sourceUrlInput(category).value.trim();
      if (!contentUrl) setError("source", "请填写内容链接");
      else if (!isValidHttpUrl(contentUrl)) setError("source", "内容链接需要以 http:// 或 https:// 开头");
    }

    const coverFile = els.coverFile.files && els.coverFile.files[0] ? els.coverFile.files[0] : null;
    const coverUrlRaw = els.coverUrl.value.trim();
    if (coverUrlRaw && !isValidHttpUrl(coverUrlRaw)) {
      setError("cover", "封面图片链接需要以 http:// 或 https:// 开头");
    }

    const hasErrors = $$(".field-error", els.workForm).some(function (errorEl) { return errorEl.textContent.trim() !== ""; });
    if (hasErrors) {
      focusFirstError();
      return;
    }

    const id = editing ? editing.id : uid("work");
    const now = new Date().toISOString();
    const work = editing ? Object.assign({}, editing) : { id: id, createdAt: now, isDemo: false };
    work.title = title;
    work.category = category;
    work.year = year;
    work.role = role;
    work.description = description;
    work.tags = tags;
    work.featured = featured;
    work.updatedAt = now;
    if (work.isDemo === undefined) work.isDemo = false;

    const oldSrcKey = editing ? editing.srcKey : null;
    const oldCoverKey = editing ? editing.coverKey : null;
    const keepExistingSource = !contentFile && mode === "upload" && editing && editing.category === category && (editing.srcKey || editing.src);

    els.submitWorkBtn.disabled = true;
    els.submitWorkBtn.textContent = "正在保存…";

    try {
      /* ---- content ---- */
      if (category === "link") {
        work.src = contentUrl;
        work.linkLabel = linkName;
        work.srcKey = null;
        work._srcUrl = "";
        work.fileName = "";
        work.mime = "";
      } else if (contentFile) {
        const srcKey = "content:" + id;
        await idbPut(srcKey, contentFile);
        revokeKey(srcKey);
        work.srcKey = srcKey;
        work._srcUrl = getObjectURL(srcKey, contentFile);
        work.src = "";
        work.fileName = contentFile.name;
        work.mime = contentFile.type || "";
      } else if (mode === "url") {
        work.src = contentUrl;
        work.srcKey = null;
        work._srcUrl = "";
        work.fileName = "";
        work.mime = "";
      } else if (!keepExistingSource) {
        throw new Error("缺少作品内容");
      }

      /* ---- cover ---- */
      const explicitCover = Boolean(coverFile || coverUrlRaw);
      if (coverFile) {
        const coverKey = "cover:" + id;
        await idbPut(coverKey, coverFile);
        revokeKey(coverKey);
        work.coverKey = coverKey;
        work._coverUrl = getObjectURL(coverKey, coverFile);
        work.cover = "";
      } else if (coverUrlRaw) {
        work.cover = coverUrlRaw;
        work.coverKey = null;
        work._coverUrl = "";
      } else if (category === "image" && contentFile) {
        work.coverKey = work.srcKey;
        work._coverUrl = work._srcUrl;
        work.cover = "";
      } else if (category === "image" && mode === "url" && contentUrl) {
        work.cover = contentUrl;
        work.coverKey = null;
        work._coverUrl = "";
      } else if (category === "video" && contentFile) {
        const frame = await captureVideoFrame(contentFile);
        if (frame) {
          const coverKey = "cover:" + id;
          await idbPut(coverKey, frame);
          revokeKey(coverKey);
          work.coverKey = coverKey;
          work._coverUrl = getObjectURL(coverKey, frame);
          work.cover = "";
        } else if (!editing || editing.category !== "video") {
          work.cover = "";
          work.coverKey = null;
          work._coverUrl = "";
        }
      } else if (!editing) {
        work.cover = work.cover || "";
        work.coverKey = work.coverKey || null;
      }

      /* ---- cleanup replaced blobs ---- */
      const keepKeys = new Set([work.srcKey, work.coverKey].filter(Boolean));
      const oldKeys = new Set([oldSrcKey, oldCoverKey].filter(Boolean));
      for (const key of oldKeys) {
        if (!keepKeys.has(key)) await discardKey(key);
      }

      /* ---- save & render ---- */
      if (editing) {
        const index = state.works.findIndex(function (item) { return item.id === id; });
        if (index >= 0) state.works[index] = work;
        else state.works.unshift(work);
      } else {
        state.works.unshift(work);
      }
      if (!saveWorks()) {
        showToast("作品已加入，但浏览器存储写入失败，刷新后可能丢失", "error");
      }

      const wasEditing = Boolean(editing);
      resetWorkForm();
      state.filter = "all";
      renderAll();
      closeDrawer();
      window.setTimeout(function () {
        scrollToWorks();
        showToast(wasEditing ? "作品已更新" : "已收录《" + title + "》", "success");
      }, 160);
    } catch (err) {
      console.error("保存作品失败", err);
      showToast(err && err.message ? "保存失败：" + err.message : "保存失败，请稍后重试", "error");
    } finally {
      els.submitWorkBtn.disabled = false;
      els.submitWorkBtn.textContent = state.editingId ? "保存修改" : "收录到作品集";
    }
  }

  /* ------------------------------------------------------------------------
     Manage list actions
     ------------------------------------------------------------------------ */

  function handleEdit(id) {
    const work = state.works.find(function (item) { return item.id === id; });
    if (!work) return;
    switchTab("add");
    populateWorkForm(work);
    if (els.drawerBody) els.drawerBody.scrollTop = 0;
    els.workTitle.focus({ preventScroll: true });
  }

  async function deleteWork(id) {
    const index = state.works.findIndex(function (item) { return item.id === id; });
    if (index < 0) return;
    const removed = state.works.splice(index, 1)[0];
    const keys = new Set([removed.coverKey, removed.srcKey].filter(Boolean));
    for (const key of keys) await discardKey(key);
    if (state.editingId === id) resetWorkForm();
    saveWorks();
    renderAll();
    showToast("已删除《" + removed.title + "》", "success");
  }

  function armDeleteConfirm(button, id) {
    renderManageList();
    const fresh = $$('button[data-action="delete"]', els.manageList).find(function (btn) { return btn.dataset.id === id; });
    if (!fresh) return;
    fresh.dataset.confirm = "true";
    fresh.classList.add("is-confirm");
    fresh.textContent = "确认删除";
    fresh.setAttribute("aria-label", "再次点击确认删除");
    window.setTimeout(function () {
      if (!els.manageList.contains(fresh)) return;
      if (fresh.dataset.confirm === "true") renderManageList();
    }, 3500);
  }

  async function handleManageClick(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "up" || action === "down") {
      const index = state.works.findIndex(function (item) { return item.id === id; });
      const target = index + (action === "up" ? -1 : 1);
      if (index < 0 || target < 0 || target >= state.works.length) return;
      const temp = state.works[index];
      state.works[index] = state.works[target];
      state.works[target] = temp;
      saveWorks();
      renderHero();
      renderFilters();
      renderWorks();
      renderManageList();
      showToast(action === "up" ? "已上移" : "已下移", "success");
      return;
    }

    if (action === "feature") {
      const work = state.works.find(function (item) { return item.id === id; });
      if (!work) return;
      work.featured = !work.featured;
      work.updatedAt = new Date().toISOString();
      saveWorks();
      renderHero();
      renderManageList();
      showToast(work.featured ? "已设为精选" : "已取消精选", "success");
      return;
    }

    if (action === "edit") {
      handleEdit(id);
      return;
    }

    if (action === "delete") {
      if (button.dataset.confirm !== "true") {
        armDeleteConfirm(button, id);
        return;
      }
      await deleteWork(id);
    }
  }

  async function handleResetDemo() {
    if (els.resetBtn.dataset.confirm !== "true") {
      els.resetBtn.dataset.confirm = "true";
      els.resetBtn.classList.add("is-confirm");
      els.resetBtn.textContent = "再次点击确认恢复";
      window.setTimeout(function () {
        if (!els.resetBtn) return;
        els.resetBtn.dataset.confirm = "false";
        els.resetBtn.classList.remove("is-confirm");
        els.resetBtn.textContent = "恢复示例作品";
      }, 4000);
      return;
    }

    els.resetBtn.dataset.confirm = "false";
    els.resetBtn.classList.remove("is-confirm");
    els.resetBtn.textContent = "恢复示例作品";

    const keys = new Set();
    state.works.forEach(function (work) {
      if (work.coverKey) keys.add(work.coverKey);
      if (work.srcKey) keys.add(work.srcKey);
    });
    keys.forEach(revokeKey);
    try { await idbClear(); } catch (err) { /* ignore */ }

    state.works = deepClone(DEFAULT_WORKS);
    state.filter = "all";
    state.editingId = null;
    saveWorks();
    resetWorkForm();
    renderAll();
    showToast("已恢复示例作品", "success");
  }

  /* ------------------------------------------------------------------------
     Profile form
     ------------------------------------------------------------------------ */

  function fillProfileForm() {
    const profile = state.profile;
    els.profileName.value = profile.name || "";
    els.profileEnglish.value = profile.english || "";
    els.profileRole.value = profile.role || "";
    els.profileBio.value = profile.bio || "";
    els.profileAbout.value = profile.aboutLead || "";
    els.profileEmail.value = profile.email || "";
    setError("profileEmail", "");
  }

  function handleProfileSubmit(event) {
    event.preventDefault();
    setError("profileEmail", "");
    const name = els.profileName.value.trim() || DEFAULT_PROFILE.name;
    const english = els.profileEnglish.value.trim() || DEFAULT_PROFILE.english;
    const role = els.profileRole.value.trim() || DEFAULT_PROFILE.role;
    const bio = els.profileBio.value.trim() || DEFAULT_PROFILE.bio;
    const aboutLead = els.profileAbout.value.trim() || ("你好，我是" + name + "。");
    const emailRaw = els.profileEmail.value.trim();
    if (emailRaw && !isValidEmail(emailRaw)) {
      setError("profileEmail", "请输入有效的邮箱地址");
      els.profileEmail.focus();
      return;
    }
    const email = emailRaw || DEFAULT_PROFILE.email;

    state.profile = { name: name, english: english, role: role, bio: bio, aboutLead: aboutLead, email: email };
    saveProfile();
    applyProfile();
    renderHero();
    fillProfileForm();
    showToast("基本资料已更新", "success");
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  function showToast(message, tone) {
    const toast = document.createElement("div");
    toast.className = "toast" + (tone === "error" ? " is-error" : "");
    toast.innerHTML = (tone === "error" ? ICONS.alert : ICONS.check) + "<span>" + escapeHTML(message) + "</span>";
    els.toastRegion.appendChild(toast);
    window.requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    window.setTimeout(function () {
      toast.classList.remove("is-visible");
      window.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 320);
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     Email copy
     ------------------------------------------------------------------------ */

  async function copyEmail() {
    const email = String(state.profile.email || DEFAULT_PROFILE.email).trim() || DEFAULT_PROFILE.email;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
        showToast("邮箱已复制：" + email, "success");
        return;
      }
    } catch (err) { /* fall through to legacy copy */ }

    const textarea = document.createElement("textarea");
    textarea.value = email;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "0";
    textarea.style.left = "-9999px";
    document.body.appendChild(textarea);
    textarea.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(textarea);
    showToast(ok ? "邮箱已复制：" + email : "复制失败，请手动选择邮箱", ok ? "success" : "error");
  }

  /* ------------------------------------------------------------------------
     Events
     ------------------------------------------------------------------------ */

  function bindEvents() {
    /* header scroll state */
    const onScroll = function () {
      els.siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* open / close drawer */
    els.openAdminBtn.addEventListener("click", function () { openDrawer("add"); });
    els.footerAdminBtn.addEventListener("click", function () { openDrawer("manage"); });
    els.drawerClose.addEventListener("click", closeDrawer);
    els.adminLayer.addEventListener("click", function (event) {
      if (event.target.closest("[data-close-drawer]")) closeDrawer();
    });

    /* drawer tabs */
    $$(".drawer-tab").forEach(function (btn) {
      btn.addEventListener("click", function () { switchTab(btn.dataset.tab); });
    });

    /* focus trap + escape for drawer */
    els.adminLayer.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = $$('button:not([disabled]), [href], input:not([type="hidden"]):not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', els.adminDrawer)
        .filter(function (el) { return el.offsetParent !== null; });
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === els.adminDrawer)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });

    /* global click delegation: open work, filter */
    document.addEventListener("click", function (event) {
      const openTrigger = event.target.closest("[data-open]");
      if (openTrigger) {
        openWork(openTrigger.dataset.open);
        return;
      }
      const filterTrigger = event.target.closest("[data-filter]");
      if (filterTrigger) setFilter(filterTrigger.dataset.filter);
    });

    /* empty state add */
    els.emptyAddBtn.addEventListener("click", function () {
      openDrawer("add", state.filter !== "all" ? state.filter : null);
    });

    /* work dialog */
    els.dialogClose.addEventListener("click", closeWorkDialog);
    els.workDialog.addEventListener("click", function (event) {
      if (event.target === els.workDialog) closeWorkDialog();
    });
    els.workDialog.addEventListener("close", function () {
      document.body.classList.remove("modal-open");
      els.dialogMedia.innerHTML = "";
      els.dialogInfo.innerHTML = "";
      els.dialogMedia.className = "dialog-media";
    });

    /* category & source mode */
    els.workForm.addEventListener("change", function (event) {
      if (event.target && event.target.name === "category") setCategory(event.target.value);
    });
    $$(".seg-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { setSourceMode(btn.dataset.group, btn.dataset.mode); });
    });

    /* file inputs */
    function bindFileInput(input, onChange) {
      input.addEventListener("change", function () {
        const file = input.files && input.files[0] ? input.files[0] : null;
        if (file) {
          setFileLabel(input, file.name + " · " + formatFileSize(file.size), true);
        } else {
          setFileLabel(input, "", false);
        }
        if (onChange) onChange(file);
      });
    }

    bindFileInput(els.videoFile, function () { clearError("source"); });
    bindFileInput(els.imageFile, function () { clearError("source"); });
    bindFileInput(els.documentFile, function () { clearError("source"); });
    bindFileInput(els.coverFile, function (file) {
      clearError("cover");
      if (file) els.coverUrl.value = "";
    });

    els.coverUrl.addEventListener("input", function () {
      clearError("cover");
      if (els.coverUrl.value.trim() && els.coverFile.files && els.coverFile.files[0]) {
        els.coverFile.value = "";
        setFileLabel(els.coverFile, "", false);
      }
    });

    /* character counter */
    els.workDesc.addEventListener("input", function () {
      els.descCount.textContent = els.workDesc.value.length + " / 160";
    });

    /* form actions */
    els.workForm.addEventListener("submit", handleWorkSubmit);
    els.cancelEditBtn.addEventListener("click", function () {
      resetWorkForm();
      switchTab("manage");
    });

    /* manage list */
    els.manageList.addEventListener("click", handleManageClick);
    els.resetBtn.addEventListener("click", handleResetDemo);

    /* profile */
    els.profileForm.addEventListener("submit", handleProfileSubmit);

    /* copy email */
    els.copyEmailBtn.addEventListener("click", copyEmail);
  }

  /* ------------------------------------------------------------------------
     Init
     ------------------------------------------------------------------------ */

  async function init() {
    document.documentElement.classList.add("js");
    state.profile = loadProfile();
    state.works = loadWorks();
    try {
      await hydrateMedia(state.works);
    } catch (err) {
      console.warn("读取本地文件失败", err);
    }

    els.yearNow.textContent = String(new Date().getFullYear());
    bindEvents();
    applyProfile();
    renderAll();
    resetWorkForm();
    fillProfileForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
