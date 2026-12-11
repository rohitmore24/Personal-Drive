import { ID, Permission, Role } from "appwrite";
import { account, storage, tablesDB, functions, appwriteConfig } from "@/lib/appwrite";

// Keep in sync with the max file size you set on the bucket
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

const EXTENSIONS = {
  image: ["jpg", "jpeg", "png", "gif", "bmp", "svg", "webp"],
  video: ["mp4", "avi", "mov", "mkv", "webm", "flv"],
  audio: ["mp3", "wav", "aac", "flac", "ogg", "m4a"],
  document: ["pdf", "doc", "docx", "txt", "xls", "xlsx", "csv", "ppt", "pptx", "rtf", "md", "odt", "ods", "odp"],
};

export function getFileInfo(fileName) {
  const extension = fileName.includes(".") ? fileName.split(".").pop().toLowerCase() : "";

  let type = "other";
  for (const [key, list] of Object.entries(EXTENSIONS)) {
    if (list.includes(extension)) {
      type = key;
      break;
    }
  }
  return { extension, type };
}

// ---------- upload ----------

export async function uploadFile({ file, accountId }) {
  const owner = Role.user(accountId);
  const permissions = [Permission.read(owner), Permission.update(owner), Permission.delete(owner)];

  // 1. upload the real file
  const bucketFile = await storage.createFile({
    bucketId: appwriteConfig.bucketId,
    fileId: ID.unique(),
    file,
    permissions,
  });

  const { extension, type } = getFileInfo(file.name);

  // 2. save its details in the database
  try {
    return await tablesDB.createRow({
      databaseId: appwriteConfig.databaseId,
      tableId: appwriteConfig.filesTableId,
      rowId: ID.unique(),
      data: {
        name: file.name,
        type,
        extension,
        size: file.size,
        bucketFileId: bucketFile.$id,
        accountId,
        sharedWith: [],
      },
      permissions,
    });
  } catch (error) {
    // 3. if the row failed, remove the file so nothing is left behind
    await storage.deleteFile({
      bucketId: appwriteConfig.bucketId,
      fileId: bucketFile.$id,
    });
    throw error;
  }
}

// ---------- fetching private files ----------

// reuse one token for 10 minutes instead of asking Appwrite for every file
let cachedJwt = null;

async function getJwt() {
  if (cachedJwt && cachedJwt.expires > Date.now()) return cachedJwt.value;
  const { jwt } = await account.createJWT();
  cachedJwt = { value: jwt, expires: Date.now() + 10 * 60 * 1000 };
  return jwt;
}

async function fetchFileBlob(bucketFileId) {
  const jwt = await getJwt();
  const url = storage.getFileView({
    bucketId: appwriteConfig.bucketId,
    fileId: bucketFileId,
  });

  const res = await fetch(String(url), {
    headers: { "X-Appwrite-JWT": jwt },
  });
  if (!res.ok) throw new Error(`Could not load file (${res.status})`);
  return res.blob();
}

// ---------- thumbnails ----------

export const THUMB_MAX_SIZE = 2 * 1024 * 1024; // only preview images up to 2 MB
const thumbCache = new Map();

export async function getThumbnailUrl(file) {
  if (thumbCache.has(file.bucketFileId)) return thumbCache.get(file.bucketFileId);
  const blob = await fetchFileBlob(file.bucketFileId);
  const url = URL.createObjectURL(blob);
  thumbCache.set(file.bucketFileId, url);
  return url;
}

// ---------- open / download ----------

export async function openFile(file) {
  // open the tab first, otherwise the browser blocks the popup
  const tab = window.open("", "_blank");
  try {
    const blob = await fetchFileBlob(file.bucketFileId);
    tab.location.href = URL.createObjectURL(blob);
  } catch (err) {
    tab?.close();
    throw err;
  }
}

export async function downloadFile(file) {
  const blob = await fetchFileBlob(file.bucketFileId);
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// ---------- rename / delete ----------

export function renameFile(file, newName) {
  return tablesDB.updateRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.filesTableId,
    rowId: file.$id,
    data: { name: newName },
  });
}

export async function deleteFile(file) {
  // delete the real file first, then its database row
  await storage.deleteFile({
    bucketId: appwriteConfig.bucketId,
    fileId: file.bucketFileId,
  });
  await tablesDB.deleteRow({
    databaseId: appwriteConfig.databaseId,
    tableId: appwriteConfig.filesTableId,
    rowId: file.$id,
  });
}

// ---------- sharing ----------

async function callShareFunction(payload) {
  const execution = await functions.createExecution({
    functionId: appwriteConfig.shareFunctionId,
    body: JSON.stringify(payload),
    async: false,
  });

  let data = {};
  try {
    data = JSON.parse(execution.responseBody || "{}");
  } catch {
    // empty or invalid response
  }

  if (execution.responseStatusCode >= 400 || data.ok === false) {
    throw new Error(data.message || "Sharing failed. Please try again.");
  }
  return data; // { ok: true, sharedWith: [...] }
}

export function shareFile(file, email) {
  return callShareFunction({ action: "share", rowId: file.$id, email });
}

export function unshareFile(file, email) {
  return callShareFunction({ action: "unshare", rowId: file.$id, email });
}
