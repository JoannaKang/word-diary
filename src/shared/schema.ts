// 시트 구조의 유일한 정의 (PRD 7장). 바꾸면 SCHEMA_VERSION을 올리고 마이그레이션을 함께 남긴다.
export const SCHEMA_VERSION = 1;

export interface SheetDef {
  name: string;
  headers: readonly string[];
}

export const SHEETS: readonly SheetDef[] = [
  {
    name: 'entries',
    headers: [
      'id', 'child_id', 'date', 'date_precision', 'age_label', 'type', 'utterance', 'context',
      'language', 'category', 'tags', 'favorite', 'photo_ids', 'audio_ids', 'related_entry_id',
      'created_at', 'updated_at', 'deleted_at',
    ],
  },
  {
    name: 'media',
    headers: [
      'id', 'entry_id', 'child_id', 'kind', 'original_file_id', 'original_url', 'web_file_id',
      'file_name', 'taken_at', 'caption', 'width', 'height', 'bytes', 'created_at', 'deleted_at',
    ],
  },
  { name: 'categories', headers: ['id', 'name', 'description', 'order', 'color', 'archived'] },
  {
    name: 'children',
    headers: ['id', 'name', 'birth_date', 'gallery_folder_id', 'web_folder_id', 'audio_folder_id', 'order', 'archived'],
  },
  { name: 'settings', headers: ['key', 'value'] },
];

// 최초 1회 주입용 시드. 이후 카테고리의 원본은 시트다 — 화면 코드에서 import하지 않는다.
export const SEED_CATEGORIES: readonly (readonly string[])[] = [
  ['c_mom', '엄마에게 해준 말', '칭찬, 걱정, 다음 약속', '1', '', ''],
  ['c_play', '놀이하며 만든 말', '스스로 만든 놀이 규칙 설명', '2', '', ''],
  ['c_interest', '좋아하는 것들', '그때그때 빠져 있는 것과 그림 읽기. 구체적 대상은 태그로', '3', '', ''],
  ['c_daily', '일상 문장과 감정 표현', '긴 문장, 감정 이름, 정중한 부탁', '4', '', ''],
  ['c_story', '노래, 책, 그리고 에피소드', '노래 바꿔 부르기, 책, 특별한 날', '5', '', ''],
];

export interface SheetState {
  name: string;
  headers: string[];
  dataRows: number;
}

export interface SetupPlan {
  createSheets: SheetDef[];
  appendRows: Record<string, string[][]>;
  refuse?: string;
}

const SEEDS: Record<string, () => string[][]> = {
  categories: () => SEED_CATEGORIES.map((row) => [...row]),
  settings: () => [['schema_version', String(SCHEMA_VERSION)]],
};

// 지금 시트 상태를 보고 무엇을 만들지 정한다. 헤더가 정의와 어긋난 탭이 하나라도 있으면
// 사람이 고친 시트를 덮어쓸 수 있으므로 아무것도 하지 않는다.
export function planSetup(existing: SheetState[]): SetupPlan {
  const byName = new Map(existing.map((s) => [s.name, s]));
  for (const def of SHEETS) {
    const found = byName.get(def.name);
    if (found && def.headers.some((h, i) => found.headers[i] !== h)) {
      return { createSheets: [], appendRows: {}, refuse: `'${def.name}' 탭의 머리글이 예상과 달라요` };
    }
  }

  const createSheets = SHEETS.filter((def) => !byName.has(def.name));
  const appendRows: Record<string, string[][]> = {};
  for (const [name, seed] of Object.entries(SEEDS)) {
    if ((byName.get(name)?.dataRows ?? 0) === 0) appendRows[name] = seed();
  }
  return { createSheets, appendRows };
}
