import './style.css';
import { describe, type StatusLike, type ViewState } from './view';

interface Runner {
  withSuccessHandler<T>(fn: (value: T) => void): Runner;
  withFailureHandler(fn: (error: Error) => void): Runner;
  getStatus(): void;
  setup(): void;
}

declare global {
  interface Window {
    google?: { script: { run: Runner } };
  }
}

const message = document.getElementById('message')!;
const actions = document.getElementById('actions')!;
const today = document.getElementById('today')!;

today.textContent = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }).format(new Date());

function run(): Runner | null {
  return window.google?.script?.run ?? null;
}

function call(name: 'getStatus' | 'setup', next: (status: StatusLike) => void) {
  const runner = run();
  if (!runner) return render({ kind: 'error', detail: 'Apps Script 밖에서 열었어요' });
  runner
    .withSuccessHandler<StatusLike>(next)
    .withFailureHandler((err) => render({ kind: 'error', detail: err.message }))
    [name]();
}

function load() {
  render({ kind: 'loading' });
  call('getStatus', (status) => render(status.ready ? { kind: 'ready', status } : { kind: 'not-ready' }));
}

function prepare() {
  render({ kind: 'working' });
  call('setup', (status) => render(status.ready ? { kind: 'ready', status } : { kind: 'error', detail: status.message ?? '' }));
}

function render(state: ViewState) {
  const vm = describe(state);
  message.textContent = vm.message;
  actions.replaceChildren(
    ...vm.actions.map((action) => {
      if (action.type === 'link') {
        const a = document.createElement('a');
        a.className = 'link';
        a.href = action.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = action.label;
        return a;
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'button';
      b.textContent = action.label;
      b.disabled = !!action.disabled;
      b.addEventListener('click', state.kind === 'error' ? load : prepare);
      return b;
    }),
  );
}

load();
