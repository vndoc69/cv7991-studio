import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Download, FileText, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { auditResult } from "./lib/result";
import type { GenerateResponse, GenerationMode, GenerationResult, MatrixCellKey } from "./types";

const tabs: Array<{ mode: GenerationMode; title: string; description: string }> = [
  { mode: "exam-to-matrix", title: "Đề → Ma trận", description: "Tạo ma trận và bảng đặc tả từ đề thi Word/PDF." },
  { mode: "matrix-to-exam", title: "Ma trận → Đề", description: "Soạn đề, đáp án từ ma trận hoặc bảng đặc tả." },
];

const levelLabels: Array<[MatrixCellKey, string]> = [
  ["mc_b", "MC-B"], ["mc_h", "MC-H"], ["mc_vd", "MC-VD"],
  ["tf_b", "Đ/S-B"], ["tf_h", "Đ/S-H"], ["tf_vd", "Đ/S-VD"],
  ["sa_b", "TLN-B"], ["sa_h", "TLN-H"], ["sa_vd", "TLN-VD"],
  ["er_b", "TL-B"], ["er_h", "TL-H"], ["er_vd", "TL-VD"],
];

function App() {
  const [mode, setMode] = useState<GenerationMode>("exam-to-matrix");
  const [files, setFiles] = useState<File[]>([]);
  const [sourceText, setSourceText] = useState("");
  const [subject, setSubject] = useState("Toán");
  const [grade, setGrade] = useState("Lớp 9");
  const [duration, setDuration] = useState(90);
  const [instructions, setInstructions] = useState("");
  const [status, setStatus] = useState<"idle" | "extracting" | "generating">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [preview, setPreview] = useState<"matrix" | "spec" | "exam">("matrix");
  const inputRef = useRef<HTMLInputElement>(null);

  const activeTab = useMemo(() => tabs.find((tab) => tab.mode === mode)!, [mode]);

  async function selectFiles(selected: File[]) {
    setError("");
    setResult(null);
    setFiles(selected);
    if (!selected.length) return;
    setStatus("extracting");
    try {
      const { extractFiles } = await import("./lib/extract");
      const text = await extractFiles(selected);
      setSourceText(text.slice(0, 45_000));
      if (text.length > 45_000) setError("Văn bản đã được cắt còn 45.000 ký tự để phù hợp giới hạn xử lý.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Không đọc được tệp.");
    } finally {
      setStatus("idle");
    }
  }

  async function generate() {
    setError("");
    setResult(null);
    if (sourceText.trim().length < 100) {
      setError("Hãy tải tệp hoặc dán tối thiểu 100 ký tự tài liệu nguồn.");
      return;
    }
    setStatus("generating");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, sourceText, subject, grade, duration, additionalInstructions: instructions }),
      });
      const payload = await response.json() as GenerateResponse & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Không tạo được tài liệu.");
      payload.result.warnings = auditResult(payload.result);
      setResult(payload.result);
      setPreview(mode === "matrix-to-exam" ? "exam" : "matrix");
      window.setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Có lỗi khi gọi dịch vụ AI.");
    } finally {
      setStatus("idle");
    }
  }

  async function exportWord() {
    if (!result) return;
    const { downloadWord } = await import("./lib/export-docx");
    await downloadWord(result);
  }

  function exportJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cv7991-ket-qua.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="CV7991 Studio">
          <span className="brand-mark">79</span>
          <span>CV7991 <b>Studio</b></span>
        </a>
        <span className="privacy"><ShieldCheck size={16} /> Không lưu tệp tải lên</span>
      </header>

      <section className="hero" id="top">
        <div className="eyebrow"><Sparkles size={16} /> Trợ lý khảo thí dành cho giáo viên</div>
        <h1>Từ đề thi đến ma trận<br /><span>đúng chuẩn, trong vài phút.</span></h1>
        <p>Đọc Word/PDF, đối chiếu nội dung gốc và tạo tài liệu có thể chỉnh sửa theo cấu trúc Công văn 7991.</p>
        <div className="hero-points">
          <span><CheckCircle2 /> Bốn dạng thức câu hỏi</span>
          <span><CheckCircle2 /> Biết – Hiểu – Vận dụng</span>
          <span><CheckCircle2 /> Xuất Word trực tiếp</span>
        </div>
      </section>

      <section className="workspace">
        <div className="mode-tabs">
          {tabs.map((tab) => (
            <button key={tab.mode} className={mode === tab.mode ? "active" : ""} onClick={() => { setMode(tab.mode); setResult(null); }}>
              <b>{tab.title}</b><span>{tab.description}</span>
            </button>
          ))}
        </div>

        <div className="panel-grid">
          <section className="card input-card">
            <div className="card-heading"><span className="step">1</span><div><h2>Tải tài liệu nguồn</h2><p>{activeTab.description}</p></div></div>
            <input ref={inputRef} type="file" accept=".docx,.pdf,.txt,.md" multiple hidden onChange={(event) => void selectFiles(Array.from(event.target.files ?? []))} />
            <button className="dropzone" onClick={() => inputRef.current?.click()}>
              {status === "extracting" ? <LoaderCircle className="spin" /> : <UploadCloud />}
              <b>{status === "extracting" ? "Đang đọc tài liệu…" : "Chọn Word hoặc PDF"}</b>
              <span>Tối đa 15 MB mỗi tệp; có thể chọn nhiều tệp tham chiếu.</span>
            </button>
            {files.length > 0 && <div className="file-list">{files.map((file) => <span key={`${file.name}-${file.size}`}><FileText size={15} />{file.name}</span>)}</div>}
            <label className="field-label" htmlFor="source">Văn bản đã trích xuất <small>có thể rà soát/chỉnh sửa</small></label>
            <textarea id="source" value={sourceText} onChange={(event) => setSourceText(event.target.value)} placeholder="Hoặc dán nội dung đề thi, ma trận, bảng đặc tả tại đây…" />
            <div className="counter">{sourceText.length.toLocaleString("vi-VN")} / 45.000 ký tự</div>
          </section>

          <section className="card settings-card">
            <div className="card-heading"><span className="step">2</span><div><h2>Thiết lập đầu ra</h2><p>Thông tin được dùng để kiểm tra tính phù hợp.</p></div></div>
            <div className="field-row">
              <label>Môn học<input value={subject} onChange={(event) => setSubject(event.target.value)} /></label>
              <label>Khối lớp<input value={grade} onChange={(event) => setGrade(event.target.value)} /></label>
            </div>
            <label>Thời gian làm bài (phút)<input type="number" min={15} max={240} value={duration} onChange={(event) => setDuration(Number(event.target.value))} /></label>
            <label>Yêu cầu bổ sung<textarea className="small" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Ví dụ: học kì I, ưu tiên câu hỏi thực tiễn, bám SGK Kết nối tri thức…" /></label>
            <div className="process-note"><ShieldCheck /><div><b>Xử lý có kiểm soát</b><span>Tệp được trích xuất trên trình duyệt. Máy chủ chỉ nhận văn bản cần phân tích và không lưu vào cơ sở dữ liệu.</span></div></div>
            {error && <div className="error"><AlertTriangle />{error}</div>}
            <button className="primary" onClick={() => void generate()} disabled={status !== "idle"}>
              {status === "generating" ? <><LoaderCircle className="spin" />Đang tạo và đối soát…</> : <><Sparkles />{mode === "exam-to-matrix" ? "Tạo ma trận & đặc tả" : "Tạo đề thi & đáp án"}<ArrowRight /></>}
            </button>
            <p className="quota-note">Workers AI có hạn mức miễn phí hằng ngày. Khi hết hạn mức, hãy thử lại sau khi hạn mức được làm mới.</p>
          </section>
        </div>
      </section>

      {result && (
        <section className="result-section" id="result">
          <div className="result-header"><div><span className="success"><CheckCircle2 /> Đã tạo xong</span><h2>{result.title}</h2><p>{result.sourceSummary}</p></div><div className="actions"><button onClick={() => void exportWord()}><Download />Tải Word</button><button onClick={exportJson}><Download />JSON</button><button onClick={() => setResult(null)}><RefreshCw />Làm lại</button></div></div>
          {result.warnings.length > 0 && <div className="warnings"><b><AlertTriangle /> Cần giáo viên rà soát</b>{result.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div>}
          <div className="preview-tabs">
            {result.exam && <button className={preview === "exam" ? "active" : ""} onClick={() => setPreview("exam")}>Đề thi</button>}
            <button className={preview === "matrix" ? "active" : ""} onClick={() => setPreview("matrix")}>Ma trận</button>
            <button className={preview === "spec" ? "active" : ""} onClick={() => setPreview("spec")}>Bảng đặc tả</button>
          </div>
          <div className="table-wrap">
            {preview === "matrix" && <table><thead><tr><th>TT</th><th>Chủ đề</th><th>Nội dung</th>{levelLabels.map(([, label]) => <th key={label}>{label}</th>)}<th>Điểm</th><th>Tỉ lệ</th></tr></thead><tbody>{result.matrix.map((row) => <tr key={`${row.no}-${row.unit}`}><td>{row.no}</td><td>{row.topic}</td><td>{row.unit}</td>{levelLabels.map(([key]) => <td key={key}>{row.cells?.[key] || "–"}</td>)}<td>{row.points}</td><td>{row.percentage}%</td></tr>)}</tbody></table>}
            {preview === "spec" && <table className="spec-table"><thead><tr><th>TT</th><th>Chủ đề</th><th>Nội dung</th><th>Yêu cầu cần đạt</th><th>Năng lực</th><th>Dạng</th><th>Mức</th><th>Câu/Bài</th><th>Điểm</th></tr></thead><tbody>{result.specification.map((row) => <tr key={`${row.no}-${row.questionIds}`}><td>{row.no}</td><td>{row.topic}</td><td>{row.unit}</td><td>{row.requirement}</td><td>{row.competency}</td><td>{row.format}</td><td>{row.level}</td><td>{row.questionIds}</td><td>{row.points}</td></tr>)}</tbody></table>}
            {preview === "exam" && result.exam && <article className="exam-preview"><h3>{result.exam.heading}</h3>{result.exam.generalInstructions.map((text) => <p key={text}><i>{text}</i></p>)}{result.exam.sections.map((section) => <section key={section.title}><h4>{section.title} ({section.points} điểm)</h4><p><i>{section.instructions}</i></p>{section.questions.map((question) => <div className="question" key={question.id}><b>{question.id}.</b> {question.prompt}{question.options?.map((option, index) => <span key={option}>{String.fromCharCode(65 + index)}. {option}</span>)}</div>)}</section>)}</article>}
          </div>
          <p className="review-disclaimer">AI hỗ trợ soạn thảo, không thay thế phê duyệt chuyên môn. Hãy kiểm tra kiến thức, công thức, đáp án và thang điểm trước khi sử dụng.</p>
        </section>
      )}

      <footer><b>CV7991 Studio</b><span>Công cụ nguồn mở hỗ trợ giáo viên Việt Nam.</span></footer>
    </main>
  );
}

export default App;

