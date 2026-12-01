import { describe as suite, expect, it } from 'vitest';
import { describe } from './view';

suite('첫 화면 문구', () => {
  it('준비 전이면 준비 버튼 하나만 보인다', () => {
    const vm = describe({ kind: 'not-ready' });
    expect(vm.actions).toEqual([{ type: 'button', label: '일기장 준비하기' }]);
  });

  it('준비 중에는 버튼을 누를 수 없다', () => {
    expect(describe({ kind: 'working' }).actions[0]).toMatchObject({ disabled: true });
  });

  it('준비되면 시트와 폴더 링크를 준다', () => {
    const vm = describe({ kind: 'ready', status: { ready: true, sheetUrl: 'https://s', folderUrl: 'https://f' } });
    expect(vm.actions.map((a) => a.label)).toEqual(['시트 열기', 'Drive 폴더 열기']);
  });

  it('서버가 준 결과 문구를 앞에 쓴다', () => {
    const vm = describe({ kind: 'ready', status: { ready: true, message: '이미 준비되어 있어요.' } });
    expect(vm.message.startsWith('이미 준비되어 있어요.')).toBe(true);
  });

  it('실패하면 무엇이 안 됐는지와 다시 시도할 길을 준다', () => {
    const vm = describe({ kind: 'error', detail: 'timeout' });
    expect(vm.message).toContain('timeout');
    expect(vm.actions[0]).toMatchObject({ label: '다시 시도하기' });
  });
});
