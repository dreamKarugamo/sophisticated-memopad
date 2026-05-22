import React, { useState, useEffect } from "react";
import { marked } from "marked";

// --- 型定義 ---
interface MemoItem {
    id: string;
    title: string;
    content: string;
    updatedAt: string;
}

// --- スタイル定義 ---
const styles = {
    container: {
        display: "flex",
        flexDirection: "column" as const,
        height: "100vh",
        backgroundColor: "#121212",
        color: "#E0E0E0",
        fontFamily: "sans-serif",
    },
    header: {
        padding: "12px 20px",
        backgroundColor: "#1E1E1E",
        borderBottom: "1px solid #333333",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
    },
    title: {
        margin: 0,
        fontSize: "18px",
        color: "#00E676",
        fontWeight: "bold",
    },
    headerActions: {
        display: "flex",
        alignItems: "center",
        gap: "16px",
    },
    downloadButton: {
        padding: "6px 12px",
        backgroundColor: "transparent",
        color: "#00E676",
        border: "1px solid #00E676",
        borderRadius: "4px",
        fontSize: "13px",
        fontWeight: "bold" as const,
        cursor: "pointer",
        transition: "all 0.2s",
    },
    status: {
        fontSize: "12px",
        color: "#888888",
    },
    workspace: {
        display: "flex",
        flex: 1,
        overflow: "hidden",
    },
    sidebar: {
        width: "260px",
        backgroundColor: "#181818",
        borderRight: "1px solid #333333",
        display: "flex",
        flexDirection: "column" as const,
    },
    newButton: {
        margin: "16px",
        padding: "10px",
        backgroundColor: "#00E676",
        color: "#121212",
        border: "none",
        borderRadius: "4px",
        fontWeight: "bold" as const,
        cursor: "pointer",
        fontSize: "14px",
        transition: "background-color 0.2s",
    },
    memoList: {
        flex: 1,
        overflowY: "auto" as const,
        padding: "0 8px",
    },
    memoItem: (isActive: boolean) => ({
        padding: "12px",
        marginBottom: "6px",
        borderRadius: "4px",
        backgroundColor: isActive ? "#2A2A2A" : "transparent",
        borderLeft: isActive ? "4px solid #00E676" : "4px solid transparent",
        cursor: "pointer",
        transition: "background-color 0.2s",
    }),
    memoItemTitle: {
        fontSize: "14px",
        fontWeight: "bold" as const,
        color: "#FFFFFF",
        whiteSpace: "nowrap" as const,
        overflow: "hidden" as const,
        textOverflow: "ellipsis" as const,
        marginBottom: "4px",
    },
    memoItemDate: {
        fontSize: "11px",
        color: "#777777",
    },
    deleteButton: {
        background: "none",
        border: "none",
        color: "#FF5252",
        cursor: "pointer",
        fontSize: "11px",
        padding: "2px 0",
        marginTop: "4px",
        display: "block",
    },
    mainContent: {
        display: "flex",
        flex: 1,
        overflow: "hidden",
    },
    editorContainer: {
        flex: 1,
        display: "flex",
        flexDirection: "column" as const,
        borderRight: "1px solid #333333",
    },
    previewContainer: {
        flex: 1,
        display: "flex",
        flexDirection: "column" as const,
        backgroundColor: "#161616",
    },
    paneHeader: {
        padding: "8px 16px",
        backgroundColor: "#1A1A1A",
        fontSize: "12px",
        color: "#AAAAAA",
        textTransform: "uppercase" as const,
        letterSpacing: "1px",
        borderBottom: "1px solid #2A2A2A",
    },
    textarea: {
        flex: 1,
        padding: "20px",
        backgroundColor: "#121212",
        color: "#FFFFFF",
        border: "none",
        resize: "none" as const,
        fontSize: "16px",
        lineHeight: "1.6",
        fontFamily: "monospace",
        outline: "none",
    },
    preview: {
        flex: 1,
        padding: "20px",
        overflowY: "auto" as const,
        fontSize: "16px",
        lineHeight: "1.6",
    },
    noMemoMessage: {
        flex: 1,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        color: "#666666",
        fontSize: "16px",
    },
};

const markdownCustomCss = `
  .md-preview h1 { color: #00E676; border-bottom: 2px solid #333; padding-bottom: 8px; margin-top: 0; }
  .md-preview h2 { color: #4DFF91; border-bottom: 1px solid #333; padding-bottom: 6px; }
  .md-preview h3 { color: #A3FFC2; }
  .md-preview code { backgroundColor: #2D2D2D; padding: 2px 6px; borderRadius: 4px; fontFamily: monospace; color: #FF79C6; }
  .md-preview pre { backgroundColor: #1E1E1E; padding: 15px; borderRadius: 6px; overflow-x: auto; border: 1px solid #333; }
  .md-preview pre code { backgroundColor: transparent; padding: 0; color: #F8F8F2; }
  .md-preview ul, .md-preview ol { padding-left: 20px; }
  .md-preview li { margin-bottom: 4px; }
  .md-preview blockquote { border-left: 4px solid #00E676; margin: 0; padding-left: 16px; color: #AAAAAA; font-style: italic; }
  .md-preview a { color: #00E676; text-decoration: none; }
  .md-preview a:hover { text-decoration: underline; }
`;

const DEFAULT_MEMO: MemoItem = {
    id: "default-1",
    title: "📝 最初のメモ",
    content:
        "# 📝 高機能メモ帳へようこそ\n\n左側の「新規メモ追加」ボタンから、新しい覚え書きをどんどん増やせます。\n\n配列データとしてすべてブラウザの `localStorage` に保存される仕組みです。",
    updatedAt: new Date().toLocaleString(),
};

export default function MarkdownEditor() {
    const [memos, setMemos] = useState<MemoItem[]>(() => {
        const saved = localStorage.getItem("sophisticated_memos_list");
        if (saved) {
            try {
                return JSON.parse(saved);
            } catch (e) {
                console.error("Failed to parse memos", e);
            }
        }
        return [DEFAULT_MEMO];
    });

    const [activeId, setActiveId] = useState<string>(() => {
        const saved = localStorage.getItem("sophisticated_memos_list");
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (parsed.length > 0) return parsed[0].id;
            } catch (e) {}
        }
        return "default-1";
    });

    const [isSaved, setIsSaved] = useState<boolean>(true);

    const activeMemo = memos.find((memo) => memo.id === activeId);

    useEffect(() => {
        localStorage.setItem("sophisticated_memos_list", JSON.stringify(memos));
    }, [memos]);

    const handleCreateMemo = () => {
        const newMemo: MemoItem = {
            id: Date.now().toString(),
            title: "無題のメモ",
            content: "# 新しいメモ\n\nここに内容を入力してください。",
            updatedAt: new Date().toLocaleString(),
        };
        setMemos([newMemo, ...memos]);
        setActiveId(newMemo.id);
        setIsSaved(true);
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (!activeId) return;
        setIsSaved(false);

        const newContent = e.target.value;
        const firstLine = newContent.trim().split("\n")[0] || "";
        const cleanTitle =
            firstLine.replace(/^#+\s+|^-\s+|^\*\s+/, "").substring(0, 20) ||
            "無題のメモ";

        setMemos(
            memos.map((memo) =>
                memo.id === activeId
                    ? {
                          ...memo,
                          content: newContent,
                          title: cleanTitle,
                          updatedAt: new Date().toLocaleString(),
                      }
                    : memo,
            ),
        );
    };

    useEffect(() => {
        if (isSaved) return;
        const delayDebounceFn = setTimeout(() => {
            setIsSaved(true);
        }, 300);
        return () => clearTimeout(delayDebounceFn);
    }, [memos, isSaved]);

    const handleDeleteMemo = (idToDelete: string, e: React.MouseEvent) => {
        e.stopPropagation();
        const filteredMemos = memos.filter((memo) => memo.id !== idToDelete);
        setMemos(filteredMemos);

        if (activeId === idToDelete && filteredMemos.length > 0) {
            filteredMemos[0]
                ? setActiveId(filteredMemos[0].id)
                : setActiveId("");
        } else if (filteredMemos.length === 0) {
            setActiveId("");
        }
    };

    // Markdownファイルとしてダウンロード
    const handleDownloadMemo = () => {
        if (!activeMemo) return;

        // 1. テキストデータからBlob（ファイルの素）を生成
        const blob = new Blob([activeMemo.content], {
            type: "text/markdown;charset=utf-8;",
        });

        // 2. 仮想のダウンロードURLを発行
        const url = URL.createObjectURL(blob);

        // 3. HTMLの <a> タグをメモリ内で一時的に作り、強制的にクリックさせる
        const link = document.createElement("a");
        link.href = url;

        // ファイル名（使えない文字を含んでいたら安全な名前に調整）
        const safeFileName = activeMemo.title.replace(/[/\\?%*:|"<>]/g, "-");
        link.setAttribute("download", `${safeFileName}.md`);

        document.body.appendChild(link);
        link.click();

        // 4. クリーンアップ
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const getHtmlPreview = () => {
        if (!activeMemo) return { __html: "" };
        try {
            return { __html: marked.parse(activeMemo.content) as string };
        } catch (e) {
            return {
                __html: '<p style="color: red;">パースエラーが発生しました</p>',
            };
        }
    };

    return (
        <div style={styles.container}>
            <style>{markdownCustomCss}</style>

            {/* ヘッダー */}
            <header style={styles.header}>
                <div style={styles.title}>Markdown Lab / Multi-Memo</div>
                <div style={styles.headerActions}>
                    {activeMemo && (
                        <button
                            style={styles.downloadButton}
                            onClick={handleDownloadMemo}
                        >
                            📥 .mdファイルを出力
                        </button>
                    )}
                    <div style={styles.status}>
                        {isSaved ? "● 保存済み" : "✍ 保存中..."}
                    </div>
                </div>
            </header>

            <div style={styles.workspace}>
                <aside style={styles.sidebar}>
                    <button style={styles.newButton} onClick={handleCreateMemo}>
                        ＋ 新規メモ追加
                    </button>
                    <div style={styles.memoList}>
                        {memos.map((memo) => (
                            <div
                                key={memo.id}
                                style={styles.memoItem(memo.id === activeId)}
                                onClick={() => {
                                    setActiveId(memo.id);
                                    setIsSaved(true);
                                }}
                            >
                                <div style={styles.memoItemTitle}>
                                    {memo.title}
                                </div>
                                <div style={styles.memoItemDate}>
                                    {memo.updatedAt}
                                </div>
                                <button
                                    style={styles.deleteButton}
                                    onClick={(e) =>
                                        handleDeleteMemo(memo.id, e)
                                    }
                                >
                                    削除する
                                </button>
                            </div>
                        ))}
                    </div>
                </aside>

                {activeMemo ? (
                    <main style={styles.mainContent}>
                        <div style={styles.editorContainer}>
                            <div style={styles.paneHeader}>Editor</div>
                            <textarea
                                style={styles.textarea}
                                value={activeMemo.content}
                                onChange={handleContentChange}
                                placeholder="ここにMarkdownを入力..."
                            />
                        </div>

                        <div style={styles.previewContainer}>
                            <div style={styles.paneHeader}>Preview</div>
                            <div
                                className="md-preview"
                                style={styles.preview}
                                dangerouslySetInnerHTML={getHtmlPreview()}
                            />
                        </div>
                    </main>
                ) : (
                    <div style={styles.noMemoMessage}>
                        メモがありません。左上のボタンから新しいメモを作成してください。
                    </div>
                )}
            </div>
        </div>
    );
}
