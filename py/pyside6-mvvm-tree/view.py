import sys
from PySide6.QtCore import Qt
from PySide6.QtWidgets import (
    QApplication,
    QHBoxLayout,
    QLabel,
    QMainWindow,
    QPushButton,
    QTreeView,
    QVBoxLayout,
    QWidget,
)
from model import ProjectModel
from viewmodel import ProjectTreeViewModel


class HierarchicalTableView(QTreeView):
    """階層テーブル用のカスタムQTreeView"""

    def __init__(self, parent=None):
        super().__init__(parent)
        self.setAlternatingRowColors(True)
        self.setSelectionBehavior(QTreeView.SelectRows)
        self.setSelectionMode(QTreeView.SingleSelection)
        self.setUniformRowHeights(True)
        self.setAnimated(True)

        # テーブルらしい見た目にするためのスタイルシート
        self.setStyleSheet("""
            QTreeView {
                show-decoration-selected: 1;
                border: 1px solid #cccccc;
                gridline-color: #e0e0e0;
                font-size: 13px;
            }
            QTreeView::item {
                padding: 4px;
                border-right: 1px solid #eaeaea;
                border-bottom: 1px solid #eaeaea;
            }
            QTreeView::item:selected {
                background-color: #0078d4;
                color: white;
            }
            QHeaderView::section {
                background-color: #f3f3f3;
                padding: 6px;
                border: none;
                border-right: 1px solid #d0d0d0;
                border-bottom: 1px solid #d0d0d0;
                font-weight: bold;
            }
        """)


class MainWindow(QMainWindow):
    def __init__(self, viewmodel: ProjectTreeViewModel):
        super().__init__()
        self.vm = viewmodel
        self.setWindowTitle("PySide6 MVVM 階層テーブルサンプル")
        self.resize(700, 450)

        self._setup_ui()
        self._bind_viewmodel()

    def _setup_ui(self):
        central = QWidget()
        self.setCentralWidget(central)
        layout = QVBoxLayout(central)

        # ツールバー領域
        btn_layout = QHBoxLayout()
        self.btn_add = QPushButton("子タスク追加")
        self.btn_remove = QPushButton("選択タスク削除")
        self.btn_expand = QPushButton("すべて展開")
        btn_layout.addWidget(self.btn_add)
        btn_layout.addWidget(self.btn_remove)
        btn_layout.addStretch()
        btn_layout.addWidget(self.btn_expand)
        layout.addLayout(btn_layout)

        # 階層テーブル
        self.tree_view = HierarchicalTableView()
        layout.addWidget(self.tree_view)

        # ステータス表示ラベル
        self.status_label = QLabel("選択なし")
        layout.addWidget(self.status_label)

    def _bind_viewmodel(self):
        # モデルのバインド
        self.tree_view.setModel(self.vm)
        self.tree_view.expandAll()
        self.tree_view.setColumnWidth(0, 280)
        self.tree_view.setColumnWidth(1, 150)

        # View -> ViewModel (ユーザー操作の伝達)
        self.btn_add.clicked.connect(self.vm.add_child_task)
        self.btn_remove.clicked.connect(self.vm.remove_selected_task)
        self.btn_expand.clicked.connect(self.tree_view.expandAll)

        selection_model = self.tree_view.selectionModel()
        selection_model.currentChanged.connect(
            lambda current, _: self.vm.set_current_index(current)
        )

        # ViewModel -> View (状態変化の反映)
        self.vm.selected_node_changed.connect(self.status_label.setText)


def main():
    app = QApplication(sys.argv)

    # MVVMの組み立て (Dependency Injection)
    model = ProjectModel()
    viewmodel = ProjectTreeViewModel(model)
    window = MainWindow(viewmodel)

    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
