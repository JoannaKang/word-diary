// Apps Script 전역(SpreadsheetApp·DriveApp·PropertiesService)은 이 파일에만 둔다.
// 무엇을 만들지는 shared/schema.ts의 planSetup이 정하고, 여기서는 그대로 실행만 한다.
import { planSetup, type SheetState } from '../shared/schema';

const ROOT_NAME = 'Word Diary';
const KEY_SPREADSHEET = 'SPREADSHEET_ID';
const KEY_ROOT = 'ROOT_FOLDER_ID';
const KEY_BACKUPS = 'BACKUPS_FOLDER_ID';

export interface Status {
  ready: boolean;
  sheetUrl?: string;
  folderUrl?: string;
}

export interface SetupResult extends Status {
  message: string;
}

function props() {
  return PropertiesService.getScriptProperties();
}

function openById<T>(id: string | null, open: (id: string) => T): T | null {
  if (!id) return null;
  try {
    return open(id);
  } catch (_) {
    return null;
  }
}

function ensureFolder(key: string, name: string, parent?: GoogleAppsScript.Drive.Folder) {
  const existing = openById(props().getProperty(key), (id) => DriveApp.getFolderById(id));
  if (existing && !existing.isTrashed()) return existing;
  const folder = parent ? parent.createFolder(name) : DriveApp.createFolder(name);
  props().setProperty(key, folder.getId());
  return folder;
}

function ensureSpreadsheet(root: GoogleAppsScript.Drive.Folder) {
  const existing = openById(props().getProperty(KEY_SPREADSHEET), (id) => SpreadsheetApp.openById(id));
  if (existing) return existing;
  const ss = SpreadsheetApp.create(ROOT_NAME);
  DriveApp.getFileById(ss.getId()).moveTo(root);
  props().setProperty(KEY_SPREADSHEET, ss.getId());
  return ss;
}

function readState(ss: GoogleAppsScript.Spreadsheet.Spreadsheet, fresh: boolean): SheetState[] {
  // 새로 만든 파일의 기본 탭(빈 「시트1」)은 우리 탭이 아니다.
  if (fresh) return [];
  return ss.getSheets().map((sheet) => {
    const width = Math.max(sheet.getLastColumn(), 1);
    const headers = sheet.getRange(1, 1, 1, width).getDisplayValues()[0];
    return { name: sheet.getName(), headers, dataRows: Math.max(sheet.getLastRow() - 1, 0) };
  });
}

export function getStatus(): Status {
  const ss = openById(props().getProperty(KEY_SPREADSHEET), (id) => SpreadsheetApp.openById(id));
  const root = openById(props().getProperty(KEY_ROOT), (id) => DriveApp.getFolderById(id));
  if (!ss || !root) return { ready: false };
  return { ready: true, sheetUrl: ss.getUrl(), folderUrl: root.getUrl() };
}

export function setup(): SetupResult {
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const root = ensureFolder(KEY_ROOT, ROOT_NAME);
    ensureFolder(KEY_BACKUPS, 'backups', root);
    const hadSheet = !!openById(props().getProperty(KEY_SPREADSHEET), (id) => SpreadsheetApp.openById(id));
    const ss = ensureSpreadsheet(root);
    const plan = planSetup(readState(ss, !hadSheet));
    if (plan.refuse) return { ...getStatus(), message: `${plan.refuse}. 시트를 확인해 주세요 — 아무것도 바꾸지 않았어요.` };

    plan.createSheets.forEach((def, i) => {
      // 새 파일이면 기본 탭의 이름만 바꿔 첫 탭으로 쓴다 (탭을 지우지 않는다).
      const sheet = !hadSheet && i === 0 ? ss.getSheets()[0].setName(def.name) : ss.insertSheet(def.name);
      sheet.appendRow([...def.headers]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, def.headers.length).setFontWeight('bold');
    });
    for (const [name, rows] of Object.entries(plan.appendRows)) {
      const sheet = ss.getSheetByName(name);
      if (sheet) rows.forEach((row) => sheet.appendRow(row));
    }
    const changed = plan.createSheets.length > 0 || Object.keys(plan.appendRows).length > 0;
    return { ...getStatus(), message: changed ? '일기장을 준비했어요.' : '이미 준비되어 있어요.' };
  } finally {
    lock.releaseLock();
  }
}

export function doGet(): GoogleAppsScript.HTML.HtmlOutput {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('말 일기')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');
}
