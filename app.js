'use strict';
const workflows = {
  brief: [
    ['Turn my notes into a clear project brief.', 'A useful brief starts with the goal, intended audience, deliverables, and constraints. I’ve organized your notes around those headings.'],
    ['Break the brief into an actionable outline.', 'Here’s the outline: define the problem, agree on the scope, prepare the first draft, then review it against the brief.'],
    ['Review the outline and suggest improvements.', 'Give each section an owner and a clear outcome. Add a review checkpoint before the final draft to catch gaps early.']
  ],
  code: [
    ['Explain what this function is doing.', 'The function validates its input, processes each entry, and returns the resulting collection. Here’s how those steps fit together.'],
    ['Look for edge cases and potential bugs.', 'Check empty input, missing fields, and repeated entries. Those are good starting points for reviewing the function’s behavior.'],
    ['Suggest a focused set of regression tests.', 'Test valid input, an empty list, and malformed entries. Each test should capture an observable result that matters to the caller.']
  ],
  content: [
    ['Brainstorm a few angles for this topic.', 'Start with a practical guide, a common mistake to explain, or a first-hand account. Choose the angle that best serves your audience.'],
    ['Develop the strongest angle into an outline.', 'Open with the reader’s question, explain the idea with a concrete example, and close with a useful next step.'],
    ['Turn the outline into a first draft.', 'Here’s a first draft based on that structure. Review its examples and facts before publishing, then adjust the wording to your voice.']
  ]
};
const samples = [
  ['Blog outline', 'Writing & Content', 'Create an outline for a practical guide to my topic.'],
  ['Code review', 'Coding & Development', 'Review this function for clarity and edge cases.'],
  ['Meeting summary', 'Business', 'Turn these meeting notes into decisions and action items.']
];
const $ = id => document.getElementById(id);
let queue = [];
let history = [];
let running = false;
let paused = false;
let timer = null;
let toastTimer = null;
let generation = 0;
let nextId = 0;

function toast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 2500);
}
function showPreview(name) {
  const names = ['queue', 'library', 'history'];
  for (const item of names) {
    const selected = item === name;
    $('preview-' + item).hidden = !selected;
    $('tab-' + item).classList.toggle('active', selected);
    $('tab-' + item).setAttribute('aria-selected', String(selected));
    $('tab-' + item).tabIndex = selected ? 0 : -1;
  }
}
function render() {
  $('queue-count').textContent = queue.length;
  $('queue-list').replaceChildren(...queue.map(item => {
    const row = document.createElement('div');
    row.className = 'queue-item' + (item.status === 'running' ? ' is-running' : item.status === 'done' ? ' is-done' : '');
    const marker = document.createElement('span');
    marker.className = 'item-marker';
    marker.textContent = item.status === 'done' ? '✓' : item.status === 'running' ? '·' : '';
    marker.setAttribute('aria-label', item.status);
    const text = document.createElement('p');
    text.textContent = item.text;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'remove-prompt';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove prompt ' + item.text);
    remove.disabled = running || item.status === 'running';
    remove.onclick = () => { queue = queue.filter(entry => entry.id !== item.id); render(); };
    row.append(marker, text, remove);
    return row;
  }));
  $('panel-status').textContent = running ? 'Running' : paused ? 'Paused' : queue.length && queue.every(item => item.status === 'done') ? 'Complete' : 'Ready';
  $('panel-status').classList.toggle('running', running);
  const hasPending = queue.some(item => item.status !== 'done');
  $('run-demo').textContent = running ? 'Pause demo' : paused ? 'Resume demo' : queue.length && !hasPending ? 'Run again' : 'Run demo';
  $('run-demo').disabled = !queue.length;
  $('prompt-input').disabled = running;
  $('add-prompt').querySelector('button').disabled = running;
  $('workflow-select').disabled = running;
  $('history-list').replaceChildren();
  if (!history.length) {
    const empty = document.createElement('p');
    empty.className = 'empty-history';
    empty.textContent = 'Run the demo to see your completed prompts here.';
    $('history-list').append(empty);
  } else for (const item of history) {
    const row = document.createElement('div');
    row.className = 'history-entry';
    row.textContent = '✓ ' + item;
    $('history-list').append(row);
  }
}
function addMessage(role, text) {
  const message = document.createElement('div');
  message.className = 'message ' + role;
  if (role === 'assistant') {
    const label = document.createElement('span');
    label.className = 'assistant-label';
    label.textContent = 'SIMULATED RESPONSE';
    message.append(label);
  }
  const body = document.createElement('p');
  body.textContent = text;
  message.append(body);
  $('chat-log').append(message);
  $('chat-log').scrollTop = $('chat-log').scrollHeight;
}
function resetWorkflow() {
  clearTimeout(timer);
  generation++;
  running = false;
  paused = false;
  history = [];
  queue = workflows[$('workflow-select').value].map(([text, answer]) => ({ id: ++nextId, text, answer, status: 'pending' }));
  $('chat-log').replaceChildren();
  addMessage('user', 'I have an idea. Help me work through it, one step at a time.');
  addMessage('assistant', 'Line up your prompts in QPrompter, then run the demo to see how the queue moves forward.');
  render();
}
function step() {
  if (!running) return;
  const item = queue.find(entry => entry.status !== 'done');
  if (!item) { running = false; paused = false; render(); return; }
  const version = generation;
  if (item.status !== 'running') { item.status = 'running'; addMessage('user', item.text); }
  render();
  timer = setTimeout(() => {
    if (version !== generation || !running) return;
    addMessage('assistant', item.answer || 'This is a simulated response to your queued prompt. In the extension, your selected AI provider supplies the actual answer.');
    item.status = 'done';
    history.unshift(item.text);
    render();
    timer = setTimeout(step, 650);
  }, 1500);
}
$('run-demo').addEventListener('click', () => {
  if (running) { running = false; paused = true; clearTimeout(timer); render(); return; }
  if (queue.every(item => item.status === 'done')) {
    generation++;
    history = [];
    queue.forEach(item => item.status = 'pending');
    $('chat-log').replaceChildren();
  }
  running = true;
  paused = false;
  showPreview('queue');
  step();
});
$('reset-demo').addEventListener('click', resetWorkflow);
$('workflow-select').addEventListener('change', resetWorkflow);
$('add-prompt').addEventListener('submit', event => {
  event.preventDefault();
  const text = $('prompt-input').value.trim();
  if (!text || running) return;
  if (queue.length >= 12) { toast('This preview supports up to 12 prompts.'); return; }
  queue.push({ id: ++nextId, text, status: 'pending' });
  $('prompt-input').value = '';
  render();
});
for (const [title, category, text] of samples) {
  const button = document.createElement('button');
  button.className = 'template-sample';
  button.type = 'button';
  button.textContent = title;
  const subtitle = document.createElement('span');
  subtitle.textContent = category + ' · Add to demo queue';
  button.append(subtitle);
  button.onclick = () => {
    if (running) { toast('Pause the demo to add a template.'); return; }
    if (queue.length >= 12) { toast('This preview supports up to 12 prompts.'); return; }
    queue.push({ id: ++nextId, text, status: 'pending' });
    showPreview('queue');
    render();
    toast('Template added to the demo queue.');
  };
  $('template-list').append(button);
}
function tabKeyboard(event, tabs) {
  const index = tabs.indexOf(event.currentTarget);
  let next;
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  if (next === undefined) return;
  event.preventDefault();
  tabs[next].click();
  tabs[next].focus();
}
const previewTabs = ['queue', 'library', 'history'].map(name => $('tab-' + name));
for (const tab of previewTabs) {
  tab.addEventListener('click', () => showPreview(tab.id.replace('tab-', '')));
  tab.addEventListener('keydown', event => tabKeyboard(event, previewTabs));
}
const installTabs = ['zip', 'source'].map(name => $('install-' + name + '-tab'));
for (const tab of installTabs) {
  tab.addEventListener('click', () => {
    for (const current of installTabs) {
      const selected = current === tab;
      current.classList.toggle('active', selected);
      current.setAttribute('aria-selected', String(selected));
      current.tabIndex = selected ? 0 : -1;
      $(current.getAttribute('aria-controls')).hidden = !selected;
    }
  });
  tab.addEventListener('keydown', event => tabKeyboard(event, installTabs));
}
async function copyText(text, message) {
  try { await navigator.clipboard.writeText(text); toast(message); }
  catch { toast('Copy unavailable. Select and copy the displayed text.'); }
}
$('copy-clone').addEventListener('click', () => copyText('git clone https://github.com/theponytailguy/qprompter.git', 'Clone command copied.'));
for (const button of document.querySelectorAll('.copy-url')) button.addEventListener('click', () => copyText('chrome://extensions', 'Chrome extensions address copied.'));
resetWorkflow();
