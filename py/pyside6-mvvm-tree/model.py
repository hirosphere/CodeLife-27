from dataclasses import dataclass, field
from typing import List, Optional


@dataclass
class TaskNode:
    """階層データの1ノードを表す純粋なドメインモデル"""

    name: str
    assignee: str = ""
    progress: int = 0
    parent: Optional["TaskNode"] = field(default=None, repr=False)
    children: List["TaskNode"] = field(default_factory=list, repr=False)

    def add_child(self, child: "TaskNode") -> "TaskNode":
        child.parent = self
        self.children.append(child)
        return child

    def remove_child(self, row: int) -> bool:
        if 0 <= row < len(self.children):
            removed = self.children.pop(row)
            removed.parent = None
            return True
        return False

    def row(self) -> int:
        if self.parent:
            return self.parent.children.index(self)
        return 0


class ProjectModel:
    """アプリケーション全体のデータ保持と操作"""

    def __init__(self):
        self.root = TaskNode("Root")
        self._seed_data()

    def _seed_data(self):
        dev = self.root.add_child(TaskNode("開発フェーズ", "チームA", 50))
        dev.add_child(TaskNode("アーキテクチャ設計", "佐藤", 100))
        backend = dev.add_child(TaskNode("バックエンド実装", "鈴木", 40))
        backend.add_child(TaskNode("API設計", "鈴木", 80))
        backend.add_child(TaskNode("DBマイグレーション", "高橋", 0))

        qa = self.root.add_child(TaskNode("QA・テスト", "チームB", 10))
        qa.add_child(TaskNode("結合テスト仕様書", "田中", 20))
