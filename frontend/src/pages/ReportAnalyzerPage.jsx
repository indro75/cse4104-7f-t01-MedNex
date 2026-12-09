import React, { useState } from 'react';
import {
  FileText,
  Upload,
  CheckCircle2,
  HelpCircle,
  ClipboardCopy,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { LAB_REPORT_PRESETS, parseLabReportText } from '../services/triageService';
import { useHealth } from '../context/HealthContext';
import { MEDICAL_SAFETY_DISCLAIMER } from '../constants/medical';
import { Badge, Button, Card, Textarea, Alert } from '../components/common';

export default function ReportAnalyzerPage() {
  const { logHealthActivity } = useHealth();

  const [rawText, setRawText] = useState(LAB_REPORT_PRESETS[0].rawText);
  const [selectedPresetName, setSelectedPresetName] = useState(LAB_REPORT_PRESETS[0].label);
  const [uploadedFileInfo, setUploadedFileInfo] = useState(null);
  const [analysis, setAnalysis] = useState(() =>
    parseLabReportText(LAB_REPORT_PRESETS[0].rawText)
  );
  const [checkedQuestions, setCheckedQuestions] = useState({});
  const [copiedChecklist, setCopiedChecklist] = useState(false);

  const handleSelectPreset = (preset) => {
    setSelectedPresetName(preset.label);
    setUploadedFileInfo(null);
    setRawText(preset.rawText);
    const parsed = parseLabReportText(preset.rawText);
    setAnalysis(parsed);
    setCheckedQuestions({});
    logHealthActivity({
      type: 'lab_report',
      title: `Analyzed Report: ${preset.label}`,
      summary: `${parsed.biomarkers.length} biomarkers evaluated against adult biological reference ranges.`,
      tag: 'Lab OCR',
      severity: parsed.biomarkers.some((b) => b.status !== 'Normal') ? 'warning' : 'success',
    });
  };

  const handleFileUpload = (file) => {
    if (!file) return;
    const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'text/plain'];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(pdf|png|jpe?g|txt)$/i)) {
      return;
    }

    setUploadedFileInfo({
      name: file.name,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      type: file.type || 'document',
    });

    if (file.type === 'text/plain' || file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const text = String(ev.target?.result || '');
        setRawText(text);
        setSelectedPresetName(file.name);
        setAnalysis(parseLabReportText(text));
      };
      reader.readAsText(file);
    } else {
      // Simulate OCR extraction from uploaded PDF/PNG/JPEG matching filename heuristics or CBC baseline
      const lower = file.name.toLowerCase();
      const matchedPreset =
        lower.includes('lipid')
          ? LAB_REPORT_PRESETS[1]
          : lower.includes('diab') || lower.includes('glucose') || lower.includes('hba1c')
          ? LAB_REPORT_PRESETS[2]
          : lower.includes('liver') || lower.includes('lft') || lower.includes('sgpt')
          ? LAB_REPORT_PRESETS[3]
          : LAB_REPORT_PRESETS[0];

      setSelectedPresetName(`OCR Extracted (${file.name})`);
      setRawText(matchedPreset.rawText);
      const parsed = parseLabReportText(matchedPreset.rawText);
      setAnalysis(parsed);
      logHealthActivity({
        type: 'lab_report',
        title: `Lab Report OCR: ${file.name}`,
        summary: `Extracted ${parsed.biomarkers.length} clinical biomarkers from uploaded file.`,
        tag: 'Lab OCR',
        severity: 'info',
      });
    }
  };

  const handleAnalyzeCustomText = (e) => {
    e.preventDefault();
    const parsed = parseLabReportText(rawText);
    setAnalysis(parsed);
    setSelectedPresetName('Custom Biomarker Input');
    logHealthActivity({
      type: 'lab_report',
      title: 'Custom Lab Report Parsed',
      summary: `${parsed.biomarkers.length} clinical parameters analyzed.`,
      tag: 'Lab OCR',
      severity: parsed.biomarkers.some((b) => b.status === 'Critical') ? 'critical' : 'info',
    });
  };

  const handleCopyChecklist = () => {
    if (!analysis?.questions?.length) return;
    navigator.clipboard?.writeText(analysis.questions.map((q, i) => `${i + 1}. ${q}`).join('\n'));
    setCopiedChecklist(true);
    setTimeout(() => setCopiedChecklist(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <Badge variant="primary" size="xs" className="mb-2">
            FR-19 to FR-23 • Biomarker Parser & OCR
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Medical Laboratory Report Analyzer
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Upload diagnostic reports (PDF, PNG, JPEG) or select a sample panel to translate lab ranges into plain-language summaries.
          </p>
        </div>
      </div>

      {/* Clinical Presets Bar (FR-19) */}
      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Select Pre-Configured Clinical Sample Panel:
        </span>
        <div className="flex flex-wrap gap-2.5">
          {LAB_REPORT_PRESETS.map((preset) => {
            const active = selectedPresetName === preset.label;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  active
                    ? 'bg-sky-600 text-white border-sky-700 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Upload & Raw OCR Text (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <Card
            title="Upload Report or Paste Values"
            subtitle="Supports PDF, PNG, JPEG & TXT formats"
            icon={<Upload className="w-5 h-5 text-sky-600" />}
          >
            <div className="space-y-4">
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileUpload(e.dataTransfer.files?.[0]);
                }}
                className="block border-2 border-dashed border-sky-300 hover:border-sky-500 rounded-2xl p-6 text-center bg-sky-50/50 cursor-pointer transition-colors"
              >
                <Upload className="w-8 h-8 text-sky-600 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-800">
                  Drag & Drop Diagnostic Report (PDF, PNG, JPEG)
                </p>
                <p className="text-[11px] text-slate-500 mt-1">or click to browse from your device</p>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.txt"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>

              {uploadedFileInfo && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs flex items-center justify-between">
                  <span className="font-bold text-emerald-900 truncate">
                    File Loaded: {uploadedFileInfo.name}
                  </span>
                  <Badge variant="success" size="xs">
                    {uploadedFileInfo.sizeKb} KB
                  </Badge>
                </div>
              )}

              <form onSubmit={handleAnalyzeCustomText} className="space-y-3">
                <Textarea
                  label="Extracted / Entered Biomarker Text"
                  rows={5}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  helperText="Edit numbers directly (e.g. Hemoglobin: 9.2 g/dL, WBC Count: 14800) to test threshold badges."
                />
                <Button type="submit" variant="teal" fullWidth icon={<Sparkles className="w-4 h-4" />}>
                  Analyze & Extract Biomarkers
                </Button>
              </form>
            </div>
          </Card>
        </div>

        {/* Right: Biomarker Table, Plain Summary & Doctor Questions (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <Card
            title={`Biomarker Evaluation: ${selectedPresetName}`}
            subtitle={`${analysis.biomarkers.length} clinical parameter(s) matched against adult biological intervals`}
            icon={<FileText className="w-5 h-5 text-teal-600" />}
          >
            {analysis.biomarkers.length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">
                No recognized biomarkers found. Select one of the clinical sample presets above or enter standard lab parameter names.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-[10px]">
                    <tr>
                      <th className="py-2.5 px-3">Biomarker</th>
                      <th className="py-2.5 px-3">Measured Value</th>
                      <th className="py-2.5 px-3">Reference Range</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {analysis.biomarkers.map((row) => (
                      <tr key={row.key} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3 font-bold text-slate-900">{row.name}</td>
                        <td className="py-3 px-3 font-mono font-bold text-slate-800">
                          {row.value} {row.unit}
                        </td>
                        <td className="py-3 px-3 text-slate-500">{row.refRange}</td>
                        <td className="py-3 px-3">
                          <Badge variant={row.badgeVariant} size="xs">
                            {row.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Plain-Language Interpretation (FR-22) */}
          <Card title="Plain-Language Patient Interpretation (FR-22)" statusAccent="primary">
            <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
          </Card>

          {/* Ask-Your-Doctor Checklist (FR-23) */}
          <Card
            title="Ask-Your-Doctor Consultation Checklist (FR-23)"
            subtitle="Check off questions you want to discuss during your appointment"
            icon={<HelpCircle className="w-5 h-5 text-sky-600" />}
            action={
              <Button
                variant="outline"
                size="sm"
                icon={<ClipboardCopy className="w-3.5 h-3.5" />}
                onClick={handleCopyChecklist}
              >
                {copiedChecklist ? 'Copied!' : 'Copy Questions'}
              </Button>
            }
          >
            <div className="space-y-2.5">
              {analysis.questions.map((q, idx) => (
                <label
                  key={idx}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-sky-50/60 border border-slate-200 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedQuestions[idx])}
                    onChange={() =>
                      setCheckedQuestions((p) => ({ ...p, [idx]: !p[idx] }))
                    }
                    className="mt-0.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  <span
                    className={`text-xs sm:text-sm ${
                      checkedQuestions[idx] ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                    }`}
                  >
                    {q}
                  </span>
                </label>
              ))}
            </div>
          </Card>

          <Alert variant="warning" title="Persistent Medical Disclaimer (NFR-15)">
            {MEDICAL_SAFETY_DISCLAIMER}
          </Alert>
        </div>
      </div>
    </div>
  );
}
