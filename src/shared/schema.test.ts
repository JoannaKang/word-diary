import { describe, expect, it } from 'vitest';
import { SHEETS, SEED_CATEGORIES, planSetup, type SheetState } from './schema';

const headersOf = (name: string) => SHEETS.find((s) => s.name === name)!.headers;

describe('SHEETS', () => {
  it('PRD 7장의 탭 다섯 개를 가진다', () => {
    expect(SHEETS.map((s) => s.name)).toEqual(['entries', 'media', 'categories', 'children', 'settings']);
  });

  it('기록과 미디어는 child_id를 가진다 (결정 004)', () => {
    expect(headersOf('entries')).toContain('child_id');
    expect(headersOf('media')).toContain('child_id');
  });

  it('지우기는 deleted_at으로만 한다', () => {
    expect(headersOf('entries')).toContain('deleted_at');
    expect(headersOf('media')).toContain('deleted_at');
  });
});

describe('planSetup', () => {
  const fresh: SheetState[] = [];

  it('빈 스프레드시트에는 탭을 모두 만들고 카테고리와 스키마 버전을 심는다', () => {
    const plan = planSetup(fresh);
    expect(plan.refuse).toBeUndefined();
    expect(plan.createSheets.map((s) => s.name)).toEqual(SHEETS.map((s) => s.name));
    expect(plan.appendRows.categories).toHaveLength(SEED_CATEGORIES.length);
    expect(plan.appendRows.settings).toEqual([['schema_version', '1']]);
  });

  it('이미 맞게 만들어진 탭은 건드리지 않고, 데이터가 있으면 다시 심지 않는다', () => {
    const existing: SheetState[] = SHEETS.map((s) => ({ name: s.name, headers: [...s.headers], dataRows: 3 }));
    const plan = planSetup(existing);
    expect(plan.createSheets).toEqual([]);
    expect(plan.appendRows).toEqual({});
  });

  it('빠진 탭만 만든다', () => {
    const existing: SheetState[] = SHEETS.filter((s) => s.name !== 'media').map((s) => ({
      name: s.name,
      headers: [...s.headers],
      dataRows: 1,
    }));
    expect(planSetup(existing).createSheets.map((s) => s.name)).toEqual(['media']);
  });

  it('헤더가 다른 탭이 있으면 아무것도 하지 않는다 (확신이 없으면 쓰지 않음)', () => {
    const existing: SheetState[] = [{ name: 'entries', headers: ['id', 'date'], dataRows: 5 }];
    const plan = planSetup(existing);
    expect(plan.refuse).toMatch(/entries/);
    expect(plan.createSheets).toEqual([]);
    expect(plan.appendRows).toEqual({});
  });

  it('사람이 오른쪽 끝에 덧붙인 열은 허용한다', () => {
    const existing: SheetState[] = SHEETS.map((s) => ({
      name: s.name,
      headers: [...s.headers, '내 메모'],
      dataRows: 1,
    }));
    expect(planSetup(existing).refuse).toBeUndefined();
  });
});
