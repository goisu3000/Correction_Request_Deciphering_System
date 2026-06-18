import React, { useState, useEffect } from "react";
import {
  Film,
  Sliders,
  Key,
  Brain,
  Trash2,
  Plus,
  Send,
  AlertTriangle,
  Copy,
  Check,
  Mail,
  Layers,
  Activity,
  Sparkles,
  RefreshCw,
  Clock,
  ExternalLink,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Flame,
  Dices,
  BookOpen,
  X,
  FileText,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Unlock
} from "lucide-react";

// Types
interface DecodeResult {
  summary: string;
  riskScore?: number;
  riskLabel?: string;
  riskAnalysis?: string;
  todoList: Array<{
    task: string;
    duration: string;
    difficulty: string;
    process: string;
  }>;
  alerts: Array<{
    issue: string;
    impact: string;
    solution: string;
  }>;
  emailDraft: {
    subject: string;
    greeting: string;
    body: string;
  };
  technicalAdvice?: string;
}

interface ProjectHistory {
  id: string;
  title: string;
  createdAt: string;
  rawRequest: string;
  extraContext: string;
  result?: DecodeResult | null;
  isLocked?: boolean;
}

// Preset notorious request templates
const PRESETS = [
  {
    title: "テロップ2倍に＋尺変えずに",
    rawRequest: "「尺はそのままで、テロップがごちゃごちゃしてて目立たないから全部2倍の大きさにして。あ、あと全体のキーカラーは変えずに、でももっとフワフワした感じでリッチに目立たせて！」",
    extraContext: "15秒の地上波Web併用スポットCM。すでにMA（音入れ）と全アニメーションキーフレームのフィックスが完了した、納品前日の夕方18時の指示。テキストは複数箇所でプリコンポーズ化されている。"
  },
  {
    title: "全体的にいい感じ＆ワクワク",
    rawRequest: "「全体的になんか暗いんで、もっとこう…フワッと明るくて、ワクワクする感じにしてください！音楽にビシッと合ってるかっこいい動きでお願いします。素材の調整とかはお任せします！」",
    extraContext: "企業のYouTube用オープニング動画（5秒）。実写背景素材。BGMはクライアントが後で別候補に変更する可能性を匂わせている。"
  },
  {
    title: "他人が作った謎プロジェクト",
    rawRequest: "「前任者が作ったAEのプロジェクトファイルがあるので、一部の文字フォントと色だけ全部変えたいです。なんかレイヤーがいっぱいあって開くと激重なんですが、本日中にお安くサクッとやっといてください」",
    extraContext: "引き継ぎ資料なし。AEPファイルを開くと、ネストされた無数のプリコンポーズと、サードパーティ製プラグイン（一部未所持）エラーが発生する状態。"
  }
];

// Offline fallback datasets for prompt capsule gacha
const OFFLINE_TITLES = [
  "無限グラデの罠",
  "SF演出の無茶窓",
  "新ロゴ即日全替",
  "魔法の音同期要望",
  "前任者失踪ファイル",
  "素材不在の神託",
  "尺そのまま盛って",
  "AI風の爆光演出",
  "納品直前の差し替え"
];

const OFFLINE_REQUESTS = [
  "「なんかこう…フワッと明るくて、SFっぽいリッチな火花エフェクトをサクッと全体的に漂わせてください！あ、今日の定時（あと30分）までにお願いしますね！」",
  "「キーカラーは赤なんですが、同時にワクワクするような近未来の青い宇宙らしさもたっぷり出してください！あと文字が目立たないので2倍の大きさにして、でも動画全体のレイアウトのバランスは一切崩さないで！」",
  "「上層部から急な要望が入って、ロゴマークのデザインが変わりました。すでに書き出しとMA音入れが終わっていますが、動画内の全35ヶ所にあるロゴを全部1時間で差し替えて再送してください！」",
  "「音楽のリズムと映像のキレがビシッと合ってなくてなんか地味。BGM素材を後から別の曲に変えるかもしれないので、どの曲を流しても自動的に動画のキーフレームやエフェクトが音高と音量に連動して同期するかっこいいエクスプレッションを全レイヤーに組んどいて！」",
  "「前任者の映像編集チームが作ったAEP（After Effects）プロジェクトがあるので、中のテキストの誤字を2箇所サクッと直して5分でmp4で納品してください。なお、開くと『サードパーティ製プラグインがありません』やフォント破損エラーが大量発生して真っ赤っかになりますがサクッとよろしく！」"
];

const OFFLINE_CONTEXTS = [
  "すでに全体尺とBGM（MA）がフィックスしてしまっている、納品日の夕方18時の大御所プロデューサーからの指示。全レイヤーはプリコンポーズ済みのネスト3重状態。",
  "企業向けのWEB用PR動画。仕様書・引き継ぎドキュメントは一切なし。クライアントの担当者はノンクリエイターで専門用語は完全に無効化されている過酷な環境。",
  "SNS向けの短尺縦画面広告。全体尺は15秒。予算に余裕がなくリテイクの制限回数も見積もり時に未設定のまま本制作に突入した案件。",
  "展示会用のループメインビジュアル動画。4Kサイズ書き出し。使用アセットは低解像度のラフ透かしが入ったカンプ画像のみで、本番用高解像度データは未支給の状態。"
];

export default function App() {
  // States
  const [apiKey, setApiKey] = useState<string>("");
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showPresets, setShowPresets] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<string>("gemini-3.5-flash");
  const [history, setHistory] = useState<ProjectHistory[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [rawRequest, setRawRequest] = useState<string>("");
  const [extraContext, setExtraContext] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingPreset, setIsGeneratingPreset] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [copiedText, setCopiedText] = useState<string>("");
  const [apiNotification, setApiNotification] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"decode" | "settings">("decode");

  // Drag-and-drop hierarchy state for history sorting
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);

  // Accordion Toggle State
  const [openSections, setOpenSections] = useState({
    summary: true,
    risk: true,
    todo: true,
    alerts: true,
    email: true
  });

  // Load from local storage
  useEffect(() => {
    // API Key
    const savedKey = localStorage.getItem("gemini_api_key_custom");
    if (savedKey) {
      setApiKey(savedKey);
    } else {
      // Prompt settings if empty or tell them how to configure
      setShowSettings(true);
    }

    // Gemini Model Choice
    const savedModel = localStorage.getItem("gemini_model_custom");
    if (savedModel) {
      setSelectedModel(savedModel);
    }

    // Projects History
    const savedHistory = localStorage.getItem("revision_decode_history");
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setHistory(parsed);
          setSelectedId(parsed[0].id);
          setRawRequest(parsed[0].rawRequest);
          setExtraContext(parsed[0].extraContext);
        } else {
          loadDefaultProject();
        }
      } catch (e) {
        loadDefaultProject();
      }
    } else {
      loadDefaultProject();
    }
  }, []);

  // Set default initial item if history empty
  const loadDefaultProject = () => {
    const defaultProj: ProjectHistory = {
      id: "demo-1",
      title: "初回のデモ案件",
      createdAt: new Date().toLocaleString("ja-JP"),
      rawRequest: "「全体的にもっと洗練されたプレミアムな感じにして！あとキーカラーが沈んでる気がするので、秒数変えずにインパクト出そう。明日までに修正全部よろしく！」",
      extraContext: "尺：30秒動画PR。動画内に3Dタイトルロゴと各種トランジションが多数。納品日は明日正午。"
    };
    setHistory([defaultProj]);
    setSelectedId("demo-1");
    setRawRequest(defaultProj.rawRequest);
    setExtraContext(defaultProj.extraContext);
  };

  // Sync current form fields back to selected history item when changed
  useEffect(() => {
    if (!selectedId) return;
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id === selectedId) {
          let title = item.title;
          
          // Old request cleaned for comparison to detect if title was dynamically auto-generated
          const oldClean = (item.rawRequest || "").replace(/[「」『』"']/g, "").trim().replace(/\s+/g, " ");
          const oldAutoTitle = oldClean ? oldClean.substring(0, 14) + (oldClean.length > 14 ? "..." : "") : "";
          
          const isTempTitle = title.startsWith("新規案件") || title === "初回のデモ案件";
          const isPastAutoTitle = title === oldAutoTitle;
          const isRequestCleared = !rawRequest.trim();

          if (isRequestCleared) {
            title = "新規案件 (未入力)";
          } else if (isTempTitle || isPastAutoTitle || !title) {
            const cleanText = rawRequest.replace(/[「」『』"']/g, "").trim().replace(/\s+/g, " ");
            title = cleanText.substring(0, 14) + (cleanText.length > 14 ? "..." : "");
          }

          return {
            ...item,
            rawRequest,
            extraContext,
            title
          };
        }
        return item;
      })
    );
  }, [rawRequest, extraContext]);

  // Persist history to localStorage
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem("revision_decode_history", JSON.stringify(history));
    }
  }, [history]);

  // Handle Save API Key
  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem("gemini_api_key_custom", apiKey.trim());
    setApiNotification("APIキーがブラウザのlocalStorageに安全に保存されました！");
    setTimeout(() => setApiNotification(""), 4000);
  };

  // Add new blank project
  const handleCreateNewProject = () => {
    const newId = `project-${Date.now()}`;
    const newProject: ProjectHistory = {
      id: newId,
      title: `新規案件 (未入力)`,
      createdAt: new Date().toLocaleString("ja-JP"),
      rawRequest: "",
      extraContext: ""
    };
    const updatedHistory = [newProject, ...history];
    setHistory(updatedHistory);
    setSelectedId(newId);
    setRawRequest("");
    setExtraContext("");
    setErrorMsg("");
  };

  const setAllSections = (isOpen: boolean) => {
    setOpenSections({
      summary: isOpen,
      risk: isOpen,
      todo: isOpen,
      alerts: isOpen,
      email: isOpen
    });
  };

  // Toggle project lock state
  const handleToggleLockProject = (idToToggle: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id === idToToggle) {
          const newLocked = !item.isLocked;
          setApiNotification(newLocked ? `🔒 「${item.title || "カルテ"}」を保護しました（誤削除ロック）` : `🔓 「${item.title || "カルテ"}」の保護を解除しました`);
          setTimeout(() => setApiNotification(""), 3500);
          return {
            ...item,
            isLocked: newLocked
          };
        }
        return item;
      })
    );
  };

  // Delete project
  const handleDeleteProject = (idToDelete: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = history.filter((item) => item.id !== idToDelete);
    setHistory(updated);
    if (updated.length > 0) {
      if (selectedId === idToDelete) {
        const nextId = updated[0].id;
        setSelectedId(nextId);
        setRawRequest(updated[0].rawRequest || "");
        setExtraContext(updated[0].extraContext || "");
      }
    } else {
      // reset to blank
      const fallbackId = `project-${Date.now()}`;
      const fallback: ProjectHistory = {
        id: fallbackId,
        title: "新規案件",
        createdAt: new Date().toLocaleString("ja-JP"),
        rawRequest: "",
        extraContext: ""
      };
      setHistory([fallback]);
      setSelectedId(fallbackId);
      setRawRequest("");
      setExtraContext("");
    }
  };

  // Generate random notorious client "魔の修正" request (Prompt Gacha)
  const handleGeneratePromptGacha = async () => {
    setIsGeneratingPreset(true);
    setApiNotification("ガチャを回しています...");
    
    const currentKey = apiKey.trim() || localStorage.getItem("gemini_api_key_custom") || "";
    
    // Check if we can use the online AI API, otherwise fallback to offline shuffle
    if (currentKey && currentKey !== "MY_GEMINI_API_KEY") {
      try {
        const response = await fetch("/api/generate-preset", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            apiKey: currentKey,
            model: selectedModel
          })
        });

        if (!response.ok) {
          throw new Error("Online API generation failed. Falling back to offline shuffle...");
        }

        const data = await response.json();
        if (data.result && data.result.title && data.result.rawRequest) {
          applyGeneratedPrompt(
            `🎰AIガチャ: ${data.result.title}`,
            data.result.rawRequest,
            data.result.extraContext || ""
          );
          setApiNotification("🎰 AIが全く新しい『魔の修正お題』を出力しました！");
          setIsGeneratingPreset(false);
          setTimeout(() => setApiNotification(""), 4000);
          return;
        }
      } catch (err) {
        console.warn("API Gacha error, falling back to local simulation:", err);
      }
    }

    // Offline Local Shuffle Fallback Strategy
    // Simulate real slot action delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const randomTitle = OFFLINE_TITLES[Math.floor(Math.random() * OFFLINE_TITLES.length)];
    const randomReq = OFFLINE_REQUESTS[Math.floor(Math.random() * OFFLINE_REQUESTS.length)];
    const randomCtx = OFFLINE_CONTEXTS[Math.floor(Math.random() * OFFLINE_CONTEXTS.length)];

    applyGeneratedPrompt(
      `🎰ローカルガチャ: ${randomTitle}`,
      randomReq,
      randomCtx
    );
    setApiNotification("🎰 地獄の掛け合わせガチャでお題をスピード生成しました！");
    setIsGeneratingPreset(false);
    setTimeout(() => setApiNotification(""), 4000);
  };

  const applyGeneratedPrompt = (title: string, req: string, ctx: string) => {
    const newId = `project-${Date.now()}`;
    const newProject: ProjectHistory = {
      id: newId,
      title: title,
      createdAt: new Date().toLocaleString("ja-JP"),
      rawRequest: req,
      extraContext: ctx,
      result: null
    };

    setHistory((prev) => [newProject, ...prev]);
    setSelectedId(newId);
    setRawRequest(req);
    setExtraContext(ctx);
    setErrorMsg("");
  };

  // Swapping in preset template
  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setRawRequest(preset.rawRequest);
    setExtraContext(preset.extraContext);
    setHistory((prev) =>
      prev.map((item) => {
        if (item.id === selectedId) {
          return {
            ...item,
            title: preset.title,
            rawRequest: preset.rawRequest,
            extraContext: preset.extraContext,
            result: null
          };
        }
        return item;
      })
    );
  };

  // Copy to Clipboard custom helper
  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(""), 2500);
  };

  // Switch Active Project History item
  const handleSelectProject = (proj: ProjectHistory) => {
    setSelectedId(proj.id);
    setRawRequest(proj.rawRequest || "");
    setExtraContext(proj.extraContext || "");
    setErrorMsg("");
  };

  // Call the server API proxy
  const handleDecodeRequest = async () => {
    const trimmedReq = rawRequest.trim();
    if (!trimmedReq) {
      setErrorMsg("解読する『魔の修正依頼』テキストを入力してください。");
      return;
    }

    const currentKey = apiKey.trim() || localStorage.getItem("gemini_api_key_custom") || "";
    if (!currentKey) {
      setErrorMsg("Gemini APIキーが設定されていません。「APIキー設定」の項目にてご登録ください。");
      setShowSettings(true);
      return;
    }

    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/decode", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          apiKey: currentKey,
          rawRequest: trimmedReq,
          extraContext: extraContext.trim(),
          model: selectedModel
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "解読処理に失敗しました。");
      }

      if (data.result) {
        // Save result in state
        setHistory((prev) =>
          prev.map((item) => {
            if (item.id === selectedId) {
              return {
                ...item,
                result: data.result
              };
            }
            return item;
          })
        );
      } else {
        throw new Error("AIから有効なレスポンスデータを取得できませんでした。");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "通信エラーが発生しました。インターネット接続、またはAPIキーの有効性を確認してください。");
    } finally {
      setIsLoading(false);
    }
  };

  const selectedProject = history.find((p) => p.id === selectedId) || history[0];
  const activeResult = selectedProject?.result;

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a] text-slate-100 selection:bg-emerald-500 selection:text-[#0f172a] antialiased">
      
      {/* Visual Header */}
      <header className="border-b border-slate-800 bg-[#0b0f19] px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 shadow-lg shadow-emerald-500/5">
            <Film className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold tracking-widest text-emerald-400 uppercase px-1.5 py-0.5 bg-emerald-950 border border-emerald-800 rounded">
                TECHNICAL DIRECTOR EDITION
              </span>
            </div>
            <h1 className="text-xl font-bold font-sans tracking-tight text-white mt-0.5">
              修正依頼解読システム <span className="text-slate-400 font-normal">| Decoder & Safeguard</span>
            </h1>
          </div>
        </div>

        {/* API Key Status and Tabs switcher */}
        <div className="flex items-center gap-3">
          {/* Collapsible Presets Trigger Button (to the left of Gemini Key Status) */}
          <button
            onClick={() => {
              setShowPresets(!showPresets);
              setShowSettings(false);
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all border outline-none active:scale-95 cursor-pointer ${
              showPresets
                ? "bg-emerald-950/80 text-emerald-450 border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.15)]"
                : "bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>あるあるテンプレート</span>
          </button>

          {/* Swappable API Key Indicator badge */}
          <div 
            onClick={() => {
              setActiveTab("settings");
              setShowSettings(true);
              setShowPresets(false);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-mono border cursor-pointer transition-all duration-200 ${
              apiKey ? "bg-emerald-950/40 text-emerald-450 border-emerald-500/30 hover:bg-emerald-950/60" : "bg-amber-950/50 text-amber-400 border-amber-500/40 animate-pulse hover:bg-amber-950/70"
            }`}
          >
            <Key className="w-3.5 h-3.5" />
            <span>
              {apiKey ? `Gemini Key: Active (***${apiKey.substring(Math.max(0, apiKey.length - 4))})` : "API Key Required"}
            </span>
          </div>

          <button
            onClick={() => {
              setActiveTab(activeTab === "decode" ? "settings" : "decode");
              setShowSettings(!showSettings);
              setShowPresets(false);
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 active:scale-95"
          >
            <Sliders className="w-4 h-4" />
            <span>{showSettings ? "解読ワークスペースに戻る" : "APIキー設定"}</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Area (Split Pane Layout) */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        
        {/* Left Side Pane: History lists of clients request runs */}
        <aside className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0b0f19] flex flex-col shrink-0">
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/40">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              解読カルテ履歴 ({history.length})
            </span>
            <button
              onClick={handleCreateNewProject}
              className="p-1 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 shadow-sm shadow-emerald-700/20"
              title="新規案件カルテを作成"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>作成</span>
            </button>
          </div>

          {/* History List items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80 max-h-[220px] lg:max-h-none">
            {history.map((item) => {
              const isSelected = item.id === selectedId;
              const hasResult = !!item.result;
              const isDragging = item.id === draggedId;
              const isDragOver = item.id === dragOverId;
              
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectProject(item)}
                  draggable={true}
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", item.id);
                    setDraggedId(item.id);
                  }}
                  onDragEnd={() => {
                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (draggedId && draggedId !== item.id) {
                      setDragOverId(item.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverId === item.id) {
                      setDragOverId(null);
                    }
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const sourceId = e.dataTransfer.getData("text/plain") || draggedId;
                    if (!sourceId || sourceId === item.id) {
                      setDraggedId(null);
                      setDragOverId(null);
                      return;
                    }

                    setHistory((prev) => {
                      const sourceIndex = prev.findIndex((p) => p.id === sourceId);
                      const targetIndex = prev.findIndex((p) => p.id === item.id);
                      if (sourceIndex === -1 || targetIndex === -1) return prev;

                      const updated = [...prev];
                      const [removed] = updated.splice(sourceIndex, 1);
                      updated.splice(targetIndex, 0, removed);
                      return updated;
                    });

                    setApiNotification("📝 カルテ履歴の並び順を入れ替えました");
                    setTimeout(() => setApiNotification(""), 2000);

                    setDraggedId(null);
                    setDragOverId(null);
                  }}
                  className={`p-3.5 cursor-grab active:cursor-grabbing transition-all relative group select-none ${
                    isSelected
                      ? "bg-slate-800/80 border-l-4 border-emerald-500"
                      : "hover:bg-slate-900/60 border-l-4 border-transparent"
                  } ${isDragging ? "opacity-35 scale-[0.98] border-dashed border-emerald-500/30" : ""} ${
                    isDragOver ? "border-t-2 border-t-emerald-500/80 bg-emerald-500/5" : ""
                  }`}
                  title="ドラッグ＆ドロップで並び替え可能"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {hasResult ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" title="解読済み" />
                        ) : (
                          <span className="w-2 h-2 rounded-full bg-slate-600 shrink-0" title="未解読" />
                        )}
                        <h4 className={`text-sm font-medium tracking-tight truncate ${isSelected ? "text-white" : "text-slate-300"}`}>
                          {item.title || "（空白の修正依頼）"}
                        </h4>
                      </div>
                      
                      <p className="text-xs text-slate-400 truncate mt-1">
                        {item.rawRequest ? item.rawRequest : "案件のテキストを右に入力してください。"}
                      </p>

                      <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-500 font-mono">
                        <Clock className="w-3 h-3 text-slate-600" />
                        <span>{item.createdAt}</span>
                        {item.isLocked && (
                          <span className="flex items-center gap-0.5 text-amber-500 font-bold bg-amber-500/10 px-1 py-0.2 rounded text-[9px] border border-amber-500/10">
                            <Lock className="w-2.5 h-2.5" />
                            <span>保護中</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {/* Lock/Unlock Switch Button - visible if locked or on card hover */}
                      <button
                        onClick={(e) => handleToggleLockProject(item.id, e)}
                        className={`p-1.5 rounded transition active:scale-90 ${
                          item.isLocked
                            ? "text-amber-400 hover:text-amber-300 bg-amber-500/15 border border-amber-500/25 opacity-100"
                            : "text-slate-500 hover:text-amber-400 hover:bg-slate-800 opacity-0 group-hover:opacity-100"
                        }`}
                        title={item.isLocked ? "保護を解除" : "カルテ履歴を保護（うっかり削除を防止）"}
                      >
                        {item.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>

                      {/* Absolute safety: Hide trash button altogether when locked */}
                      {!item.isLocked ? (
                        <button
                          onClick={(e) => handleDeleteProject(item.id, e)}
                          className="p-1.5 text-slate-500 hover:text-rose-450 hover:bg-rose-950/30 rounded opacity-0 group-hover:opacity-100 transition-opacity active:scale-95"
                          title="この履歴を削除"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <div className="w-6.5" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Creative Pro Tip Card at sidebar bottom */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/40 hidden lg:block">
            <div className="p-3.5 bg-slate-900/60 border border-slate-800 rounded-lg">
              <div className="flex items-center justify-between text-emerald-400 mb-1.5">
                <div className="flex items-center gap-2">
                  <Brain className="w-4 h-4" />
                  <span className="text-xs font-bold font-mono">TECHNICAL ADVICE</span>
                </div>
                {activeResult?.technicalAdvice && (
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-300 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold tracking-tight uppercase">
                    AI連動
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-350 leading-relaxed font-sans transition-all duration-300">
                {activeResult?.technicalAdvice || "クライアントの「フワッと明るく」はエフェクトの『グロー』適用やトーンカーブハイライト調整だけでなく、音に合わせたスケール伸縮アニメーションを求めているケースが多いです。"}
              </p>
            </div>
          </div>
        </aside>

        {/* Right Side Pane: Working inputs and Detailed results */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto flex flex-col gap-6">          {/* Settings Section (Drawered / Toggled UI) */}
          {showSettings && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl relative animate-fade-in text-sm space-y-4">
              {/* Header with Title and Close Button */}
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-amber-500/10 text-amber-400 rounded-lg">
                    <Key className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm md:text-base leading-tight">Gemini APIキー設定（ローカル保存）</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      機密キーはブラウザのlocalStorageに保存され、外部に不正送信されません。
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-850 rounded-lg transition shrink-0"
                  title="閉じる"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Actions and Inputs */}
              <form onSubmit={handleSaveApiKey} className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <div className="relative flex-1 min-w-[260px]">
                  <input
                    type={showApiKey ? "text" : "password"}
                    placeholder="AI Studio / Google Cloud で発行した 'AIzaSy...' から始まるキーを入力"
                    value={apiKey}
                    onChange={(e) => {
                      // Remove any trailing/leading whitespaces on key changes
                      setApiKey(e.target.value);
                    }}
                    className="w-full bg-slate-950 border border-slate-700 focus:border-emerald-500 rounded-lg px-3.5 py-2.5 pr-12 text-sm outline-none font-mono text-white transition placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 rounded transition"
                    title={showApiKey ? "キーを非表示" : "キーを表示"}
                  >
                    {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                
                <div className="flex items-center justify-end gap-2 shrink-0">
                  <button
                    type="submit"
                    className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg text-sm transition active:scale-95 cursor-pointer"
                  >
                    キーを保存
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setApiKey("");
                      localStorage.removeItem("gemini_api_key_custom");
                      setApiNotification("キーをクリアしました");
                      setTimeout(() => setApiNotification(""), 3000);
                    }}
                    className="px-3 py-2.5 text-sm text-slate-400 hover:text-rose-450 transition"
                  >
                    クリア
                  </button>
                </div>

                {apiNotification && (
                  <span className="text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-2.5 py-1 rounded-lg shrink-0">
                    ✔ {apiNotification}
                  </span>
                )}
              </form>

              {/* Model Choice Section */}
              <div className="border-t border-slate-800/80 pt-4 mt-2">
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Brain className="w-4 h-4 text-emerald-450" />
                    <span className="font-bold text-xs uppercase tracking-wider font-mono">2. 使用するGemini AIモデル（切替可能）</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    現在アクセスしている時間帯の混雑状況や、エラー（503/429等）の発生頻度に応じて、処理モデルを切り替えることができます。
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mt-1.5">
                    {/* Model Option 1 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModel("gemini-3.5-flash");
                        localStorage.setItem("gemini_model_custom", "gemini-3.5-flash");
                        setApiNotification("モデル：3.5 Flash に設定しました");
                        setTimeout(() => setApiNotification(""), 3000);
                      }}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selectedModel === "gemini-3.5-flash"
                          ? "bg-slate-950/80 border-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,0.15)] text-white"
                          : "bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 justify-between w-full">
                        <span className="font-bold text-sm tracking-wide">Gemini 3.5 Flash</span>
                        {selectedModel === "gemini-3.5-flash" && <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded-md font-bold uppercase font-mono">ACTIVE</span>}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        【標準・最高精度】表現力やAE解説は最優秀ですが、新しいため高負荷エラー（503の一時的混雑）や制限にかかりやすい面もあります。
                      </span>
                    </button>

                    {/* Model Option 2 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModel("gemini-flash-latest");
                        localStorage.setItem("gemini_model_custom", "gemini-flash-latest");
                        setApiNotification("モデル：Flash-Latest に設定しました");
                        setTimeout(() => setApiNotification(""), 3000);
                      }}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selectedModel === "gemini-flash-latest"
                          ? "bg-slate-950/80 border-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,0.15)] text-white"
                          : "bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 justify-between w-full">
                        <span className="font-bold text-sm tracking-wide">Gemini Flash (安定版)</span>
                        {selectedModel === "gemini-flash-latest" && <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded-md font-bold uppercase font-mono">ACTIVE</span>}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        【おすすめ・安定】極めて稼働実績が長く安定したサーバー。混雑時でも503エラーや時間枠エラーが非常に起きにくい仕様です。
                      </span>
                    </button>

                    {/* Model Option 3 */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModel("gemini-3.1-flash-lite");
                        localStorage.setItem("gemini_model_custom", "gemini-3.1-flash-lite");
                        setApiNotification("モデル：3.1 Flash Lite に設定しました");
                        setTimeout(() => setApiNotification(""), 3000);
                      }}
                      className={`flex flex-col text-left p-4 rounded-xl border transition-all duration-200 cursor-pointer ${
                        selectedModel === "gemini-3.1-flash-lite"
                          ? "bg-slate-950/80 border-emerald-500/80 shadow-[0_0_12px_rgba(16,185,129,0.15)] text-white"
                          : "bg-slate-950/40 border-slate-800 hover:border-slate-700 text-slate-300"
                      }`}
                    >
                      <div className="flex items-center gap-1.5 justify-between w-full">
                        <span className="font-bold text-sm tracking-wide">Gemini 3.1 Flash Lite</span>
                        {selectedModel === "gemini-3.1-flash-lite" && <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-1.5 py-0.5 rounded-md font-bold uppercase font-mono">ACTIVE</span>}
                      </div>
                      <span className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                        【爆速・超軽量】応答スピードが最速の軽量モデル。出力量が多くても制限に掛かりにくく、非常ににスムーズに動作します。
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Guide link */}
              <div className="text-xs text-slate-400 flex items-center gap-1.5 bg-slate-950/50 p-3 rounded-lg">
                <span>💡 キーをお持ちでない場合は、</span>
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline inline-flex items-center gap-0.5 font-medium"
                >
                  Google AI Studio で無料発行できます <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          )}

          {/* Collapsible Preset Buttons Card */}
          {showPresets && (
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-2xl relative animate-fade-in text-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3 gap-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
                    <Sparkles className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-sm md:text-base leading-tight">クライアントの「魔の修正依頼」あるあるテンプレート</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      クリックするだけで、修正内容や前提状況が即時反映されます。AIの解読力をテストするのにお役立てください。
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowPresets(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-850 rounded-lg transition shrink-0 cursor-pointer"
                  title="閉じる"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {PRESETS.map((preset, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      handleLoadPreset(preset);
                      setApiNotification(`テンプレート: 「${preset.title}」を読み込みました`);
                      setTimeout(() => setApiNotification(""), 3000);
                    }}
                    className="p-3.5 text-left bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/50 rounded-lg text-xs transition duration-200 group relative flex flex-col justify-between cursor-pointer"
                  >
                    <div>
                      <span className="font-bold text-white block truncate mb-1 group-hover:text-emerald-400">
                        Preset {index + 1}: {preset.title}
                      </span>
                      <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed">
                        {preset.rawRequest}
                      </p>
                    </div>
                    <div className="mt-2.5 pt-1.5 border-t border-slate-900/60 flex items-center justify-between text-[10px] text-slate-500 font-sans w-full">
                      <span>AE実務向けデモ</span>
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform text-emerald-400" />
                    </div>
                  </button>
                ))}
              </div>

              {/* 🎰 Gacha Running Visual Banner */}
              {isGeneratingPreset && (
                <div className="bg-[#0b1321] border border-emerald-500/40 rounded-xl p-6 text-center shadow-lg relative overflow-hidden animate-pulse flex flex-col items-center justify-center gap-2">
                  <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 pointer-events-none" />
                  <div className="relative flex justify-center items-center gap-2 text-emerald-400 mb-1">
                    <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
                    <span className="font-bold text-sm tracking-widest font-mono uppercase">🎰 お題AIガチャ抽選中 🎰</span>
                  </div>
                  <p className="text-xs text-slate-300 max-w-lg leading-relaxed font-sans">
                    映像制作の地獄を再現中... AIがクリエイターの吐血・悶絶を誘うような全く新しい『理不尽お題（魔の修正＆修羅場背景）』を真剣に企画・考案しています。少々お待ちください！
                  </p>
                  <div className="w-48 bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-850 mt-1.5">
                    <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 animate-pulse" style={{ width: "100%" }}></div>
                  </div>
                </div>
              )}

              {/* 🎯 Quick Question Gacha Booster Part */}
              <div className="border-t border-slate-800/80 pt-4 mt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  <span className="font-bold text-emerald-400 block mb-0.5">🎰 もっと別パターンの理不尽に挑みたいですか？</span>
                  <span>AIによるお題無限自動生成（キー未登録時は、ローカルの地獄掛け合わせコンパイラ）を回します。</span>
                </div>
                <button
                  type="button"
                  onClick={handleGeneratePromptGacha}
                  disabled={isGeneratingPreset}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-lg text-sm transition-all duration-200 active:scale-95 shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isGeneratingPreset ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                      <span>ガチャドラム回転中...</span>
                    </>
                  ) : (
                    <>
                      <Dices className="w-4 h-4 text-slate-950" />
                      <span>理不尽「質問ガチャ」を回す 🎰</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Form inputs for Revision parsing */}
          <div className="bg-[#121c30] border border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 text-emerald-400 mb-3">
              <Brain className="w-5 h-5" />
              <h2 className="text-base font-bold tracking-tight uppercase font-mono">
                修正依頼カルテの執筆と補正
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">
                  1. 届いたそのままの修正依頼文面 <span className="text-rose-400 font-normal">（必須。コピー＆ペースト推奨）</span>
                </label>
                <div className="relative group/textarea">
                  <textarea
                    className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-lg px-4 py-3.5 pr-8 text-base md:text-lg outline-none font-sans text-white transition placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500 min-h-[250px] leading-relaxed resize-y"
                    placeholder="例：『もっといい感じに、フワッとオシャレに盛り上げてください！明日までに動画全体のテイストを調整した新規バージョンを送って』"
                    value={rawRequest}
                    onChange={(e) => setRawRequest(e.target.value)}
                  />
                  {/* Elegant larger emerald-green diagonal grip indicator */}
                  <div className="absolute bottom-1 right-1 pointer-events-none text-emerald-600/70 group-hover/textarea:text-emerald-400 group-focus-within/textarea:text-emerald-300 transition-all duration-200 p-1">
                    <svg className="w-5 h-5 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <line x1="22" y1="16" x2="16" y2="22" />
                      <line x1="22" y1="10" x2="10" y2="22" />
                      <line x1="22" y1="4" x2="4" y2="22" strokeWidth="1.5" className="opacity-40" />
                    </svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2 flex items-center justify-between">
                  <span>2. 追加の制作コンテキスト（任意・自由記述）</span>
                  <span className="text-xs text-slate-500 font-mono">仕様、納期、使用ツール（AE等）の情報があると解読がシャープになります</span>
                </label>
                <div className="relative group/textarea">
                  <textarea
                    className="w-full bg-slate-950 border border-slate-800 focus:border-slate-700 rounded-lg px-4 py-3 pr-8 text-sm md:text-base outline-none font-sans text-white transition placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500 min-h-[145px] resize-y"
                    placeholder="例：『PremiereとAfter Effectsを使用。明日15時必着の納品で、すでに全体尺とMAがフィックス。実写＋2Dシェイプ多用』"
                    value={extraContext}
                    onChange={(e) => setExtraContext(e.target.value)}
                  />
                  <div className="absolute bottom-1 right-1 pointer-events-none text-emerald-600/70 group-hover/textarea:text-emerald-400 group-focus-within/textarea:text-emerald-300 transition-all duration-200 p-1">
                    <svg className="w-4 h-4 drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                      <line x1="22" y1="16" x2="16" y2="22" />
                      <line x1="22" y1="10" x2="10" y2="22" />
                      <line x1="22" y1="4" x2="4" y2="22" strokeWidth="1.5" className="opacity-40" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Submit panel */}
              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-800/80">
                <div className="text-sm text-slate-400 font-sans font-medium">
                  {!apiKey && (
                    <span className="text-amber-400 flex items-center gap-1.5 animate-pulse">
                      <AlertCircle className="w-4 h-4" />
                      APIキーをまず登録してください
                    </span>
                  )}
                  {apiKey && (
                    <span className="text-slate-400">
                      モデル: <strong className="text-emerald-400 font-mono">gemini-3.5-flash</strong>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {errorMsg && (
                    <div className="max-w-md text-xs text-rose-400 font-medium bg-rose-950/30 border border-rose-900/50 px-3.5 py-2 rounded-lg">
                      {errorMsg}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleDecodeRequest}
                    disabled={isLoading}
                    className={`px-6 py-3 rounded-lg text-sm md:text-base font-bold flex items-center gap-2 transition duration-200 active:scale-95 shadow-lg ${
                      isLoading
                        ? "bg-slate-700 text-slate-400 cursor-not-allowed"
                        : "bg-emerald-500 hover:bg-emerald-400 text-[#0f172a] shadow-emerald-500/10 cursor-pointer"
                    }`}
                  >
                    {isLoading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin text-slate-400" />
                        <span>AI解読分析中...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-5 h-5" />
                        <span>「魔の修正」を科学的に解読する</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Loader status animation block */}
          {isLoading && (
            <div className="bg-slate-900 border border-emerald-500/20 rounded-xl p-8 text-center flex flex-col items-center justify-center gap-4 py-12 animate-pulse mt-4 font-sans">
              <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-400 border border-emerald-500/20 animate-bounce">
                <Brain className="w-8 h-8 mx-auto" />
              </div>
              <div>
                <p className="font-bold text-white text-lg">クライアント心理のバックトラッキング中...</p>
                <div className="flex items-center justify-center gap-2 text-xs md:text-sm text-slate-400 mt-2 font-mono">
                  <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800">1. 本心の抽出</span>
                  <span>&rarr;</span>
                  <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800">2. AE手順コンパイル</span>
                  <span>&rarr;</span>
                  <span className="px-2 py-0.5 bg-slate-950 rounded border border-slate-800 capitalize">3. 防衛アラート算出</span>
                </div>
              </div>
              <div className="text-xs md:text-sm text-slate-500 font-sans italic max-w-xl mx-auto">
                「『いい感じにして』という言葉の奥には、前回のトーンギャップ不足に対する漠然とした不安が隠れている確率が68%あります。」
              </div>
            </div>
          )}

          {/* Decoded results container start */}
          {!isLoading && activeResult ? (
            <div className="space-y-6 animate-fade-in text-slate-200 mt-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-800 pb-3 gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 inline-block animate-pulse" />
                  <h2 className="text-xl font-bold text-white tracking-tight">AI解読＆防衛レポート出力結果</h2>
                </div>
                
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 font-sans">
                    <button
                      type="button"
                      onClick={() => setAllSections(true)}
                      className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded transition hover:bg-slate-900 cursor-pointer font-medium"
                    >
                      すべて展開
                    </button>
                    <span className="text-slate-800 text-xs">|</span>
                    <button
                      type="button"
                      onClick={() => setAllSections(false)}
                      className="px-2.5 py-1 text-xs text-slate-400 hover:text-white rounded transition hover:bg-slate-900 cursor-pointer font-medium"
                    >
                      すべて折りたたむ
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyText(JSON.stringify(activeResult, null, 2), "全データ")}
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 border border-slate-800 rounded hover:bg-slate-850 transition cursor-pointer shrink-0"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedText === "全データ" ? "コピー済" : "JSON生データをコピー"}</span>
                  </button>
                </div>
              </div>

              {/* SECTION: 🎯修正サマリー ＆ 炎上度判定メーター */}
              <div id="section-summary" className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                {/* Accordion Trigger Header */}
                <button
                  type="button"
                  onClick={() => setOpenSections(prev => ({ ...prev, summary: !prev.summary }))}
                  className="w-full flex items-center justify-between p-5 text-left border-b border-slate-800/60 bg-slate-900 hover:bg-slate-850/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-blue-400">
                    <Brain className="w-6 h-6 shrink-0" />
                    <h3 className="font-bold text-base tracking-widest font-mono uppercase">🎯 修正サマリー ＆ 炎上度判定メーター</h3>
                  </div>
                  {openSections.summary ? <ChevronUp className="w-5 h-5 text-slate-400 animate-fade-in" /> : <ChevronDown className="w-5 h-5 text-slate-400 animate-fade-in" />}
                </button>

                {openSections.summary && (
                  <div className="p-6 space-y-6 relative overflow-hidden animate-fade-in">
                    <div className="absolute -top-32 -left-32 w-64 h-64 bg-blue-500/10 blur-3xl rounded-full pointer-events-none select-none" />
                    <div className="absolute top-0 left-0 h-full w-[4px] bg-gradient-to-b from-blue-500 via-indigo-600/40 to-transparent" />
                    
                    {/* RISK WATER LEVEL METER CHART (炎上度チェックメーター) */}
                    {activeResult.riskScore !== undefined ? (
                      <div className="bg-slate-950/50 border border-slate-800/80 rounded-xl p-5 relative z-10 transition-all">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                          {/* Circle-like representation with flex gauge */}
                          <div className="flex items-center gap-4 shrink-0Box font-sans">
                            <div className="relative w-16 h-16 rounded-full flex items-center justify-center border-4 border-slate-900 bg-slate-950 shadow-inner shrink-0">
                              <Flame className={`w-8 h-8 ${
                                activeResult.riskScore >= 76 ? "text-rose-500 animate-pulse" :
                                activeResult.riskScore >= 51 ? "text-orange-500" :
                                activeResult.riskScore >= 26 ? "text-amber-500" : "text-emerald-400"
                              }`} />
                            </div>
                            
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="text-slate-400 text-xs font-bold font-mono uppercase tracking-wider">炎上危険等級</span>
                                <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold border ${
                                  activeResult.riskScore >= 91 ? "bg-purple-950/80 text-purple-400 border-purple-800" :
                                  activeResult.riskScore >= 76 ? "bg-rose-950/80 text-rose-400 border-rose-900/60" :
                                  activeResult.riskScore >= 51 ? "bg-orange-950/80 text-orange-400 border-orange-900/60" :
                                  activeResult.riskScore >= 26 ? "bg-amber-950/80 text-amber-400 border-amber-900/60" :
                                  "bg-emerald-950/80 text-emerald-400 border-emerald-900/65"
                                }`}>
                                  {activeResult.riskLabel || "平穏無事"}
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1 mt-1">
                                <span className="text-3xl font-extrabold font-mono text-white leading-none">{activeResult.riskScore}</span>
                                <span className="text-slate-500 text-xs font-mono">/ 100 pt</span>
                              </div>
                            </div>
                          </div>

                          {/* Gauge and Analysis */}
                          <div className="flex-1 space-y-2 w-full">
                            {/* Bar gauge */}
                            <div className="relative w-full h-3.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800/80">
                              <div 
                                className={`h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r ${
                                  activeResult.riskScore >= 91 ? "from-red-600 to-purple-600 animate-pulse" :
                                  activeResult.riskScore >= 76 ? "from-orange-500 to-red-500" :
                                  activeResult.riskScore >= 51 ? "from-yellow-400 to-orange-500" :
                                  activeResult.riskScore >= 26 ? "from-emerald-500 to-yellow-400" :
                                  "from-cyan-550 to-emerald-500"
                                }`}
                                style={{ width: `${activeResult.riskScore}%` }}
                              />
                            </div>
                            
                            {/* Risk description text */}
                            <p className="text-xs text-slate-300 font-sans leading-relaxed">
                              <span className="font-bold text-indigo-400 font-mono text-xs uppercase block mb-0.5">[判定レポート裏付け]</span>
                              {activeResult.riskAnalysis}
                            </p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-slate-950/50 border border-slate-850 p-4 rounded-xl text-xs text-slate-400 relative z-10">
                        💡 この案件は以前に保存されたため、炎上度判定メーターがありません。「魔の解読を実行」ボタンを再度押すと、更新された炎上度数値や科学判定がこのメーターに表示されます。
                      </div>
                    )}

                    {/* Summary textual part */}
                    <div className="space-y-2 relative z-10">
                      <span className="text-xs font-bold text-slate-500 font-mono uppercase tracking-wider block">クライアントの本音翻訳</span>
                      <div className="bg-slate-950/60 p-5 rounded-lg border border-slate-800/80 leading-relaxed font-sans text-slate-200 text-base md:text-lg whitespace-pre-wrap shadow-inner">
                        {activeResult.summary}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION: ✅AE実務ToDoリスト */}
              <div id="section-todo" className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                {/* Accordion Trigger Header */}
                <button
                  type="button"
                  onClick={() => setOpenSections(prev => ({ ...prev, todo: !prev.todo }))}
                  className="w-full flex items-center justify-between p-5 text-left border-b border-slate-800/60 bg-slate-900 hover:bg-slate-850/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-emerald-400">
                    <Layers className="w-6 h-6 shrink-0" />
                    <h3 className="font-bold text-base tracking-widest font-mono uppercase">✅ After Effects 実務 ToDo リスト</h3>
                  </div>
                  {openSections.todo ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>

                {openSections.todo && (
                  <div className="p-6 space-y-4 animate-fade-in">
                    <p className="text-slate-400 text-xs md:text-sm -mt-2">※ 技術的整合性の高いAE推奨実装アプローチ</p>
                    <div className="grid grid-cols-1 gap-4">
                      {activeResult.todoList && activeResult.todoList.map((todo, idx) => (
                        <div key={idx} className="bg-slate-950 border border-slate-800/65 hover:border-slate-700/50 rounded-lg p-5 transition duration-150 shadow-sm">
                          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-900 pb-3 mb-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-400 text-xs md:text-sm font-bold font-mono flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <h4 className="text-base md:text-lg font-bold text-white tracking-tight truncate">
                                {todo.task}
                              </h4>
                            </div>
                            
                            <div className="flex items-center gap-2 text-xs md:text-sm shrink-0 font-mono">
                              <span className="px-2.5 py-1 rounded bg-slate-900 text-slate-300 border border-slate-800 flex items-center gap-1.5 font-bold">
                                <Clock className="w-3.5 h-3.5 text-slate-500" />
                                {todo.duration}
                              </span>
                              <span className={`px-2.5 py-1 rounded font-bold ${
                                todo.difficulty === "上級" ? "bg-rose-950 text-rose-400 border border-rose-900/60" :
                                todo.difficulty === "中級" ? "bg-amber-950 text-amber-400 border border-amber-900/60" :
                                "bg-slate-900 text-emerald-400 border border-emerald-950"
                              }`}>
                                難易度: {todo.difficulty}
                              </span>
                            </div>
                          </div>

                          <div className="text-sm md:text-base text-slate-300 leading-relaxed font-sans space-y-2">
                            <div className="flex items-start gap-2">
                              <span className="text-emerald-400 font-mono font-bold shrink-0">AE施工手順:</span>
                              <span className="text-slate-200">{todo.process}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {(!activeResult.todoList || activeResult.todoList.length === 0) && (
                        <div className="text-base text-slate-500 text-center py-4">
                          生成された実務ToDoはありません。
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION: ⚠️防衛アラート */}
              <div id="section-alerts" className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                {/* Accordion Trigger Header */}
                <button
                  type="button"
                  onClick={() => setOpenSections(prev => ({ ...prev, alerts: !prev.alerts }))}
                  className="w-full flex items-center justify-between p-5 text-left border-b border-slate-800/60 bg-slate-900 hover:bg-slate-850/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-amber-400">
                    <AlertTriangle className="w-6 h-6 shrink-0" />
                    <h3 className="font-bold text-base tracking-widest font-mono uppercase">⚠️ フリーランス防衛アラート</h3>
                  </div>
                  {openSections.alerts ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>

                {openSections.alerts && (
                  <div className="p-6 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {activeResult.alerts && activeResult.alerts.map((alert, idx) => (
                        <div key={idx} className="bg-amber-950/15 border border-amber-900/40 rounded-lg p-5 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start gap-1.5 text-amber-300 font-bold text-sm md:text-base font-mono uppercase tracking-wider mb-2.5">
                              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                              <span>リスク {idx + 1}: {alert.issue}</span>
                            </div>
                            <div className="space-y-2 text-sm md:text-base font-sans">
                              <p className="text-slate-300 leading-relaxed">
                                <strong className="text-rose-400 font-medium block">クリエイターへの負の影響:</strong> {alert.impact}
                              </p>
                            </div>
                          </div>
                          <div className="mt-5 pt-3 border-t border-amber-900/30 text-sm md:text-base bg-slate-950/40 p-3 rounded">
                            <strong className="text-emerald-400 block mb-1">プロとしての自衛手段（代替案）:</strong>
                            <p className="text-slate-200 leading-relaxed font-medium">{alert.solution}</p>
                          </div>
                        </div>
                      ))}
                      {(!activeResult.alerts || activeResult.alerts.length === 0) && (
                        <div className="text-base text-slate-500 text-center py-4 col-span-2">
                          検知された防衛アラートはありません。平和な案件です。
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION: 📧逆質問メール案 */}
              <div id="section-email" className="bg-slate-900/90 border border-slate-800 rounded-xl overflow-hidden shadow-xl">
                {/* Accordion Trigger Header */}
                <button
                  type="button"
                  onClick={() => setOpenSections(prev => ({ ...prev, email: !prev.email }))}
                  className="w-full flex items-center justify-between p-5 text-left border-b border-slate-800/60 bg-slate-900 hover:bg-slate-850/50 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 text-indigo-400">
                    <Mail className="w-6 h-6 shrink-0" />
                    <h3 className="font-bold text-base tracking-widest font-mono uppercase">📧 角を立てないプロフェッショナルな返信メール案</h3>
                  </div>
                  {openSections.email ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </button>

                {openSections.email && (
                  <div className="p-6 space-y-4 animate-fade-in">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          const fullEmail = `件名: ${activeResult.emailDraft.subject}\n\n${activeResult.emailDraft.greeting}\n\n${activeResult.emailDraft.body}`;
                          handleCopyText(fullEmail, "メール案");
                        }}
                        className="text-xs md:text-sm bg-[#1a1f33] hover:bg-[#252c4a] text-indigo-300 hover:text-white px-3.5 py-2 border border-indigo-900/60 rounded flex items-center gap-2 transition active:scale-95 cursor-pointer"
                      >
                        {copiedText === "メール案" ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span>コピー完了！</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>メール全文をコピー</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="bg-slate-950 rounded-lg border border-slate-850 p-5 text-sm font-mono space-y-4 shadow-inner">
                      <div>
                        <span className="text-slate-500 select-none block mb-1 font-sans">【件名】</span>
                        <div className="text-white bg-slate-900/80 px-3 py-2 rounded text-base font-bold">{activeResult.emailDraft.subject}</div>
                      </div>
                      
                      <div>
                        <span className="text-slate-500 select-none block mb-1 font-sans">【宛名/挨拶】</span>
                        <div className="text-slate-200 bg-slate-900/80 px-3 py-2 rounded text-sm md:text-base">{activeResult.emailDraft.greeting}</div>
                      </div>

                      <div>
                        <span className="text-slate-500 select-none block mb-1 font-sans">【本文】</span>
                        <div className="text-slate-200 bg-slate-900/80 px-3.5 py-4 rounded text-sm md:text-base leading-relaxed whitespace-pre-wrap font-sans">
                          {activeResult.emailDraft.body}
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-lg mt-3 text-xs md:text-sm text-slate-400 leading-relaxed font-sans flex items-start gap-2.5">
                      <span className="text-emerald-400 font-bold shrink-0">💡 運用のヒント:</span>
                      <span>
                        メール本文内に記載されている「お見積もり額」や「スケジュール」などのプレースホルダー部分は、ご自身の制作体制や交渉可能な条件に合わせて修正してから送信してください。
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            !isLoading && (
              <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-xl p-12 text-center text-slate-400 flex flex-col items-center justify-center gap-3">
                <div className="p-3 bg-slate-900 text-slate-600 rounded-full">
                  <Film className="w-10 h-10" />
                </div>
                <div>
                  <h4 className="text-white text-base font-medium">解読結果がここに表示されます</h4>
                  <p className="text-xs md:text-sm text-slate-500 mt-1 max-w-md mx-auto">
                    左側の履歴から案件を選択するか、新規案件を作成して、クライアントの修正指示文本体をコピペして「解読する」ボタンを押してください。
                  </p>
                </div>
                {!apiKey && (
                  <button
                    onClick={() => {
                      setActiveTab("settings");
                      setShowSettings(true);
                    }}
                    className="mt-2 text-xs md:text-sm bg-amber-950/60 hover:bg-amber-950 text-amber-300 border border-amber-900/50 px-4 py-2 rounded-lg transition"
                  >
                    APIキーをまず登録する（無料）
                  </button>
                )}
              </div>
            )
          )}
        </main>
      </div>

      {/* Footer copyright info */}
      <footer className="border-t border-slate-900 bg-[#070b12] text-slate-500 px-6 py-4 text-xs font-mono flex flex-wrap justify-between items-center gap-2">
        <span>© 2026 修正依頼解読システム v1.1.0</span>
        <div className="flex gap-4">
          <span className="text-[10px] text-slate-600">Secure Client-Side LocalStorage Persistence Enabled</span>
          <span className="text-emerald-500/70">Powered by Gemini 3.5 & Custom API Proxy</span>
        </div>
      </footer>
    </div>
  );
}
