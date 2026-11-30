"""任务中心的只读索引视图。"""

from __future__ import annotations

from functools import partial
from typing import TYPE_CHECKING

from local_agent.application.models import TaskCenterView, TaskView, WorkspaceRef
from local_agent.persistence.job_store import (
    JOB_STATE_NEEDS_REVIEW,
    JOB_STATE_WAITING_USER,
    JOB_STATES,
    TERMINAL_JOB_STATES,
)

if TYPE_CHECKING:
    from local_agent.application.service import ApplicationService


def list_tasks(service: ApplicationService, *, workspace_id: str | None,
               include_finished: bool, limit: int) -> TaskCenterView:
    """任务中心的一页（架构 §17.6，v0.6 T62）：**只读**索引，不读任何会话的 Checkpoint。

    数据来源只有两处：会话索引（工作区 ↔ 会话、标题）与任务索引（状态与时间戳）。
    "任务在等什么"由页面按状态推导（§17.6 的闭集），服务端不猜、也不引入第二个真源。

    两条口径写在这里，避免被当成 bug：

    - **已归档会话的任务不进列表**——归档就是"离开视线"（归档时若还有待审批会被 §15.2 拒绝）。
    - `counts` / `pending_count` 在**全量结果**上算，只有 `tasks` 受 `limit` 截断。
    """
    jobs = service._jobs
    empty = dict.fromkeys(JOB_STATES, 0)
    if jobs is None:
        return TaskCenterView(tasks=[], counts=empty, pending_count=0)
    root = service._root_of(None, workspace_id)
    sessions = service._sqlite_access(
        partial(service._sessions.list_sessions, workspace_root=root, archived=False)
    )
    by_id = {session.session_id: session for session in sessions}
    # **不要**包在 `_sqlite_access` 里：任务索引与 Checkpoint 共用同一把**不可重入**的
    # `threading.Lock`，JobStore 的每个公开方法已经在锁内执行——再套一层会直接死锁（T58 的实证）。
    rows = jobs.list_for_sessions(list(by_id))
    counts = dict(empty)
    refs: dict[str, WorkspaceRef | None] = {}
    visible: list[TaskView] = []
    for job in rows:  # 已按登记时间倒序
        counts[job.state] = counts.get(job.state, 0) + 1
        session = by_id.get(job.session_id)
        if session is None:  # 归档 / 删除竞态：跳过，不伪造标题
            continue
        if not include_finished and job.state in TERMINAL_JOB_STATES:
            continue
        if session.workspace_root not in refs:
            refs[session.workspace_root] = service._workspace_ref(session)
        visible.append(service._task_view(job, session, refs[session.workspace_root]))
    return TaskCenterView(
        tasks=visible[:limit],
        counts=counts,
        pending_count=counts[JOB_STATE_WAITING_USER] + counts[JOB_STATE_NEEDS_REVIEW],
    )
