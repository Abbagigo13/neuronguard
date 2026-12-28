import { Download, FileCheck2, FileJson, FileText, GitCommit, Search, ShieldAlert, ShieldCheck, TriangleAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { StatusBadge } from '../components/StatusBadge'
import { reports as fixtureReports } from '../data'
import { loadSavedRuns, simRunToEvidenceReport } from '../runStore'
import { downloadReport, reportAsHtml, reportAsJson, reportFileName } from '../reportExport'

export function ReportsPage() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [decision, setDecision] = useState<'All' | 'Pass' | 'Warning' | 'Block'>('All')
  const reports = useMemo(() => [...loadSavedRuns().map(simRunToEvidenceReport), ...fixtureReports], [])
  const filtered = useMemo(() => reports.filter((report) => (decision === 'All' || report.decision === decision) && `${report.name} ${report.scenario} ${report.commit}`.toLowerCase().includes(query.toLowerCase())), [reports, decision, query])
  const blocked = reports.filter((report) => report.decision === 'Block').length
  const passed = reports.filter((report) => report.decision === 'Pass').length
  return <div className="reports-page">
    <div className="page-heading-row reports-heading"><div><span className="eyebrow">Evidence archive / immutable run metadata</span><h2>Reports</h2><p className="page-subtitle">Share release decisions with the context engineers need to review what changed and why.</p></div><button className="button button-primary" onClick={() => navigate('/app/runs/new')}><FileCheck2 size={16} /> Create report</button></div>
    <div className="report-summary-strip"><div><span className="report-summary-icon report-summary-blue"><FileText size={17} /></span><span><small>Evidence reports</small><strong>{reports.length} generated</strong></span></div><div><span className="report-summary-icon report-summary-mint"><ShieldCheck size={17} /></span><span><small>Passing releases</small><strong>{passed} approved</strong></span></div><div><span className="report-summary-icon report-summary-coral"><ShieldAlert size={17} /></span><span><small>Blocked releases</small><strong>{blocked} needs a fix</strong></span></div><div className="report-summary-note"><FileJson size={15} /> HTML + JSON formats</div></div>
    <section className="reports-toolbar"><div className="report-filters" role="tablist" aria-label="Report decisions">{(['All', 'Pass', 'Warning', 'Block'] as const).map((item) => <button key={item} className={decision === item ? 'active' : ''} onClick={() => setDecision(item)} role="tab" aria-selected={decision === item}>{item}</button>)}</div><label className="report-search"><Search size={15} aria-hidden="true" /><input data-global-search value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reports, scenarios, commits" aria-label="Search reports" /></label></section>
    <div className="report-list">{filtered.map((report) => <article className="report-row" key={report.id}><button className="report-row-main" onClick={() => navigate(`/app/reports/${report.id}`)}><span className={`report-decision-icon report-decision-${report.decision.toLowerCase()}`}>{report.decision === 'Pass' ? <ShieldCheck size={17} /> : report.decision === 'Block' ? <ShieldAlert size={17} /> : <TriangleAlert size={17} />}</span><span className="report-row-copy"><strong>{report.name}</strong><small>{report.scenario} · {report.scenarioVersion} · {report.generatedAt}</small></span><span className="report-commit"><GitCommit size={13} /> {report.commit}</span><StatusBadge status={report.status} /><span className="report-row-arrow">View report</span></button><div className="report-row-actions"><button className="button button-secondary button-small" onClick={() => downloadReport(reportAsHtml(report), reportFileName(report, 'html'), 'text/html')}><Download size={13} /> HTML</button><button className="button button-secondary button-small" onClick={() => downloadReport(reportAsJson(report), reportFileName(report, 'json'), 'application/json')}><FileJson size={13} /> JSON</button></div></article>)}</div>
    {filtered.length === 0 && <div className="report-empty"><Search size={20} /><h3>No reports match that filter.</h3><p>Try another decision or search term.</p></div>}
  </div>
}
