const path = require("path");
const express = require("express");
const dotenv = require("dotenv");
const { GoogleGenerativeAI } = require("@google/generative-ai");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const buildPrompt = (payload) => {
  const {
    companyName,
    reportTitle,
    investorProfile,
    timeHorizon,
    riskTolerance,
    investmentStyle,
    focusAreas,
    metricsTable,
    extraNotes,
  } = payload;

  return `
你是專業金融分析師，請使用繁體中文輸出一份 Markdown 投資研究報告。
請避免捏造未提供的數據與事件，如有不足請明確寫出假設。

報告主題：${reportTitle}
公司：${companyName}

受眾與投資設定：
- 投資人輪廓：${investorProfile}
- 投資期間：${timeHorizon}
- 風險偏好：${riskTolerance}
- 投資風格：${investmentStyle}
- 關注面向：${focusAreas}

數據（若無可留空）：
${metricsTable || "未提供"}

補充假設或備註：
${extraNotes || "無"}

請至少包含以下章節：
1. 報告摘要（3-5 點）
2. 3Q24 財測與實際值對照與解讀（若有數據表請引用）
3. 營運動能與產業趨勢
4. 財務與估值情境（提供方向性分析，避免給出精確目標價）
5. 風險與敏感度
6. 投資建議（需呼應風險偏好）
7. 免責聲明
`;
};

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/generate", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: "GEMINI_API_KEY is not set. Please configure your .env file.",
    });
  }

  const {
    companyName = "台積電",
    reportTitle = "台積電投資報告",
    investorProfile = "一般投資人",
    timeHorizon = "6-12 個月",
    riskTolerance = "中性",
    investmentStyle = "成長型",
    focusAreas = "先進製程、AI/HPC、資本支出",
    metricsTable = "",
    extraNotes = "",
  } = req.body || {};

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = buildPrompt({
      companyName,
      reportTitle,
      investorProfile,
      timeHorizon,
      riskTolerance,
      investmentStyle,
      focusAreas,
      metricsTable,
      extraNotes,
    });

    const result = await model.generateContent(prompt);
    const report = result.response.text();

    res.json({ report });
  } catch (error) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "Failed to generate report. Please try again later.",
    });
  }
});

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
