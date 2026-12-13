from typing import Any, Optional
from PySide6.QtCore import (
    QAbstractItemModel,
    QModelIndex,
    Qt,
    Signal,
    Slot,
)
from model import ProjectModel, TaskNode


class ProjectTreeViewModel(QAbstractItemModel):
    """階層テーブル用のViewModel"""

    # Viewへ通知するシグナル（選択アイテムの詳細表示用など）
    selected_node_changed = Signal(str)

    HEADERS = ["タスク名", "担当者", "進捗率 (%)"]

    def __init__(self, project_model: ProjectModel, parent=None):
        super().__init__(parent)
        self._model = project_model
        self._current_index: QModelIndex = QModelIndex()

    # --- QAbstractItemModel 必須実装 ---

    def columnCount(self, parent: QModelIndex = QModelIndex()) -> int:
        return len(self.HEADERS)

    def rowCount(self, parent: QModelIndex = QModelIndex()) -> int:
        if parent.column() > 0:
            return 0
        parent_node = self._get_node(parent)
        return len(parent_node.children)

    def headerData(
        self, section: int, orientation: Qt.Orientation, role: int = Qt.DisplayRole
    ) -> Any:
        if orientation == Qt.Horizontal and role == Qt.DisplayRole:
            return self.HEADERS[section]
        return None

    def index(
        self, row: int, column: int, parent: QModelIndex = QModelIndex()
    ) -> QModelIndex:
        if not self.hasIndex(row, column, parent):
            return QModelIndex()

        parent_node = self._get_node(parent)
        child_node = parent_node.children[row]
        return self.createIndex(row, column, child_node)

    def parent(self, index: QModelIndex) -> QModelIndex:
        if not index.isValid():
            return QModelIndex()

        child_node = self._get_node(index)
        parent_node = child_node.parent

        if parent_node is None or parent_node == self._model.root:
            return QModelIndex()

        return self.createIndex(parent_node.row(), 0, parent_node)

    # --- データの表示・編集（双方向バインディング） ---

    def data(self, index: QModelIndex, role: int = Qt.DisplayRole) -> Any:
        if not index.isValid():
            return None

        node = self._get_node(index)
        col = index.column()

        if role in (Qt.DisplayRole, Qt.EditRole):
            if col == 0:
                return node.name
            elif col == 1:
                return node.assignee
            elif col == 2:
                return node.progress if role == Qt.EditRole else f"{node.progress}%"

        if role == Qt.TextAlignmentRole and col == 2:
            return Qt.AlignRight | Qt.AlignVCenter

        return None

    def flags(self, index: QModelIndex) -> Qt.ItemFlags:
        if not index.isValid():
            return Qt.NoItemFlags
        # 全列を編集可能にする
        return Qt.ItemIsEnabled | Qt.ItemIsSelectable | Qt.ItemIsEditable

    def setData(
        self, index: QModelIndex, value: Any, role: int = Qt.EditRole
    ) -> bool:
        if not index.isValid() or role != Qt.EditRole:
            return False

        node = self._get_node(index)
        col = index.column()

        if col == 0:
            text = str(value).strip()
            if not text:
                return False
            node.name = text
        elif col == 1:
            node.assignee = str(value).strip()
        elif col == 2:
            try:
                val = max(0, min(100, int(value)))
                node.progress = val
            except ValueError:
                return False
        else:
            return False

        # 変更をViewへ通知
        self.dataChanged.emit(index, index, [Qt.DisplayRole, Qt.EditRole])
        self._notify_selection_info()
        return True

    # --- コマンド / 状態管理メソッド ---

    @Slot(QModelIndex)
    def set_current_index(self, index: QModelIndex):
        """Viewでの選択変更を受け取る"""
        self._current_index = index
        self._notify_selection_info()

    @Slot()
    def add_child_task(self):
        """選択中のノード配下に新規タスクを追加"""
        parent_index = self._current_index
        # 2列目以降が選択されていても、ツリー構造の親は0列目基準にする
        if parent_index.isValid():
            parent_index = parent_index.siblingAtColumn(0)

        parent_node = self._get_node(parent_index)
        row = len(parent_node.children)

        self.beginInsertRows(parent_index, row, row)
        parent_node.add_child(TaskNode("新規タスク", "未定", 0))
        self.endInsertRows()

    @Slot()
    def remove_selected_task(self):
        """選択中のノードを削除"""
        if not self._current_index.isValid():
            return

        target_index = self._current_index.siblingAtColumn(0)
        node = self._get_node(target_index)
        parent_node = node.parent
        if not parent_node:
            return

        row = node.row()
        parent_index = self.parent(target_index)

        self.beginRemoveRows(parent_index, row, row)
        parent_node.remove_child(row)
        self.endRemoveRows()

        self._current_index = QModelIndex()
        self._notify_selection_info()

    # --- ヘルパー ---

    def _get_node(self, index: QModelIndex) -> TaskNode:
        if index.isValid():
            node = index.internalPointer()
            if node:
                return node
        return self._model.root

    def _notify_selection_info(self):
        if not self._current_index.isValid():
            self.selected_node_changed.emit("選択なし")
            return
        node = self._get_node(self._current_index)
        info = f"選択中: {node.name} | 担当: {node.assignee} | 進捗: {node.progress}%"
        self.selected_node_changed.emit(info)
