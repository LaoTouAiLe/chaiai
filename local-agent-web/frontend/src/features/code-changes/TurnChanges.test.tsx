import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'
import { TurnChanges } from './TurnChanges'

const mocks = vi.hoisted(() => ({ restore: vi.fn(), useSessionChanges: vi.fn() }))
const localFile = {
  path: 'target.py', kind: 'modify', additions: 1, deletions: 1, edits: 1,
  last_at: '2026-10-29T12:00:00Z', has_baseline: true,
}
const externalFile = { ...localFile, path: '/external/report.py', outside_workspace: true }

vi.mock('../../api/queries', () => ({
  useSessionChanges: mocks.useSessionChanges,
  useSessionChangeDiff: () => ({ data: undefined, isLoading: false, isError: false }),
  useRestoreChanges: () => ({ mutate: mocks.restore, data: undefined, error: null,
    isPending: false, reset: vi.fn() }),
}))

beforeEach(() => {
  mocks.restore.mockReset()
  mocks.useSessionChanges.mockReturnValue({ data: { turns: [{ run_id: 'run-1', files: [localFile] }] } })
})

it.each(['run-1', 'run-1:user', 'tool:run-1:write'])('restores the run represented by message id %s', (turnId) => {
  render(<TurnChanges sessionId="session-1" turnId={turnId} selectedPath={null} onSelect={vi.fn()} />)
  fireEvent.click(screen.getByRole('button', { name: '还原' }))
  fireEvent.click(screen.getByRole('button', { name: '确认还原' }))
  expect(mocks.restore).toHaveBeenCalledWith(expect.objectContaining({
    scope: 'turn', run_id: 'run-1', force: false,
  }), expect.any(Object))
})

it('offers manual restore guidance when only external files changed', () => {
  mocks.useSessionChanges.mockReturnValue({ data: { turns: [{ run_id: 'run-1', files: [externalFile] }] } })
  render(<TurnChanges sessionId="session-1" turnId="run-1" selectedPath={null} onSelect={vi.fn()} />)
  expect(screen.getByText('目录外的 1 个文件需手动还原。')).toBeVisible()
  expect(screen.queryByRole('button', { name: '还原' })).toBeNull()
})

it('explains the automatic restore scope in a mixed turn', () => {
  mocks.useSessionChanges.mockReturnValue({ data: { turns: [{ run_id: 'run-1', files: [localFile, externalFile] }] } })
  render(<TurnChanges sessionId="session-1" turnId="run-1" selectedPath={null} onSelect={vi.fn()} />)
  expect(screen.getByText('目录外的 1 个文件需手动还原。')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: '还原' }))
  expect(screen.getByText('把这 1 个文件退回到本轮开始前的样子。')).toBeVisible()
  fireEvent.click(screen.getByRole('button', { name: '确认还原' }))
  expect(mocks.restore).toHaveBeenCalledWith(expect.objectContaining({
    scope: 'turn', run_id: 'run-1',
  }), expect.any(Object))
})
