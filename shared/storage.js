import { notify } from './ui.js';

const key = 'cypher.threads.v1';
export function load() {
  try {
    const items = JSON.parse(localStorage.getItem(key) || '[]');
    if (Array.isArray(items)) return items;
  } catch {
    notify('无法读取本地对话，请检查浏览器存储设置。');
  }
  return [];
}
export function persist(threads) {
  try {
    localStorage.setItem(key, JSON.stringify(threads));
  } catch {
    notify('本地存储不可用或已满，新消息暂时只保留在本页。');
  }
}
