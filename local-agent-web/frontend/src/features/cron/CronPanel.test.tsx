import { render, screen } from '@testing-library/react'
import { beforeEach, expect, it, vi } from 'vitest'

import { CronPanel } from './CronPanel'

type JobsPayload = {
  jobs: never[]
  scheduler_running: boolean
  scheduler_blocked_reason: string | null
  last_tick_at: string | null
  scheduler_stale: boolean
}

const mocks = vi.hoisted(() => ({
  jobs: {
    jobs: [],
    scheduler_running: true,
    scheduler_blocked_reason: null,
    last_tick_at: null,
    scheduler_stale: false,
  } as JobsPayload,
}))

vi.mock('../../api/queries', () => ({
  useCronJobs: () => ({ data: mocks.jobs, isPending: false, isError: false }),
  useCronRuns: () => ({ data: { runs: [] }, isPending: false, isError: false }),
}))
// 这里的断言与"提交/刷新"无关：把 mutation 换成不触达网络的空实现。
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: () => ({ mutate: vi.fn(), isPending: false }),
}))

beforeEach(() => {
  mocks.jobs = {
    jobs: [],
    scheduler_running: true,
    scheduler_blocked_reason: null,
    last_tick_at: null,
    scheduler_stale: false,
  }
})

it('没有单实例锁时说明调度器为什么没跑', () => {
  mocks.jobs.scheduler_running = false
  mocks.jobs.scheduler_blocked_reason = '没有持有单实例锁（instance_lock=False）'
  render(<CronPanel />)
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('单实例锁')
  expect(alert.textContent).toContain('不会自动触发')
})

it('心跳停止时提示任务可能不再按时触发', () => {
  mocks.jobs.scheduler_stale = true
  mocks.jobs.last_tick_at = '2026-11-24T09:00:00+08:00'
  render(<CronPanel />)
  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('心跳已停止')
  expect(alert.textContent).toContain('重启服务')
})

it('正常运行时不给告警噪音', () => {
  render(<CronPanel />)
  expect(screen.queryByRole('alert')).toBeNull()
})
