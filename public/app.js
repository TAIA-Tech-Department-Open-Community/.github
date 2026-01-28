const form = document.getElementById("reportForm");
const output = document.getElementById("reportOutput");
const statusBadge = document.getElementById("status");
const copyBtn = document.getElementById("copyBtn");
const downloadBtn = document.getElementById("downloadBtn");

const setStatus = (text, state) => {
  statusBadge.textContent = text;
  statusBadge.className = `status ${state}`;
};

const getPayload = () => {
  const data = new FormData(form);
  return Object.fromEntries(data.entries());
};

const setLoading = (isLoading) => {
  const submitBtn = form.querySelector("button[type='submit']");
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "生成中..." : "產生報告";
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  setStatus("生成中", "loading");
  setLoading(true);
  output.textContent = "正在生成報告，請稍候...";

  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getPayload()),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || "生成失敗");
    }

    output.textContent = result.report || "未收到內容，請再試一次。";
    setStatus("完成", "success");
  } catch (error) {
    output.textContent = `產生失敗：${error.message}`;
    setStatus("失敗", "error");
  } finally {
    setLoading(false);
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent);
    setStatus("已複製", "success");
  } catch (error) {
    setStatus("複製失敗", "error");
  }
});

downloadBtn.addEventListener("click", () => {
  const content = output.textContent || "";
  const blob = new Blob([content], {
    type: "text/markdown;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "tsmc-investment-report.md";
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
});
