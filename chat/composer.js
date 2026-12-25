import { $, el, button, notify, dialog, close } from '../shared/ui.js';
import { typeset } from './messages.js';

export function mountComposer(submit, stop) {
  const input = $('#input');
  const file = $('#file');
  const send = $('#send');
  let attachment = null;
  let waiting = false;
  let startedAt;
  let resetTimer;
  let activeKey;
  const drafts = new Map();

  function resetLogo() {
    clearTimeout(resetTimer);
    send.classList.remove('thinking');
  }

  function update() {
    input.style.height = 'auto';
    input.style.height = input.scrollHeight + 'px';
    $('#view').hidden = !input.value;
    if (!input.value) $('#preview').hidden = true;
    if (!$('#preview').hidden) typeset($('#preview'), input.value);
    $('#view').textContent = $('#preview').hidden ? '预览' : '收起预览';
    $('#file-chip').hidden = !attachment;
    if (attachment) {
      const remove = button('移除', () => { attachment = null; update(); }, 'x');
      $('#file-chip').replaceChildren(el('span', attachment.name), remove);
    }
  }
  input.oninput = () => {
    if (!waiting) resetLogo();
    update();
  };
  $('#view').onclick = () => { $('#preview').hidden = !$('#preview').hidden; update(); };
  $('#attach').onclick = () => file.click();
  file.onchange = async () => {
    const selected = file.files[0];
    file.value = '';
    if (!selected) return;
    if (!/\.(txt|md|tex)$/i.test(selected.name) || selected.size > 24000) {
      return notify('请选择不超过 24 KB 的 TXT、MD 或 TEX 文件。');
    }
    const key = activeKey;
    try {
      const text = await selected.text();
      if (key !== activeKey) return;
      attachment = {name:selected.name, text};
      update();
    } catch { notify('无法读取文件'); }
  };
  $('#formula').onclick = () => {
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const formulas = [['行内公式', '$□$'], ['独立公式', '$$□$$'], ['分式', '$\\frac{□}{b}$'],
      ['根式', '$\\sqrt{□}$'], ['积分', '$\\int_a^b □\\,dx$'], ['求和', '$\\sum_{i=1}^n □$']];
    dialog('插入公式', ...formulas.map(([label, source]) => button(label + '  ' + source, () => {
      close();
      const text = source.replace('□', () => input.value.slice(start,end));
      input.setRangeText(text,start,end,'end');
      const pos = start + source.indexOf('□') + end - start;
      input.focus();
      input.setSelectionRange(pos,pos);
      update();
    })));
  };
  $('#composer').onsubmit = event => {
    event.preventDefault();
    if (waiting) return stop();
    if (!input.value.trim()) return input.focus();
    const question = input.value.trim() + (attachment ? '\n\n附件 · ' + attachment.name + '\n' + attachment.text : '');
    input.value = '';
    attachment = null;
    update();
    submit(question);
  };
  input.onkeydown = e => {
    if (!e.isComposing && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!waiting) $('#composer').requestSubmit();
    }
  };
  return {
    setTarget(key, subject) {
      if (key !== activeKey) {
        resetLogo();
        if (activeKey && (input.value || attachment)) drafts.set(activeKey, {text:input.value, attachment});
        else drafts.delete(activeKey);
        activeKey = key;
        input.value = drafts.get(key)?.text || '';
        attachment = drafts.get(key)?.attachment || null;
        $('#preview').hidden = true;
      }
      input.placeholder = '输入' + subject.label + '问题，或粘贴 LaTeX 公式…';
      update();
    },
    fill(text) { input.value = text; input.focus(); update(); },
    busy(value, failed) {
      waiting = value;
      send.title = value ? '停止等待' : '发送 (Enter)';
      send.setAttribute('aria-label', value ? '停止等待' : '发送');
      clearTimeout(resetTimer);
      if (value) {
        startedAt = performance.now();
        send.classList.add('thinking');
      } else if (send.classList.contains('thinking')) {
        // Keep the logo visible briefly for instant replies without delaying the response.
        const remaining = 1400 - (performance.now() - startedAt);
        if (failed || remaining <= 0 || input.value) resetLogo();
        else resetTimer = setTimeout(resetLogo, remaining);
      }
    }
  };
}
