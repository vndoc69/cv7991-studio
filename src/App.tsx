import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Download, FileJson, FileText, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, UploadCloud } from "lucide-react";
import { finalizeResult, parseGenerationResult } from "./lib/result";
import { POLICIES, PRIMARY_KEYS, SECONDARY_KEYS } from "./policy";
import { detectPrimaryGrade3Domain, getCurriculumProfile } from "./curriculum";
import type { AssessmentFramework, ExtractionResult, GenerateResponse, GenerationMode, GenerationResult, MatrixCellKey } from "./types";

const tabs: Array<{ mode: GenerationMode; title: string; description: string }> = [
  { mode: "exam-to-matrix", title: "Đề → Ma trận", description: "Lập ma trận và bản đặc tả từ đề Word/PDF." },
  { mode: "matrix-to-exam", title: "Ma trận → Đề", description: "Soạn đề, đáp án từ ma trận/bản đặc tả." },
];
const subjects = ["Toán", "Ngữ văn", "Tiếng Việt", "Tiếng Anh", "Khoa học", "Khoa học tự nhiên", "Vật lí", "Hoá học", "Sinh học", "Lịch sử", "Địa lí", "Lịch sử và Địa lí", "Tin học", "Công nghệ", "Tin học và Công nghệ", "Giáo dục công dân", "Đạo đức", "Khác"];
const secondaryLabels: Array<[MatrixCellKey, string]> = [
  ["mc_b", "MC-B"], ["mc_h", "MC-H"], ["mc_vd", "MC-VD"], ["tf_b", "Đ/S-B"], ["tf_h", "Đ/S-H"], ["tf_vd", "Đ/S-VD"],
  ["sa_b", "TLN-B"], ["sa_h", "TLN-H"], ["sa_vd", "TLN-VD"], ["er_b", "TL-B"], ["er_h", "TL-H"], ["er_vd", "TL-VD"],
];
const primaryLabels: Array<[MatrixCellKey, string]> = [["tn_m1", "TN-M1"], ["tn_m2", "TN-M2"], ["tn_m3", "TN-M3"], ["tl_m1", "TL-M1"], ["tl_m2", "TL-M2"], ["tl_m3", "TL-M3"]];

function clientId(): string {
  const key = "khao-thi-studio-client";
  const existing = localStorage.getItem(key);
  if (existing) return existing;
  const id = crypto.randomUUID(); localStorage.setItem(key, id); return id;
}

function App() {
  const [framework, setFramework] = useState<AssessmentFramework>("secondary-7991");
  const [mode, setMode] = useState<GenerationMode>("exam-to-matrix");
  const [files, setFiles] = useState<File[]>([]);
  const [extraction, setExtraction] = useState<ExtractionResult | null>(null);
  const [sourceText, setSourceText] = useState("");
  const [subject, setSubject] = useState("Toán");
  const [grade, setGrade] = useState("Lớp 9");
  const [duration, setDuration] = useState(90);
  const [assessmentPeriod, setAssessmentPeriod] = useState("Cuối học kì I");
  const [bookSeries, setBookSeries] = useState("");
  const [curriculumReference, setCurriculumReference] = useState("");
  const [instructions, setInstructions] = useState("");
  const [status, setStatus] = useState<"idle" | "extracting" | "generating">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [preview, setPreview] = useState<"matrix" | "spec" | "exam" | "audit">("matrix");
  const [reviewed, setReviewed] = useState([false, false, false, false]);
  const [showEditor, setShowEditor] = useState(false);
  const [jsonDraft, setJsonDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const policy = POLICIES[framework];
  const activeTab = useMemo(() => tabs.find((tab) => tab.mode === mode)!, [mode]);
  const levelLabels = framework === "primary-tt27" ? primaryLabels : secondaryLabels;
  const curriculumProfile = useMemo(() => getCurriculumProfile({ framework, subject, grade }), [framework, subject, grade]);
  const detectedDomain = useMemo(() => detectPrimaryGrade3Domain(sourceText), [sourceText]);
  const canApprove = Boolean(result && result.audit?.status !== "blocked" && reviewed.every(Boolean));

  function changeFramework(next: AssessmentFramework) {
    const nextPolicy = POLICIES[next];
    setFramework(next); setGrade(next === "primary-tt27" ? "Lớp 5" : "Lớp 9"); setDuration(nextPolicy.defaultDuration);
    setResult(null); setReviewed([false, false, false, false]);
  }

  async function selectFiles(selected: File[]) {
    setError(""); setResult(null); setFiles(selected); setExtraction(null);
    if (!selected.length) return;
    setStatus("extracting");
    try {
      const { extractFiles } = await import("./lib/extract");
      const output = await extractFiles(selected);
      let text = output.text;
      const warnings = [...output.warnings];
      const detected = detectPrimaryGrade3Domain(text);
      if (detected) {
        setFramework("primary-tt27"); setGrade("Lớp 3"); setDuration(40);
        if (detected === "technology") { setSubject("Công nghệ"); warnings.push("Đã nhận diện nguồn là Công nghệ lớp 3 và tự chọn đúng hồ sơ TT27/TT32."); }
        else if (detected === "informatics") { setSubject("Tin học"); warnings.push("Đã nhận diện nguồn là Tin học lớp 3 và tự chọn đúng hồ sơ TT27/TT32."); }
        else { setSubject("Tin học và Công nghệ"); warnings.push("Đã nhận diện nguồn gồm cả Tin học và Công nghệ lớp 3; các dòng sẽ được tách rõ theo phần."); }
      }
      if (text.length > 45_000) {
        text = `${text.slice(0, 22_000)}\n\n[... PHẦN GIỮA ĐÃ LƯỢC BỎ DO GIỚI HẠN; CẦN RÀ SOÁT ...]\n\n${text.slice(-22_000)}`;
        warnings.push("Tổng nội dung vượt 45.000 ký tự: hệ thống giữ phần đầu và cuối. Nên chỉ tải tài liệu đúng phạm vi kiểm tra.");
      }
      setExtraction({ ...output, warnings }); setSourceText(text);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Không đọc được tệp."); }
    finally { setStatus("idle"); }
  }

  async function generate() {
    setError(""); setResult(null); setReviewed([false, false, false, false]);
    if (sourceText.trim().length < 100) { setError("Hãy tải tệp hoặc dán tối thiểu 100 ký tự tài liệu nguồn."); return; }
    setStatus("generating");
    try {
      const response = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json", "X-Client-Id": clientId() },
        body: JSON.stringify({ mode, framework, sourceText, subject, grade, duration, assessmentPeriod, bookSeries, curriculumReference, additionalInstructions: instructions }),
      });
      const payload = await response.json() as GenerateResponse & { error?: string };
      if (!response.ok) throw new Error(payload.error || "Không tạo được tài liệu.");
      setResult(payload.result); setJsonDraft(JSON.stringify(payload.result, null, 2));
      setPreview(mode === "matrix-to-exam" ? "exam" : "matrix");
      window.setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Có lỗi khi gọi dịch vụ AI."); }
    finally { setStatus("idle"); }
  }

  async function exportWord(approved: boolean) {
    if (!result) return;
    const { downloadWord } = await import("./lib/export-docx"); await downloadWord(result, approved);
  }
  function exportJson() {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: "application/json" }));
    const link = document.createElement("a"); link.href = url; link.download = "ho-so-khao-thi.json"; link.click(); URL.revokeObjectURL(url);
  }
  function applyJsonEdit() {
    try {
      const updated = finalizeResult(parseGenerationResult(JSON.parse(jsonDraft)));
      setResult(updated); setJsonDraft(JSON.stringify(updated, null, 2)); setReviewed([false, false, false, false]); setError(""); setShowEditor(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : "JSON không hợp lệ."); }
  }

  return <main>
    <header className="topbar"><a className="brand" href="#top"><span className="brand-mark">KT</span><span>Khảo thí <b>Studio</b></span></a><span className="privacy"><ShieldCheck size={16} /> Không lưu tệp · Có kiểm định tự động</span></header>
    <section className="hero" id="top">
      <div className="eyebrow"><Sparkles size={16} /> Trợ lý khảo thí đa cấp học</div>
      <h1>Từ đề thi đến ma trận<br /><span>có căn cứ, có kiểm soát.</span></h1>
      <p>Đọc Word/PDF, tạo và đối soát đề – ma trận – bản đặc tả cho Tiểu học, THCS và THPT theo hồ sơ quy định tương ứng.</p>
      <div className="hero-points"><span><CheckCircle2 /> CV 7991 cho trung học</span><span><CheckCircle2 /> TT 27 + TT 32 hiện hành cho Tiểu học</span><span><CheckCircle2 /> Word A4/A3 có phiếu duyệt</span></div>
    </section>

    <section className="workspace">
      <div className="framework-picker">
        {(Object.values(POLICIES)).map((item) => <button key={item.id} className={framework === item.id ? "active" : ""} onClick={() => changeFramework(item.id)}><b>{item.name}</b><span>{item.scope}</span></button>)}
      </div>
      <div className="policy-banner"><ShieldCheck /><div><b>{policy.name}</b><span>{policy.regulations.join(" · ")}</span></div></div>
      <div className="mode-tabs">{tabs.map((tab) => <button key={tab.mode} className={mode === tab.mode ? "active" : ""} onClick={() => { setMode(tab.mode); setResult(null); }}><b>{tab.title}</b><span>{tab.description}</span></button>)}</div>
      <div className="panel-grid">
        <section className="card input-card">
          <div className="card-heading"><span className="step">1</span><div><h2>Tải tài liệu nguồn</h2><p>{activeTab.description}</p></div></div>
          <input ref={inputRef} type="file" accept=".docx,.pdf,.txt,.md" multiple hidden onChange={(event) => void selectFiles(Array.from(event.target.files ?? []))} />
          <button className="dropzone" onClick={() => inputRef.current?.click()}>{status === "extracting" ? <LoaderCircle className="spin" /> : <UploadCloud />}<b>{status === "extracting" ? "Đang đọc/OCR tài liệu…" : "Chọn Word hoặc PDF"}</b><span>Tối đa 15 MB/tệp; giữ bảng Word, dòng PDF và OCR trang scan.</span></button>
          {files.length > 0 && <div className="file-list">{files.map((file) => <span key={`${file.name}-${file.size}`}><FileText size={15} />{file.name}</span>)}</div>}
          {extraction && <div className="extract-report">{extraction.fileReports.map((report) => <span key={report.name}>{report.name}: {report.characters.toLocaleString("vi-VN")} ký tự{report.pages ? ` · ${report.pages} trang` : ""}{report.ocrPages ? ` · OCR ${report.ocrPages} trang` : ""}</span>)}{extraction.warnings.map((warning) => <em key={warning}><AlertTriangle />{warning}</em>)}</div>}
          <label className="field-label" htmlFor="source">Văn bản đã trích xuất <small>cần đối chiếu công thức/hình</small></label>
          <textarea id="source" value={sourceText} onChange={(event) => setSourceText(event.target.value)} placeholder="Hoặc dán nội dung đề, ma trận, bản đặc tả…" />
          <div className="counter">{sourceText.length.toLocaleString("vi-VN")} / 45.000 ký tự</div>
        </section>

        <section className="card settings-card">
          <div className="card-heading"><span className="step">2</span><div><h2>Thiết lập chuyên môn</h2><p>Hồ sơ quy định tự đổi theo cấp học.</p></div></div>
          <div className="field-row"><label>Môn học<select value={subject} onChange={(event) => setSubject(event.target.value)}>{subjects.map((item) => <option key={item}>{item}</option>)}</select></label><label>Khối lớp<select value={grade} onChange={(event) => setGrade(event.target.value)}>{policy.gradeOptions.map((item) => <option key={item}>{item}</option>)}</select></label></div>
          <div className="field-row"><label>Đợt kiểm tra<input value={assessmentPeriod} onChange={(event) => setAssessmentPeriod(event.target.value)} /></label><label>Thời gian (phút)<input type="number" min={15} max={240} value={duration} onChange={(event) => setDuration(Number(event.target.value))} /></label></div>
          <label>Bộ sách/tài liệu dạy học<input value={bookSeries} onChange={(event) => setBookSeries(event.target.value)} placeholder="Ví dụ: Kết nối tri thức" /></label>
          <label>Yêu cầu cần đạt/tham chiếu chương trình<textarea className="small" value={curriculumReference} onChange={(event) => setCurriculumReference(event.target.value)} placeholder="Dán YCCĐ hoặc phạm vi kiến thức đã thống nhất của tổ chuyên môn…" /></label>
          <label>Yêu cầu bổ sung<textarea className="small" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Ví dụ: ưu tiên câu hỏi thực tiễn, phạm vi chương 1–3…" /></label>
          {curriculumProfile && <div className="process-note"><ShieldCheck /><div><b>{curriculumProfile.name}</b><span>Hồ sơ: {curriculumProfile.id}. Hệ thống bám YCCĐ TT32, dùng M1–M3 theo TT27 và không coi đề mẫu là quy định bắt buộc.</span></div></div>}
          {detectedDomain && framework === "primary-tt27" && <div className="process-note"><CheckCircle2 /><div><b>Đã nhận diện nội dung nguồn</b><span>{detectedDomain === "technology" ? "Công nghệ lớp 3" : detectedDomain === "informatics" ? "Tin học lớp 3" : "Có cả phần Tin học và Công nghệ lớp 3"}. Hãy giữ môn học khớp với nhận diện này.</span></div></div>}
          <div className="process-note"><ShieldCheck /><div><b>Xử lý riêng tư có giới hạn</b><span>Tệp được đọc tại trình duyệt; văn bản được gửi tới Cloudflare Workers AI để tạo kết quả và không được ứng dụng lưu vào cơ sở dữ liệu. Không tải dữ liệu cá nhân của học sinh.</span></div></div>
          {error && <div className="error"><AlertTriangle />{error}</div>}
          <button className="primary" onClick={() => void generate()} disabled={status !== "idle"}>{status === "generating" ? <><LoaderCircle className="spin" />Đang tạo, sửa lỗi và đối soát…</> : <><Sparkles />{mode === "exam-to-matrix" ? "Tạo ma trận & đặc tả" : "Tạo đề thi & đáp án"}<ArrowRight /></>}</button>
          <p className="quota-note">Có giới hạn chống lạm dụng và hạn mức Workers AI. Kết quả phải qua bước giáo viên duyệt.</p>
        </section>
      </div>
    </section>

    {result && <section className="result-section" id="result">
      <div className="result-header"><div><span className={`success ${result.audit?.status === "blocked" ? "blocked" : ""}`}>{result.audit?.status === "blocked" ? <AlertTriangle /> : <CheckCircle2 />}{result.audit?.status === "blocked" ? "Còn lỗi bắt buộc" : "Đã tạo và kiểm định"}</span><h2>{result.title}</h2><p>{result.sourceSummary}</p></div><div className="actions"><button onClick={() => void exportWord(false)}><Download />Word dự thảo</button><button disabled={!canApprove} title={!canApprove ? "Sửa hết lỗi và xác nhận 4 mục rà soát" : ""} onClick={() => void exportWord(true)}><ShieldCheck />Word đã duyệt</button><button onClick={exportJson}><Download />JSON</button><button onClick={() => setShowEditor((value) => !value)}><FileJson />Sửa dữ liệu</button><button onClick={() => setResult(null)}><RefreshCw />Làm lại</button></div></div>
      {result.warnings.length > 0 && <div className="warnings"><b><AlertTriangle /> Cần giáo viên rà soát</b>{result.warnings.map((warning) => <span key={warning}>{warning}</span>)}</div>}
      {showEditor && <div className="json-editor"><label>Dữ liệu JSON nâng cao<textarea value={jsonDraft} onChange={(event) => setJsonDraft(event.target.value)} /></label><div><button onClick={applyJsonEdit}>Áp dụng và kiểm định lại</button><button onClick={() => setShowEditor(false)}>Huỷ</button></div></div>}
      <div className="preview-tabs">{result.exam && <button className={preview === "exam" ? "active" : ""} onClick={() => setPreview("exam")}>Đề thi</button>}<button className={preview === "matrix" ? "active" : ""} onClick={() => setPreview("matrix")}>Ma trận</button><button className={preview === "spec" ? "active" : ""} onClick={() => setPreview("spec")}>Bản đặc tả</button><button className={preview === "audit" ? "active" : ""} onClick={() => setPreview("audit")}>Kiểm định ({result.audit?.checks.filter((item) => item.status === "pass").length}/{result.audit?.checks.length})</button></div>
      <div className="table-wrap">
        {preview === "matrix" && <table><thead><tr><th>TT</th><th>Chủ đề</th><th>Nội dung</th>{levelLabels.map(([, label]) => <th key={label}>{label}</th>)}<th>Điểm</th><th>Tỉ lệ</th></tr></thead><tbody>{result.matrix.map((row) => <tr key={`${row.no}-${row.unit}`}><td>{row.no}</td><td>{row.topic}</td><td>{row.unit}</td>{levelLabels.map(([key]) => <td key={key}>{row.cells[key] || "–"}</td>)}<td>{row.points}</td><td>{row.percentage}%</td></tr>)}</tbody></table>}
        {preview === "spec" && <table className="spec-table"><thead><tr><th>TT</th><th>Chủ đề</th><th>Nội dung</th><th>Yêu cầu cần đạt</th><th>Năng lực</th><th>Dạng</th><th>Mức</th><th>Câu/Bài</th><th>Điểm</th><th>Căn cứ</th></tr></thead><tbody>{result.specification.map((row) => <tr key={`${row.no}-${row.questionIds}`}><td>{row.no}</td><td>{row.topic}</td><td>{row.unit}</td><td>{row.requirement}</td><td>{row.competency}</td><td>{row.format}</td><td>{row.level}</td><td>{row.questionIds}</td><td>{row.points}</td><td>{row.sourceEvidence}</td></tr>)}</tbody></table>}
        {preview === "exam" && result.exam && <article className="exam-preview"><h3>{result.exam.heading}</h3>{result.exam.generalInstructions.map((text) => <p key={text}><i>{text}</i></p>)}{result.exam.sections.map((section) => <section key={section.title}><h4>{section.title} ({section.points} điểm)</h4><p><i>{section.instructions}</i></p>{section.questions.map((question) => <div className="question" key={question.id}><b>{question.id}.</b> {question.prompt}{question.options?.map((option, index) => <span key={option}>{String.fromCharCode(65 + index)}. {option}</span>)}{question.statements?.map((statement, index) => <span key={statement}>{String.fromCharCode(97 + index)}) {statement}</span>)}</div>)}</section>)}</article>}
        {preview === "audit" && <div className="audit-grid">{result.audit?.checks.map((item) => <div className={`audit-item ${item.status}`} key={item.code}><span>{item.status === "pass" ? "✓" : item.status === "warning" ? "!" : "×"}</span><div><b>{item.label}</b><p>{item.detail}</p></div></div>)}</div>}
      </div>
      <div className="teacher-review"><h3>Xác nhận của giáo viên trước khi xuất bản đã duyệt</h3>{["Đã đối chiếu phạm vi chương trình và yêu cầu cần đạt.", "Đã kiểm tra kiến thức, ngữ liệu, công thức và dữ kiện.", "Đã tự giải/kiểm tra đáp án và hướng dẫn chấm.", "Đã kiểm tra tổng điểm, mức độ, dạng câu và định dạng in."].map((label, index) => <label key={label}><input type="checkbox" checked={reviewed[index]} onChange={(event) => setReviewed((current) => current.map((value, position) => position === index ? event.target.checked : value))} />{label}</label>)}<p>{result.audit?.status === "blocked" ? "Cần sửa các lỗi đỏ trong mục Kiểm định trước khi có thể xuất Word đã duyệt." : reviewed.every(Boolean) ? "Đủ điều kiện xuất bản Word đã duyệt." : "Word dự thảo vẫn tải được; Word đã duyệt chỉ mở sau khi xác nhận đủ 4 mục."}</p></div>
      <p className="review-disclaimer">AI và kiểm định tự động chỉ hỗ trợ soạn thảo, không thay thế phê duyệt chuyên môn của tổ/nhà trường.</p>
    </section>}
    <footer><b>Khảo thí Studio</b><span>Nguồn mở · Chính sách phiên bản 2026.12.1 · Dành cho giáo viên Việt Nam.</span></footer>
  </main>;
}

export default App;
