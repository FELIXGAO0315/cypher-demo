import './brand/orbit.js';
import { $, button, dialog, el, notify } from './shared/ui.js';
import { load, persist } from './shared/storage.js';
import { getSubjects, getReply, demoHelp, demoLabel } from './shared/api.js';
import { mountWheel } from './panel/wheel.js';
import { mountPanel } from './panel/panel.js';
import { mountComposer } from './chat/composer.js';
import { renderMessages } from './chat/messages.js';

async function init() {
  const subjects = await getSubjects();
  const threads = load();
  const pending = new Map();
  const lastThread = new Map();
  let subject = subjects[0];
  let active = null;

  const wheel = mountWheel(subjects, next => {
    lastThread.set(subject.id, active);
    subject = next;
    open(lastThread.get(next.id) || null);
  });
  const panel = mountPanel({
    open, save, remove,
    sample(example) { open(null); composer.fill(example.question); }
  });
  const composer = mountComposer(ask, () => pending.get(active)?.abort());

  function sidebar() {
    panel(threads.filter(t => t.subject === subject.id), active, subject);
  }
  function save() { persist(threads); sidebar(); }
  function open(thread) {
    active = thread;
    wheel(subject);
    sidebar();
    $('#status').textContent = subject.configured ? '已配置模型' : demoLabel;
    $('#status').classList.toggle('live', subject.configured);
    $('#modes').replaceChildren(...subject.examples.map(({mode, question}, i) => {
      const b = button(mode, () => composer.fill(question), ['book','bulb','proof','paper'][i]);
      b.title = question;
      return b;
    }));
    messages();
  }
  function messages() {
    const busy = pending.has(active);
    renderMessages(active, subject, busy, ask);
    composer.setTarget(active?.id || subject.id, subject);
    composer.busy(busy, active?.messages.at(-1)?.source === 'error');
  }
  function remove(t) {
    pending.get(t)?.abort();
    threads.splice(threads.indexOf(t), 1);
    if (active === t) open(null);
    save();
  }
  async function ask(question) {
    if (pending.has(active)) return;
    if (!active) {
      active = {id:crypto.randomUUID(), title:question.split('\n')[0].slice(0,60),
                subject:subject.id, messages:[]};
    } else {
      threads.splice(threads.indexOf(active), 1);
    }
    const thread = active;
    threads.unshift(thread);
    thread.messages.push({role:'user', content:question, source:subject.configured ? 'model' : 'offline'});
    const controller = new AbortController();
    pending.set(thread, controller);
    save();
    messages();

    // Exclude UI notices and canned answers from the model's conversation.
    const history = subject.configured
      ? thread.messages.filter(m => m.source === 'model').slice(-20)
        .map(({role,content}) => ({role, content:content.slice(0,40000)}))
      : [{role:'user', content:question}];
    let reply;
    try {
      reply = await getReply({subject:thread.subject, messages:history, configured:subject.configured}, controller.signal);
    } catch {
      reply = {source:'error', content:controller.signal.aborted ? '已停止等待。' : '连接中断，请检查本地服务。'};
    }
    pending.delete(thread);
    if (!threads.includes(thread)) return;
    thread.messages.push({role:'assistant', ...reply});
    save();
    if (thread === active) messages();
  }

  $('#settings').onclick = $('#status').onclick = () => {
    const configured = subject.configured;
    dialog('设置', el('strong', subject.name + ' · ' + (configured ? '已配置模型' : demoLabel)),
      el('p', configured ? '发送消息时，最近 20 条上下文及其中的附件文字会发往已配置的模型服务。'
        : demoHelp),
      el('strong','对话与数据'), el('p','对话保存在本浏览器，按学科分开。可从侧栏的对话菜单中收藏、重命名或删除。清除浏览器数据会移除本地记录。'),
      button('导出本学科对话', () => {
        const blob = new Blob([JSON.stringify(threads.filter(t => t.subject === subject.id),null,2)],{type:'application/json'});
        const link = el('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'cypher-' + subject.id + '.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 5000);
      }, 'paper'));
  };
  open(null);
}

init().catch(error => {
  console.error(error);
  $('#input').disabled = true;
  $('#send').disabled = true;
  notify('无法加载学科，请检查连接并刷新页面。');
});
