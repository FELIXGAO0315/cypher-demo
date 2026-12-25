import { $, button, icon, el, notify } from '../shared/ui.js';

export function typeset(node, text) {
  node.textContent = text.replace(/\n?(\$\$[\s\S]*?\$\$)\n?/g, '$1');
  window.renderMathInElement?.(node, {
    delimiters: [
      {left:'$$', right:'$$', display:true},
      {left:'\\[', right:'\\]', display:true},
      {left:'\\(', right:'\\)', display:false},
      {left:'$', right:'$', display:false}
    ],
    throwOnError:false, trust:false, maxExpand:500, maxSize:12,
  });
}

export function renderMessages(thread, subject, waiting, ask) {
  $('#workspace').classList.toggle('chat', !!thread);
  const list = $('#messages');
  list.replaceChildren();
  if (!thread) return;
  for (const message of thread.messages) {
    const row = el('article', '', 'message ' + message.role);
    const body = el('div', '', 'answer');
    typeset(body, message.content);
    if (message.role === 'assistant') {
      const author = el('div','','author');
      const logo = el('img');
      logo.src = $('.brand img').src;
      logo.width = 28;
      logo.alt = '';
      author.append(logo, el('span','Cypher'), el('small', {
        example:'本地示例', offline:'演示模式', model:subject.name, error:'未完成'
      }[message.source]));
      row.append(author);
    }
    row.append(body);
    if (message.role === 'assistant' && message.source === 'offline') {
      for (const {question} of subject.examples) row.append(button(question, () => ask(question), null, 'suggestion'));
    } else if (message.role === 'assistant' && message.source !== 'error') {
      const copy = button('', async () => {
        try { await navigator.clipboard.writeText(message.content); notify('已复制原文'); }
        catch { notify('请选中文字后手动复制'); }
      }, null, 'icon');
      copy.innerHTML = icon('copy');
      copy.setAttribute('aria-label','复制原文');
      copy.title = '复制原文';
      row.append(copy);
    }
    list.append(row);
  }
  if (waiting) list.append(el('p','Cypher 正在思考…','author'));
  const stream = $('#stream');
  stream.scrollTop = stream.scrollHeight;
  if (list.lastElementChild?.offsetHeight > stream.clientHeight) {
    list.lastElementChild.scrollIntoView({block:'start'});
  }
}
