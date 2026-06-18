import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Request parsing middlewares
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ extended: true, limit: "15mb" }));

  // AI decoding endpoint
  app.post("/api/decode", async (req, res) => {
    try {
      // Get key from body, custom header, or process.env (fallback)
      const apiKey = req.body.apiKey || req.headers["x-gemini-key"] as string || process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        return res.status(400).json({
          error: "Gemini APIキーが設定されていません。アプリ右上の「設定」よりAPIキーを登録・保存してください。"
        });
      }

      const { rawRequest, extraContext, model } = req.body;
      const targetModel = model || "gemini-3.5-flash";

      if (!rawRequest || rawRequest.trim() === "") {
        return res.status(400).json({
          error: "解読するテキスト（修正依頼内容）を入力してください。"
        });
      }

      // Initialize the official Google GenAI package
      const ai = new GoogleGenAI({
        apiKey: apiKey.trim(),
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const userPrompt = `
■ クライアントからの曖昧な修正依頼文面：
"${rawRequest}"

■ 追加の制作コンテキスト（仕様、フォーマット、納期など）：
${extraContext || "（特になし。文面から推定してください）"}
`;

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: userPrompt,
        config: {
          systemInstruction: `あなたは映像制作領域において数多の修羅場をくぐり抜けてきた、超一流のテクニカルディレクター兼フルスタックエンジニアです。
After Effects（AE）やPremiere Proをはじめ、動画編集・モーショングラフィックスなどのプロフェッショナル映像ワークフローを熟知しています。

クライアント（特にノンクリエイターや代理店担当者）から届く、「もっと全体的にいい感じにして」「なんかこう、フワッとカッコよく」「秒数変えずにインパクト出そう」「明日までに修正全部よろしく！」といった、
【抽象的】【矛盾している】【過重労働/不条理に近い】【技術的な無理難難題】を含む修正指示（いわゆる『魔の修正依頼』）を受け取った際、
その言葉の「本質的な心理（本当に解決したいこと）」を翻訳し、同時にAfter Effects実務における具体的なToDo、矛盾や納期に潜むフリーランスとしての防衛アラート、そして対話を円滑に進めて角を立てずに要望を明確化・追加見積もりするための逆提案メール案を作成します。

日本語で詳細に出力してください。`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "クライアントの言葉の奥にある『本当の不満』と『真の目的・ゴール』を解剖し、背景心理を含めてプロの視点で簡潔に翻訳したサマリー文。"
              },
              riskScore: {
                type: Type.INTEGER,
                description: "炎上リスク・緊急度。難易度、納期、リターン見込み、無茶振りの不条理度をもとに、1〜100（最大値100は破滅的炎上、進行不能レベル）で数値化したもの。"
              },
              riskLabel: {
                type: Type.STRING,
                description: "炎上レベルのラベル評価名。例：【安全・平穏】、【要警戒・注意】、【危険（炎上間近）】、【崩壊危機（炎上中）】、【レッドカード（即時撤退推奨）】など。"
              },
              riskAnalysis: {
                type: Type.STRING,
                description: "なぜその炎上度スコアなのか、納期・仕様・予算・心身の負荷の観点からプロとして客観的・科学的に裏付けした分析理由（150字程度）。"
              },
              todoList: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    task: { type: Type.STRING, description: "AE等での具体的な作業・施工タスク名" },
                    duration: { type: Type.STRING, description: "必要な想定作業時間（例: '45分', '1.5時間' など）" },
                    difficulty: { type: Type.STRING, description: "難易度（初級 / 中級 / 上級）" },
                    process: { type: Type.STRING, description: "After Effectsでの実務的な解決手順、お勧め仕様エフェクト（例：高速ボックスぼかし、ディスプレイスメントマップなど）、レイヤー構成、または数式・エクスプレッション制御等のプロのアドバイス。" }
                  },
                  required: ["task", "duration", "difficulty", "process"]
                },
                description: "After Effectsの実務ワークフローに直結する、詳細かつ具体的な作業ToDoリスト。"
              },
              alerts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    issue: { type: Type.STRING, description: "依頼文面に潜む不条理・矛盾点・炎上リスク（無茶な納期、リテイク制限枠なし、指示内容の不明確、データ不整合など）" },
                    impact: { type: Type.STRING, description: "この指示をそのまま飲み込んだ場合に生じるリスク（手戻り多発、レンダラー詰まり、追加工数、クオリティ低下など）" },
                    solution: { type: Type.STRING, description: "角を立てずに身を護るプロの自衛手段、代替案、または「ここからは別予算」というライン出しに関するアドバイス。" }
                  },
                  required: ["issue", "impact", "solution"]
                },
                description: "クリエイターの心身と対価を守るための防衛アラート。"
              },
              emailDraft: {
                type: Type.OBJECT,
                properties: {
                  subject: { type: Type.STRING, description: "丁寧でありながら意思がブレないプロフェッショナルな件名" },
                  greeting: { type: Type.STRING, description: "「お世話になっております。」など、案件・相手に合わせた標準の挨拶と宛名" },
                  body: { type: Type.STRING, description: "クライアントを不快にさせず、味方としてアライアンスを組みつつも、曖昧な指示の定義確認や納期・費用交渉をスマートに行うコピペ用のメール本文" }
                },
                required: ["subject", "greeting", "body"]
              },
              technicalAdvice: {
                type: Type.STRING,
                description: "今回の修正要望や制作状況に対して、クリエイターに向けたAfter Effects / Premiere Pro実務における、特定の機能やプラグイン、エクスプレッションの活用など、ピンポイントで役立つ有益なプロの技術的アドバイス。文字数は110〜150文字程度で、具体的・実践的なアドバイスを一言で記述してください。主語は不要で簡潔に。"
              }
            },
            required: ["summary", "riskScore", "riskLabel", "riskAnalysis", "todoList", "alerts", "emailDraft", "technicalAdvice"]
          }
        }
      });

      const responseText = response.text || "{}";
      const parsedData = JSON.parse(responseText.trim());

      return res.json({ result: parsedData });
    } catch (error: any) {
      console.error("Decode Request Error:", error);
      
      const originalMessage = error.message || "";
      let errorMsgToTranslate = originalMessage;

      // Handle raw JSON-like strings embedded in errors (typical in Google GenAI SDK)
      try {
        if (originalMessage.trim().startsWith("{") || originalMessage.includes('{"error"')) {
          const startIdx = originalMessage.indexOf("{");
          const endIdx = originalMessage.lastIndexOf("}") + 1;
          if (startIdx !== -1 && endIdx !== -1) {
            const jsonPart = originalMessage.substring(startIdx, endIdx);
            const parsed = JSON.parse(jsonPart);
            if (parsed.error && parsed.error.message) {
              errorMsgToTranslate = parsed.error.message;
            } else if (parsed.message) {
              errorMsgToTranslate = parsed.message;
            }
          }
        }
      } catch (e) {
        // Fallback to original
      }

      const lower = errorMsgToTranslate.toLowerCase();
      let translated = "解読中に予期せぬエラーが発生しました。しばらく待ってから再度お試しください。";

      if (lower.includes("api_key_invalid") || lower.includes("api key not valid") || lower.includes("invalid api key") || lower.includes("key is invalid")) {
        translated = "設定されたAPIキーが無効、または間違っています。Google AI Studioで作成した正しい「AIzaSy」から始まるキーが入力されているか、余分なスペースなどが含まれていないかご確認ください。";
      } else if (lower.includes("experiencing high demand") || lower.includes("temporary") || lower.includes("unavailable") || lower.includes("503")) {
        translated = "現在、サーバーへのリクエストが集中しているため、Gemini APIが一時的に利用できません（エラーコード: 503 / 高負荷状態）。これは一時的なサーバーの過密状態ですので、数秒〜数十秒ほど時間を空けてから、もう一度「魔の解読を実行」ボタンを押してください。";
      } else if (lower.includes("quota") || lower.includes("resource exhausted") || lower.includes("429") || lower.includes("rate limit") || lower.includes("limit exceeded")) {
        translated = "APIの無料枠またはクォータ利用制限（リクエスト数・トークン上限など）に達しました（エラーコード: 429）。1〜2分ほど時間をおいてから、再度お試しください。";
      } else if (lower.includes("safety") || lower.includes("blocked") || lower.includes("content_filter")) {
        translated = "入力された文面がAIのセーフティフィルター（安全基準）に抵触したためブロックされました。公序良俗に反する単語や不適切な表現を和らげるなど調整して、再度お試しください。";
      } else if (lower.includes("fetch failed") || lower.includes("network") || lower.includes("failed to fetch")) {
        translated = "Google Cloud のAPIサーバーとの通信に接続失敗しました。通信の接続状態をご確認のうえ、再度お試しください。";
      } else if (errorMsgToTranslate) {
        translated = `Google APIエラー: ${errorMsgToTranslate}`;
      }

      return res.status(500).json({ error: translated });
    }
  });

  // Preset Generator Endpoint (Question Gacha)
  app.post("/api/generate-preset", async (req, res) => {
    try {
      const apiKey = req.body.apiKey || req.headers["x-gemini-key"] as string || process.env.GEMINI_API_KEY;

      if (!apiKey || apiKey.trim() === "" || apiKey === "MY_GEMINI_API_KEY") {
        return res.status(400).json({ error: "Gemini APIキーが設定されていません。アプリ右上の「設定」よりAPIキーを登録してください。" });
      }

      const { model } = req.body;
      const targetModel = model || "gemini-3.5-flash";

      const ai = new GoogleGenAI({
        apiKey: apiKey.trim(),
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          }
        }
      });

      const response = await ai.models.generateContent({
        model: targetModel,
        contents: "After Effects や Premiere Pro などの映像編集ワークフローにおいて、フリーランスやクリエイターが思わず吐血・悶絶するような、生々しく、リアリティがあり、少しクスッと笑える理不尽な『魔の修正依頼』と『追加の修羅場コンテキスト』の組み合わせを1つ新規開発してください。日本語で出力してください。",
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "この理不尽なお題に相応しい、10文字以内の極めてキャッチーな短文タイトル（例: 『無限グラデの罠』、など）" },
              rawRequest: { type: Type.STRING, description: "クライアントや広告会社から送られてくる、生々しく理不尽な、または仕様や表現方法が曖昧極まりない修正指示のセリフ（1〜2文）" },
              extraContext: { type: Type.STRING, description: "クリエイターを取り巻く厳しい状況（ツール指定、納期、現時点の状況など。1〜2文）" }
            },
            required: ["title", "rawRequest", "extraContext"]
          }
        }
      });

      const text = response.text || "{}";
      const parsed = JSON.parse(text.trim());
      return res.json({ result: parsed });
    } catch (error: any) {
      console.error("Generate Preset Error:", error);
      return res.status(500).json({ error: error.message || "お題AIガチャの処理中にエラーが発生しました。" });
    }
  });

  // Client static assets & SPA serving (Vite in dev, static build in prod)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server started on host 0.0.0.0 and port ${PORT}`);
  });
}

startServer();
