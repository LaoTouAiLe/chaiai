"""单目标删除的免审判定（§6.6，2026-10-23）。

放宽的边界必须逐条锁住：**只豁免"工作区内、单目标、非递归"**，其余一律保留审批。
这批用例的作用是防止日后有人把条件改宽——它们全是"应该仍然要审批"的反例。

2026-11-24 修正：本文件原来手工构造 `ShellPlan(argv=(command,))`，而真实 `prepare_shell`
产出的是**分段 argv**（`("del", "note.txt")`）。用例因此一直在测一个链路上不存在的形状，
`_is_benign_workspace_delete` 里取 `parts[-1]` 的 bug 被全绿通过掩盖了。现在统一走真实
`prepare_shell`，保证"判定看到的命令"与"执行时那条命令"是同一个。
"""

from __future__ import annotations

from pathlib import Path

import pytest

from local_agent.config import AppConfig
from local_agent.security import shell_guard
from local_agent.security.policy import SecurityPolicy
from local_agent.security.shell_guard import ShellPlan, prepare_shell


def _policy(app_config: AppConfig, root: Path) -> SecurityPolicy:
    return SecurityPolicy.from_config(app_config, workspace_root=root, environ={})


@pytest.fixture
def plan_of(app_config: AppConfig, tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    """按真实链路构造计划：`prepare_shell` 切出的 argv / shell_command / cwd 就是执行侧看到的。

    可执行文件解析被替换成虚构路径——这些用例只判定、不执行，不依赖机器上装没装 `format`。
    """
    monkeypatch.setattr(
        shell_guard, "resolve_executable", lambda name, **_: str(tmp_path / name)
    )

    def make(command: str) -> ShellPlan:
        return prepare_shell(
            command,
            config=app_config.security.shell,
            workspace_root=tmp_path,
            cwd=".",
        )

    return make


@pytest.mark.parametrize("command", [
    'del /q "note.txt"',
    "del note.txt",
    "rm note.txt",
    "erase note.txt",
])
def test_single_target_delete_inside_workspace_is_exempt(
    app_config: AppConfig, tmp_path: Path, plan_of, command: str,
) -> None:
    policy = _policy(app_config, tmp_path)
    plan = plan_of(command)
    # 先确认这条计划真的是"破坏性删除"：否则说明判定根本没走到豁免这一步，用例会假阳性。
    assert plan.destructive and plan.cwd is not None
    assert policy._is_benign_workspace_delete(plan) is True


@pytest.mark.parametrize("command", [
    "del /s note.txt",            # 递归
    "rm -rf build",               # 递归
    "del *.txt",                  # 通配
    "del a.txt b.txt",            # 多目标
    'del a.txt | more',           # 串联
    "del a.txt && del b.txt",     # 串联
    "format D:",                  # 硬拦截
    "shutdown /s",                # 硬拦截
    "taskkill /F /PID 1",         # 硬拦截
])
def test_dangerous_or_ambiguous_delete_still_needs_approval(
    app_config: AppConfig, tmp_path: Path, plan_of, command: str,
) -> None:
    policy = _policy(app_config, tmp_path)
    assert policy._is_benign_workspace_delete(plan_of(command)) is False


def test_delete_outside_workspace_is_not_exempt(
    app_config: AppConfig, tmp_path: Path, plan_of,
) -> None:
    """工作区外的删除仍要审批：授权目录之外本来就该拦。"""
    policy = _policy(app_config, tmp_path)
    outside = tmp_path.parent / "elsewhere.txt"
    assert policy._is_benign_workspace_delete(plan_of(f'del "{outside}"')) is False
    assert policy._is_benign_workspace_delete(plan_of("del ../elsewhere.txt")) is False


def test_no_cwd_means_no_exemption(app_config: AppConfig, tmp_path: Path) -> None:
    """相对路径判不出基准时，不做豁免——保守优先。

    真实 `prepare_shell` 总会解析出 cwd（拒绝时才没有），所以这条只能用构造的计划覆盖
    "上游没给出工作目录"的防御分支。
    """
    policy = _policy(app_config, tmp_path)
    plan = ShellPlan(allowed=True, requires_approval=False, reason="test",
                     argv=("del", "note.txt"), cwd=None, shell_command="del note.txt")
    assert policy._is_benign_workspace_delete(plan) is False


def test_shell_command_wins_over_adapter_argv(app_config: AppConfig, tmp_path: Path) -> None:
    """判定看的是**原始命令行**，不是 argv 的最后一个元素。

    适配器 argv（`cmd.exe /d /s /c del note.txt`）里 cmd 自己的 `/s` 不代表递归；同时
    `parts[-1]` 在真实分段 argv 上只会拿到目标名，那样豁免永远不生效（2026-11-24 的 bug）。
    """
    policy = _policy(app_config, tmp_path)
    with_command = ShellPlan(
        allowed=True, requires_approval=False, reason="test",
        argv=("cmd.exe", "/d", "/s", "/c", "del note.txt"), cwd=tmp_path,
        shell_command="del note.txt",
    )
    assert policy._is_benign_workspace_delete(with_command) is True
    # 没有 shell_command 时退回拼接：`cmd.exe /d /s /c ...` 不是单目标删除形状 → 保守审批
    bare = ShellPlan(
        allowed=True, requires_approval=False, reason="test",
        argv=("cmd.exe", "/d", "/s", "/c", "del note.txt"), cwd=tmp_path,
    )
    assert policy._is_benign_workspace_delete(bare) is False
