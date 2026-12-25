import { $, el, button, icon, dialog, close } from '../shared/ui.js';

export function mountPanel(actions) {
  const mobile = matchMedia('(max-width:800px)');
  const hide = () => document.body.classList.remove('drawer');
  const toggle = () => document.body.classList.toggle(mobile.matches ? 'drawer' : 'folded');
  $('#expand').onclick = $('#collapse').onclick = toggle;
  $('#shade').onclick = hide;
  mobile.onchange = hide;

  let items = [];
  function open(item) {
    hide();
    close();
    actions.open(item);
  }
  $('#new').onclick = () => open(null);

  function find(saved) {
    const input = el('input');
    input.placeholder = '搜索标题与对话内容';
    input.setAttribute('aria-label', input.placeholder);
    const results = el('div');
    input.oninput = () => {
      const q = input.value.trim().toLowerCase();
      const matches = items.filter(t => (!saved || t.saved) &&
        (t.title.toLowerCase().includes(q) || t.messages.some(m => m.content.toLowerCase().includes(q))));
      results.replaceChildren(...matches.map(t => button(t.title, () => open(t), t.saved ? 'bookmark' : 'chat')));
      if (!matches.length) results.append(el('p', q ? '没有匹配的对话' : saved ? '在对话菜单中选择「收藏对话」，即可在这里找到它。' : '当前学科还没有对话。'));
    };
    input.oninput();
    dialog(saved ? '我的收藏' : '搜索对话', input, results);
    input.focus();
  }
  $('#search').onclick = () => find(false);
  $('#saved').onclick = () => find(true);
  document.addEventListener('keydown', e => {
    if ($('#dialog').open) return;
    if (e.key === 'Escape') hide();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      find(false);
    }
  });

  function menu(t) {
    const done = () => { close(); actions.save(); };
    const name = el('input');
    name.maxLength = 90;
    name.value = t.title;
    name.setAttribute('aria-label','对话标题');
    name.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) rename(); };
    function rename() {
      if (!name.value.trim()) return name.focus();
      t.title = name.value.trim();
      done();
    }
    dialog('管理对话', name, button('保存标题', rename, 'check'),
      button(t.saved ? '取消收藏' : '收藏对话', () => { t.saved = !t.saved; done(); }, 'bookmark'),
      button('删除对话', () => dialog('确认删除？', el('p', t.title + ' 的全部消息将从本机删除。'),
        button('确认删除', () => { close(); actions.remove(t); }, 'x', 'danger')), 'x', 'danger'));
  }

  return (threads, active, subject) => {
    items = threads;
    $('#recent').replaceChildren();
    if (threads.length) $('#recent').append(el('h3','最近对话','caption'));
    for (const t of threads) {
      const row = el('article', '', t === active ? 'current' : '');
      const entry = button(t.title, () => open(t), t.saved ? 'bookmark' : 'chat');
      entry.title = t.title;
      const more = button('', () => menu(t), null, 'icon');
      more.innerHTML = icon('more');
      more.setAttribute('aria-label', '管理对话 ' + t.title);
      row.append(entry,more);
      $('#recent').append(row);
    }
    $('#samples').replaceChildren(el('h3','示例问题','caption'));
    for (const example of subject.examples) {
      const row = el('article');
      const entry = button(example.question, () => { hide(); actions.sample(example); }, 'chat');
      entry.title = example.question;
      row.append(entry);
      $('#samples').append(row);
    }
  };
}
