// 解決コンパスへの引っ越し（Tsugite は解決コンパスの「やり切る」画面に統合された）
// プロジェクトとタスクを JSON にまとめ、ファイル保存かコピーで持ち出す。
import { Project, Task } from './types';
import { showToast } from './ui';

const ms = (ts: { toMillis(): number } | null): number | null => (ts ? ts.toMillis() : null);

export function buildExport(projects: Project[], tasks: Task[]): string {
  return JSON.stringify({
    app: 'tsugite',
    version: 1,
    exportedAt: Date.now(),
    projects: projects.map((p) => ({
      id: p.id, title: p.title, order: p.order, archived: p.archived,
      createdAt: ms(p.createdAt) ?? Date.now(), updatedAt: ms(p.updatedAt) ?? ms(p.createdAt) ?? Date.now(),
    })),
    tasks: tasks.map((t) => ({
      id: t.id, projectId: t.projectId, parentId: t.parentId, title: t.title, completed: t.completed,
      completedAt: ms(t.completedAt), order: t.order,
      createdAt: ms(t.createdAt) ?? Date.now(), updatedAt: ms(t.updatedAt) ?? ms(t.createdAt) ?? Date.now(),
    })),
  });
}

export function downloadExport(json: string): void {
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const d = new Date();
  a.href = url;
  a.download = `tsugite-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}.json`;
  document.body.append(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('引っ越し用データを保存しました');
}

export async function copyExport(json: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(json);
    showToast('コピーしました。解決コンパスに貼り付けてください');
  } catch {
    showToast('コピーできませんでした。「ファイルに保存」をお使いください');
  }
}
