// bili-saf-list.mjs
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { exec } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const execAsync = promisify(exec);
const TARGET_FILE = 'entry.json';

const __filename = fileURLToPath(import.meta.url);
const scriptDir = path.dirname(__filename);

async function loadSettings() {
  const settingPath = path.join(scriptDir, 'settings.json');
  if (!existsSync(settingPath)) {
    throw new Error(`配置文件不存在：${settingPath}`);
  }
  const text = await fs.readFile(settingPath, 'utf8');
  const cfg = JSON.parse(text);
  if (!cfg.safRootTreeUri) {
    throw new Error('settings.json 内缺少 safRootTreeUri 字段');
  }
  return cfg;
}

async function safLs(uri) {
  try {
    const { stdout, stderr } = await execAsync(`termux-saf-ls ${uri}`);
    console.debug('[safLs raw stdout]', stdout);
    if (stderr && !stderr.includes('Unsupported argument type')) {
      console.debug('[safLs stderr]', stderr);
    }
    return JSON.parse(stdout);
  } catch (err) {
    console.error('\n===== safLs 调用异常 =====');
    console.error('错误信息：', err.message);
    console.error('出错堆栈（行号）：', err.stack);
    return [];
  }
}

async function safReadFile(uri) {
  try {
    const { stdout, stderr } = await execAsync(`termux-saf-read ${uri}`);
    if (stderr && !stderr.includes('Unsupported argument type')) {
      console.debug('[safRead stderr]', stderr);
    }
    return stdout;
  } catch (err) {
    console.error('\n===== safReadFile 调用异常 =====');
    console.error('错误信息：', err.message);
    console.error('出错堆栈（行号）：', err.stack);
    return null;
  }
}

async function getEntryFromCidDir(dirUri) {
  const items = await safLs(dirUri);
  const entryItem = items.find(it => it.name === TARGET_FILE);
  if (!entryItem) return null;

  const raw = await safReadFile(entryItem.uri);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (err) {
    console.error('\n===== entry.json 解析失败 =====');
    console.error('原始内容：', raw);
    console.error('错误信息：', err.message);
    console.error('出错堆栈（行号）：', err.stack);
    return null;
  }
}

function extractFullInfo(entry) {
  // 新版缓存外层字段：owner_name / owner_id / owner_avatar
  const pageData = entry.page_data || {};
  return {
    title: entry.title ?? '',
    avid: entry.avid ?? entry.aid ?? '',
    bvid: entry.bvid ?? '',
    cid: pageData.cid ?? entry.cid ?? '',
    cover: entry.cover ?? '',
    desc: entry.desc ?? '',
    pubtime: entry.pubtime ?? entry.pubdate ?? '',

    ownerName: entry.owner_name ?? '',
    ownerId: entry.owner_id ?? '',
    ownerAvatar: entry.owner_avatar ?? '',

    part: pageData.part ?? '',
    page: pageData.page ?? '',
    duration: pageData.duration ?? entry.duration ?? '',
    width: pageData.width ?? '',
    height: pageData.height ?? '',
    tid: pageData.tid ?? '',
    downloadTitle: pageData.download_title ?? '',

    rawEntry: entry
  };
}

async function main() {
  const cfg = await loadSettings();
  const rootUri = cfg.safRootTreeUri;

  const aidList = await safLs(rootUri);
  const result = [];

  for (const aidItem of aidList) {
    if (aidItem.type !== 'vnd.android.document/directory') continue;
    console.debug(`\n扫描 aid 目录：${aidItem.name}`);

    const cidList = await safLs(aidItem.uri);
    for (const cidItem of cidList) {
      if (cidItem.type !== 'vnd.android.document/directory' || !cidItem.name.startsWith('c_')) continue;
      console.debug(`进入 cid 目录：${cidItem.name}`);

      const entry = await getEntryFromCidDir(cidItem.uri);
      if (!entry) continue;

      const info = extractFullInfo(entry);
      result.push({
        aidFolder: aidItem.name,
        cidFolder: cidItem.name,
        ...info
      });
    }
  }

  console.log(`\n✅ 共找到 ${result.length} 条缓存：`);
  for (const v of result) {
    console.log('----------------------------------------');
    console.log(`标题：${v.title}`);
    console.log(`aid目录：${v.aidFolder}`);
    console.log(`cid目录：${v.cidFolder}`);
    console.log(`aid: ${v.avid}  bvid: ${v.bvid}  cid: ${v.cid}`);
    console.log(`UP主：${v.ownerName}  uid: ${v.ownerId}`);
    console.log(`分P名称：${v.part}`);
    console.log(`时长：${v.duration}`);
    console.log(`简介：${v.desc.slice(0, 120)}${v.desc.length > 120 ? '…' : ''}`);
  }
}

main().catch(e => {
  console.error('\n===== 顶层脚本异常 =====');
  console.error('错误信息：', e.message);
  console.error('出错堆栈（行号）：', e.stack);
});
