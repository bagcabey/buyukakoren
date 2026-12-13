#!/usr/bin/env node

/**
 * Canlı anlık görüntülerini yalnızca yerel data/store.json dosyasına yükler.
 * Ağ çağrısı yapmaz ve canlı sisteme yazmaz.
 */

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, "data");
const storePath = path.join(dataDir, "store.json");
const backupPath = path.join(dataDir, "store.json.bak-2026-12-13");
const snapshotDir = path.join(root, "teslim-raporu", "canli-anlik");

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function requireArray(snapshot, key, fileName) {
  if (!Array.isArray(snapshot[key])) {
    throw new Error(`${fileName} içinde ${key} dizisi bulunamadı.`);
  }
  return snapshot[key];
}

if (!fs.existsSync(storePath)) {
  throw new Error(`Yerel depo bulunamadı: ${storePath}`);
}

if (!fs.existsSync(backupPath)) {
  fs.copyFileSync(storePath, backupPath);
  console.log(`Yedek oluşturuldu: ${path.relative(root, backupPath)}`);
}

const current = readJson(storePath);
const pagesSnapshot = readJson(path.join(snapshotDir, "live-pages.json"));
const gallerySnapshot = readJson(path.join(snapshotDir, "live-gallery.json"));
const settingsSnapshot = readJson(path.join(snapshotDir, "live-settings.json"));
const postsSnapshot = readJson(path.join(snapshotDir, "live-posts.json"));

const pages = requireArray(pagesSnapshot, "pages", "live-pages.json");
const galleryPhotos = requireArray(gallerySnapshot, "gallery_photos", "live-gallery.json");
const posts = requireArray(postsSnapshot, "posts", "live-posts.json");
const boardMembers = requireArray(settingsSnapshot, "board_members", "live-settings.json");
if (!settingsSnapshot.site_settings || typeof settingsSnapshot.site_settings !== "object") {
  throw new Error("live-settings.json içinde site_settings nesnesi bulunamadı.");
}

const versions = [
  pagesSnapshot.version,
  gallerySnapshot.version,
  settingsSnapshot.version,
  postsSnapshot.version,
  current.version,
].filter((value) => typeof value === "number" && Number.isFinite(value));

const nextStore = {
  ...current,
  version: Math.max(...versions, 1),
  updated_at: new Date().toISOString(),
  posts,
  gallery_photos: galleryPhotos,
  board_members: boardMembers,
  site_settings: settingsSnapshot.site_settings,
  pages,
  // Canlı anlık görüntüsünde toplantılar ayrı bir koleksiyon olarak yok.
  // Eski yerel kayıtlar korunur; /dernek legacy custom_tabs göçü okuma sırasında eklenir.
  general_assemblies: Array.isArray(current.general_assemblies) ? current.general_assemblies : [],
  condolences: Array.isArray(current.condolences) ? current.condolences : [],
  contact_messages: [],
};

fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(storePath, `${JSON.stringify(nextStore, null, 2)}\n`, "utf8");

console.log(`Yerel canlı anlık görüntü yüklendi: ${path.relative(root, storePath)}`);
console.log(`  sayfalar: ${pages.length}`);
console.log(`  faaliyet/duyurular: ${posts.length}`);
console.log(`  galeri: ${galleryPhotos.length}`);
console.log(`  kurul üyeleri: ${boardMembers.length}`);
console.log(`  sürüm: ${nextStore.version}`);
