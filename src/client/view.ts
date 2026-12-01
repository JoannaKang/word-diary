// 첫 화면의 상태 → 보여 줄 문구·행동. DOM과 떼어 두어 테스트하고 스크린샷 픽스처로도 쓴다.
export interface StatusLike {
  ready: boolean;
  sheetUrl?: string;
  folderUrl?: string;
  message?: string;
}

export type ViewState =
  | { kind: 'loading' }
  | { kind: 'not-ready' }
  | { kind: 'working' }
  | { kind: 'ready'; status: StatusLike }
  | { kind: 'error'; detail: string };

export interface ViewModel {
  message: string;
  actions: Array<{ type: 'button'; label: string; disabled?: boolean } | { type: 'link'; label: string; href: string }>;
}

export function describe(state: ViewState): ViewModel {
  switch (state.kind) {
    case 'loading':
      return { message: '일기장을 펼치는 중이에요…', actions: [] };
    case 'not-ready':
      return {
        message: '아직 일기장이 없어요. 내 Google Drive에 시트와 사진 폴더를 만들어 둘게요.',
        actions: [{ type: 'button', label: '일기장 준비하기' }],
      };
    case 'working':
      return { message: '시트와 폴더를 만드는 중이에요…', actions: [{ type: 'button', label: '준비하는 중', disabled: true }] };
    case 'ready': {
      const actions: ViewModel['actions'] = [];
      if (state.status.sheetUrl) actions.push({ type: 'link', label: '시트 열기', href: state.status.sheetUrl });
      if (state.status.folderUrl) actions.push({ type: 'link', label: 'Drive 폴더 열기', href: state.status.folderUrl });
      const lead = state.status.message ?? '일기장이 준비되어 있어요.';
      return { message: `${lead} 기록하는 화면은 다음에 이어서 만들어요.`, actions };
    }
    case 'error':
      return {
        message: `일기장을 열지 못했어요. 잠시 뒤 다시 열어 주세요. (${state.detail})`,
        actions: [{ type: 'button', label: '다시 시도하기' }],
      };
  }
}
