import { useState, useRef } from "react";

const APIS = [
  {
    name: "getAccountDetails",
    path: "/otc-partner/getAccountDetails",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", asset: "{{asset}}", entityCreds: {} } },
      { name: "Invalid partnerName ($#%#$5)", expStatus: 400, body: { partnerName: "$#%#$5", entityCreds: {} } },
      { name: "Invalid asset value (fsdfsdf)", expStatus: 400, body: { partnerName: "{{partner}}", asset: "fsdfsdf", beneId: "", entityCreds: {} } },
      { name: "Invalid beneId (#$%$)", expStatus: 400, body: { partnerName: "{{partner}}", asset: "{{asset}}", beneId: "#$%$", entityCreds: {} } },
    ]
  },
  {
    name: "getDepositDetails",
    path: "/otc-partner/getDepositDetails",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", id: "{{transactionIdHash}}", asset: "{{asset}}", amount: "{{amount}}", entityCreds: {} } },
      { name: "Invalid partnerName (@#$@#$)", expStatus: 400, body: { partnerName: "@#$@#$", id: "{{transactionIdHash}}", asset: "{{asset}}", amount: "{{amount}}", entityCreds: {} } },
      { name: "Blank id", expStatus: 400, body: { partnerName: "{{partner}}", id: "", asset: "{{asset}}", amount: "{{amount}}", entityCreds: {} } },
      { name: "Invalid id (#$%#$)", expStatus: 400, body: { partnerName: "{{partner}}", id: "#$%#$", asset: "{{asset}}", amount: "{{amount}}" } },
      { name: "Blank asset", expStatus: 400, body: { partnerName: "{{partner}}", id: "{{transactionIdHash}}", asset: "", amount: "{{amount}}", entityCreds: {} } },
      { name: "Invalid asset (kjhjk)", expStatus: 400, body: { partnerName: "{{partner}}", id: "{{transactionIdHash}}", asset: "kjhjk", amount: "{{amount}}", entityCreds: {} } },
      { name: "Blank amount", expStatus: 400, body: { partnerName: "{{partner}}", id: "{{transactionIdHash}}", asset: "{{asset}}", amount: "", entityCreds: {} } },
      { name: "Invalid amount (][qwwds)", expStatus: 400, body: { partnerName: "{{partner}}", id: "{{transactionIdHash}}", asset: "{{asset}}", amount: "][qwwds", entityCreds: {} } },
      { name: "Negative amount (-8)", expStatus: 400, body: { partnerName: "{{partner}}", id: "{{transactionIdHash}}", asset: "{{asset}}", amount: "-8", entityCreds: {} } },
    ]
  },
  {
    name: "trade",
    path: "/otc-partner/trade",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Invalid partnerName (<?%^&^%)", expStatus: 400, body: { partnerName: "<?%^&^%", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Blank fromCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Invalid fromCurrency (-45)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "-45", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Blank toCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Invalid toCurrency (-,.<>)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "-,.<>", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Blank side", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Invalid side (.,[]|)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: ".,[]|", size: "{{amount}}", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Blank size/amount", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Invalid size (^&%^)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "^&%^", type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Negative size (-9)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: -9, type: "LIMIT", price: "{{tradelimit}}" } },
      { name: "Blank type", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "", price: "{{tradelimit}}" } },
      { name: "Invalid type (3454)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "3454", price: "{{tradelimit}}" } },
      { name: "Blank price", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "" } },
      { name: "Invalid price ($%^&^%&)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "$%^&^%&" } },
      { name: "Negative price (-59.87)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT", price: "-59.87" } },
    ]
  },
  {
    name: "tradeDetails",
    path: "/otc-partner/tradeDetails",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}" } },
      { name: "Invalid partnerName (<>|#$@#4)", expStatus: 400, body: { partnerName: "<>|#$@#4", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}" } },
      { name: "Blank id", expStatus: 400, body: { partnerName: "{{partner}}", id: "", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}" } },
      { name: "Invalid id (----#$%$#)", expStatus: 400, body: { partnerName: "{{partner}}", id: "----#$%$#", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}" } },
      { name: "Blank fromCurrency", expStatus: 400, body: { partnerName: "{{partner}}", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "", toCurrency: "{{fiat}}" } },
      { name: "Invalid fromCurrency (345345)", expStatus: 400, body: { partnerName: "{{partner}}", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "345345", toCurrency: "{{fiat}}" } },
      { name: "Blank toCurrency", expStatus: 400, body: { partnerName: "{{partner}}", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "{{asset}}", toCurrency: "" } },
      { name: "Invalid toCurrency (9089)", expStatus: 400, body: { partnerName: "{{partner}}", id: "f82ad997-4686-43f6-8021-beecd923bd50", fromCurrency: "{{asset}}", toCurrency: "9089" } },
      { name: "Multiple invalid values", expStatus: 400, body: { partnerName: "{{partner}}", id: "-0", fromCurrency: "", toCurrency: "9089" } },
    ]
  },
  {
    name: "payout",
    path: "/otc-partner/payout",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", fromId: "", toId: "5a201252-5b03-4fp4-8esb-12fb130", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid partnerName (#%#$%34)", expStatus: 400, body: { partnerName: "#%#$%34", fromId: "", toId: "5a201252-5b03-4fp4-8esb-12fb130", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid fromId (sadkjashd)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "sadkjashd", toId: "5a201252-5b03-4fp4-8esb-12fb130", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Blank toId", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid toId (#%#$%345)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "#%#$%345", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Blank amount", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "", clientOid: "" } },
      { name: "Invalid amount (akjda)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "akjda", clientOid: "" } },
      { name: "Negative amount (-9)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: -9, clientOid: "" } },
      { name: "Blank fromId", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid fromId (SDSDFSDFs)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "SDSDFSDFs", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Blank fromCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid fromCurrency (34534)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "34534", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "" } },
      { name: "Blank toCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid toCurrency (-876)", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "-876", amount: "{{amount}}", clientOid: "" } },
      { name: "Invalid clientOid (sdkjf#$%34) — expect 400", expStatus: 400, body: { partnerName: "{{partner}}", fromId: "", toId: "{{partnerToId}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}", clientOid: "sdkjf#$%34" } },
    ]
  },
  {
    name: "payoutDetails",
    path: "/otc-partner/payoutDetails",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", id: "2188738053836333600" } },
      { name: "Invalid partnerName (4w534534)", expStatus: 400, body: { partnerName: "4w534534", id: "2188738053836333600" } },
      { name: "Blank id", expStatus: 400, body: { partnerName: "{{partner}}", id: "" } },
      { name: "Invalid id (skjdh-34)", expStatus: 400, body: { partnerName: "{{partner}}", id: "skjdh-34" } },
    ]
  },
  {
    name: "tradeRate",
    path: "/otc-partner/tradeRate",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "LIMIT" } },
      { name: "Invalid partnerName (348734)", expStatus: 400, body: { partnerName: "348734", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "MARKET" } },
      { name: "Blank fromCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "MARKET" } },
      { name: "Invalid fromCurrency (-$%#$%)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "-$%#$%", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "MARKET" } },
      { name: "Blank toCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "", side: "SELL", size: "{{amount}}", type: "LIMIT" } },
      { name: "Invalid toCurrency (@#$234)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "@#$234", side: "SELL", size: "{{amount}}", type: "LIMIT" } },
      { name: "Blank side", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "", size: "{{amount}}", type: "LIMIT" } },
      { name: "Invalid side (374)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "374", size: "{{amount}}", type: "LIMIT" } },
      { name: "Blank size", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "", type: "LIMIT" } },
      { name: "Invalid size (sjhd)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "sjhd", type: "LIMIT" } },
      { name: "Negative size (-56)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "-56", type: "LIMIT" } },
      { name: "Blank type", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "" } },
      { name: "Invalid type (sdfsdf)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", side: "SELL", size: "{{amount}}", type: "sdfsdf" } },
      { name: "Multiple invalid values", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "4334", side: "TEST", size: "{{amount}}", type: "sdfsdf" } },
    ]
  },
  {
    name: "transferRate",
    path: "/otc-partner/transferRate",
    cases: [
      { name: "Blank partnerName", expStatus: 400, body: { partnerName: "", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}" } },
      { name: "Invalid partnerName (34876)", expStatus: 400, body: { partnerName: "34876", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "{{amount}}" } },
      { name: "Blank fromCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "", toCurrency: "{{fiat}}", amount: "{{amount}}" } },
      { name: "Invalid fromCurrency (3453453)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "3453453", toCurrency: "{{fiat}}", amount: "{{amount}}" } },
      { name: "Blank toCurrency", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "", amount: "{{amount}}" } },
      { name: "Invalid toCurrency ($%#$)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "$%#$", amount: "{{amount}}" } },
      { name: "Blank amount", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "" } },
      { name: "Invalid amount (sdkjshdf)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "sdkjshdf" } },
      { name: "Negative amount (-45)", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "{{asset}}", toCurrency: "{{fiat}}", amount: "-45" } },
      { name: "Multiple invalid values", expStatus: 400, body: { partnerName: "{{partner}}", fromCurrency: "", toCurrency: "$#%#$%", amount: "sdkjshdf" } },
    ]
  }
];

const DEFAULT_VARS = { baseUrl: "", apiKey: "", partner: "", asset: "", fiat: "", amount: "", transactionIdHash: "", tradelimit: "", partnerToId: "" };

function resolveVars(obj, vars) {
  const str = JSON.stringify(obj);
  const resolved = str.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    const v = vars[k] || "";
    return v;
  });
  try { return JSON.parse(resolved); } catch { return resolved; }
}

function StatusBadge({ status, exp }) {
  if (status === null) return <span style={{color:"#888",fontSize:12}}>—</span>;
  const pass = status === exp;
  return (
    <span style={{
      background: pass ? "#166534" : "#7f1d1d",
      color: "#fff", borderRadius: 4, padding: "2px 8px", fontSize: 11, fontWeight: 700
    }}>{pass ? "✓ PASS" : "✗ FAIL"} {status}</span>
  );
}

export default function App() {
  const [vars, setVars] = useState(DEFAULT_VARS);
  const [selected, setSelected] = useState({});
  const [results, setResults] = useState({});
  const [running, setRunning] = useState(false);
  const [expanded, setExpanded] = useState({});
  const [configOpen, setConfigOpen] = useState(true);
  const reportRef = useRef();

  const toggleCase = (api, idx) => {
    const key = `${api}::${idx}`;
    setSelected(s => ({ ...s, [key]: !s[key] }));
  };
  const toggleApi = (api, cases) => {
    const allSelected = cases.every((_, i) => selected[`${api}::${i}`]);
    const next = {};
    cases.forEach((_, i) => { next[`${api}::${i}`] = !allSelected; });
    setSelected(s => ({ ...s, ...next }));
  };

  const selectedCount = Object.values(selected).filter(Boolean).length;

  const runTests = async () => {
    if (!vars.baseUrl) { alert("Please set baseUrl in Variables."); return; }
    setRunning(true);
    const toRun = [];
    APIS.forEach(api => {
      api.cases.forEach((c, i) => {
        if (selected[`${api.name}::${i}`]) toRun.push({ api, caseIdx: i, c });
      });
    });
    for (const { api, caseIdx, c } of toRun) {
      const key = `${api.name}::${caseIdx}`;
      const resolvedBody = resolveVars(c.body, vars);
      const url = vars.baseUrl.replace(/\/$/, "") + api.path;
      let status = null, responseText = "", error = null;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-api-key": vars.apiKey },
          body: JSON.stringify(resolvedBody)
        });
        status = res.status;
        try { responseText = JSON.stringify(await res.json(), null, 2); }
        catch { responseText = await res.text(); }
      } catch (e) {
        error = e.message;
        status = null;
      }
      setResults(r => ({ ...r, [key]: { status, responseText, error, resolvedBody, url } }));
    }
    setRunning(false);
    // expand all run APIs
    const runApis = [...new Set(toRun.map(t => t.api.name))];
    setExpanded(e => { const n={...e}; runApis.forEach(a=>n[a]=true); return n; });
  };

  const exportReport = () => {
    const runKeys = Object.keys(results);
    if (!runKeys.length) { alert("No results to export. Run tests first."); return; }
    let html = `<html><head><title>OTC API Negative Test Report</title>
    <style>body{font-family:Arial,sans-serif;margin:32px;color:#111}
    h1{color:#1e3a5f}h2{color:#1e3a5f;margin-top:28px;border-bottom:2px solid #ccc;padding-bottom:4px}
    .case{border:1px solid #ddd;border-radius:6px;margin:12px 0;padding:12px}
    .pass{border-left:4px solid #16a34a}.fail{border-left:4px solid #dc2626}.skip{border-left:4px solid #9ca3af}
    .badge{display:inline-block;padding:2px 10px;border-radius:4px;font-size:12px;font-weight:700;color:#fff}
    .badge-pass{background:#16a34a}.badge-fail{background:#dc2626}.badge-skip{background:#6b7280}
    pre{background:#f3f4f6;padding:10px;border-radius:4px;overflow-x:auto;font-size:12px;white-space:pre-wrap}
    .meta{font-size:12px;color:#555;margin-bottom:6px}
    .label{font-weight:700;margin-top:8px;font-size:12px;color:#374151}
    .summary{background:#f0f9ff;border:1px solid #bae6fd;padding:12px 20px;border-radius:6px;margin-bottom:24px}
    </style></head><body>
    <h1>🧪 OTC API Negative Test Report</h1>
    <div class="summary">Generated: ${new Date().toLocaleString()} | BaseURL: ${vars.baseUrl}</div>`;

    let total=0,pass=0,fail=0,err=0;
    APIS.forEach(api => {
      const apiResults = api.cases.map((c, i) => ({ c, i, r: results[`${api.name}::${i}`] })).filter(x => x.r);
      if (!apiResults.length) return;
      html += `<h2>${api.name}</h2>`;
      apiResults.forEach(({ c, r }) => {
        total++;
        const isPass = r.status === c.expStatus;
        const hasErr = !!r.error;
        if (isPass) pass++; else if (hasErr) err++; else fail++;
        const cls = hasErr ? "skip" : isPass ? "pass" : "fail";
        const badge = hasErr ? `<span class="badge badge-skip">ERROR</span>` : isPass ? `<span class="badge badge-pass">✓ PASS ${r.status}</span>` : `<span class="badge badge-fail">✗ FAIL got:${r.status} exp:${c.expStatus}</span>`;
        html += `<div class="case ${cls}">
          <strong>${c.name}</strong> ${badge}
          <div class="meta">URL: ${r.url} | Expected: ${c.expStatus}</div>
          <div class="label">Request Payload:</div>
          <pre>${JSON.stringify(r.resolvedBody, null, 2)}</pre>
          <div class="label">Response:</div>
          <pre>${r.error ? "Error: " + r.error : r.responseText || "(empty)"}</pre>
        </div>`;
      });
    });
    html += `<div class="summary"><b>Summary:</b> Total: ${total} | ✅ Pass: ${pass} | ❌ Fail: ${fail} | ⚠️ Error: ${err}</div></body></html>`;
    const blob = new Blob([html], { type: "text/html" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `OTC_NegativeTest_Report_${Date.now()}.html`; a.click();
  };

  const totalPassed = Object.values(results).filter((r, i) => {
    const keys = Object.keys(results);
    const key = keys[Object.values(results).indexOf(r)];
    const [apiName, caseIdx] = key.split("::");
    const api = APIS.find(a => a.name === apiName);
    return api && r.status === api.cases[+caseIdx]?.expStatus;
  }).length;

  const runResultKeys = Object.keys(results);
  const totalRun = runResultKeys.length;
  const totalPassedFixed = runResultKeys.filter(k => {
    const [apiName, ci] = k.split("::");
    const api = APIS.find(a => a.name === apiName);
    return api && results[k].status === api.cases[+ci]?.expStatus;
  }).length;

  return (
    <div style={{fontFamily:"system-ui,sans-serif",background:"#0f172a",minHeight:"100vh",color:"#e2e8f0",display:"flex",flexDirection:"column"}}>
      {/* Header */}
      <div style={{background:"#1e3a5f",padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #334155"}}>
        <div>
          <div style={{fontWeight:800,fontSize:18,color:"#7dd3fc"}}>🧪 OTC API Negative Test Runner</div>
          <div style={{fontSize:12,color:"#94a3b8",marginTop:2}}>OTC STANDARD · {selectedCount} selected</div>
        </div>
        <div style={{display:"flex",gap:10}}>
          {totalRun > 0 && <div style={{background:"#0f172a",borderRadius:6,padding:"6px 14px",fontSize:13,color:"#94a3b8"}}>
            ✅ {totalPassedFixed}/{totalRun} passed
          </div>}
          <button onClick={exportReport} style={{background:"#475569",color:"#e2e8f0",border:"none",borderRadius:6,padding:"8px 16px",cursor:"pointer",fontSize:13,fontWeight:600}}>
            📄 Export Report
          </button>
          <button onClick={runTests} disabled={running || !selectedCount}
            style={{background:selectedCount?"#2563eb":"#334155",color:"#fff",border:"none",borderRadius:6,padding:"8px 18px",cursor:selectedCount?"pointer":"default",fontSize:13,fontWeight:700,opacity:running?0.7:1}}>
            {running ? "⏳ Running..." : `▶ Run Selected (${selectedCount})`}
          </button>
        </div>
      </div>

      {/* Variables Panel */}
      <div style={{background:"#1e293b",borderBottom:"1px solid #334155"}}>
        <div onClick={() => setConfigOpen(o=>!o)} style={{padding:"10px 20px",cursor:"pointer",display:"flex",alignItems:"center",gap:8,fontSize:13,color:"#94a3b8",userSelect:"none"}}>
          <span style={{fontSize:10,transition:"transform 0.2s",display:"inline-block",transform:configOpen?"rotate(90deg)":"rotate(0deg)"}}>▶</span>
          <span style={{fontWeight:600,color:"#cbd5e1"}}>⚙️ Variables</span>
          {!configOpen && <span style={{color:"#64748b",fontSize:12}}>({Object.entries(vars).filter(([,v])=>v).map(([k])=>k).join(", ")||"none set"})</span>}
        </div>
        {configOpen && (
          <div style={{padding:"0 20px 16px",display:"flex",flexWrap:"wrap",gap:10}}>
            {Object.keys(DEFAULT_VARS).map(k => (
              <div key={k} style={{display:"flex",flexDirection:"column",gap:3}}>
                <label style={{fontSize:11,color:"#64748b",fontWeight:600}}>{k}</label>
                <input value={vars[k]} onChange={e => setVars(v=>({...v,[k]:e.target.value}))}
                  placeholder={k === "baseUrl" ? "https://api.example.com" : k}
                  type={k==="apiKey"?"password":"text"}
                  style={{background:"#0f172a",border:"1px solid #334155",borderRadius:4,padding:"5px 10px",color:"#e2e8f0",fontSize:12,width: k==="baseUrl"?220:130,outline:"none"}} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Main */}
      <div style={{display:"flex",flex:1,overflow:"hidden"}}>
        {/* Sidebar */}
        <div style={{width:300,background:"#1e293b",borderRight:"1px solid #334155",overflowY:"auto",flexShrink:0}}>
          <div style={{padding:"10px 16px",borderBottom:"1px solid #334155",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,fontWeight:700,color:"#94a3b8"}}>SELECT TESTS</span>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>{ const n={}; APIS.forEach(a=>a.cases.forEach((_,i)=>n[`${a.name}::${i}`]=true)); setSelected(n); }}
                style={{background:"none",border:"1px solid #475569",color:"#94a3b8",borderRadius:4,padding:"2px 8px",cursor:"pointer",fontSize:11}}>All</button>
              <button onClick={()=>setSelected({})}
                style={{background:"none",border:"1px solid #475569",color:"#94a3b8",borderRadius:4,padding:"2px 8px",cursor:"pointer",fontSize:11}}>None</button>
            </div>
          </div>
          {APIS.map(api => {
            const allSel = api.cases.every((_,i)=>selected[`${api.name}::${i}`]);
            const someSel = api.cases.some((_,i)=>selected[`${api.name}::${i}`]);
            const isExp = expanded[api.name+"_sidebar"] !== false;
            const caseResults = api.cases.map((c,i)=>({c,i,r:results[`${api.name}::${i}`]}));
            const ran = caseResults.filter(x=>x.r).length;
            const passed = caseResults.filter(x=>x.r && x.r.status===x.c.expStatus).length;
            return (
              <div key={api.name} style={{borderBottom:"1px solid #1e293b"}}>
                <div style={{display:"flex",alignItems:"center",padding:"8px 16px",gap:8,cursor:"pointer",background:someSel?"#172554":"transparent"}}
                  onClick={()=>setExpanded(e=>({...e,[api.name+"_sidebar"]:!isExp}))}>
                  <input type="checkbox" checked={allSel} ref={el=>{if(el)el.indeterminate=someSel&&!allSel;}}
                    onChange={()=>toggleApi(api.name,api.cases)}
                    onClick={e=>e.stopPropagation()}
                    style={{accentColor:"#3b82f6",width:14,height:14}} />
                  <span style={{flex:1,fontWeight:600,fontSize:13,color:"#e2e8f0"}}>{api.name}</span>
                  <span style={{fontSize:11,color:"#64748b"}}>{ran>0?`${passed}/${ran}`:`${api.cases.filter((_,i)=>selected[`${api.name}::${i}`]).length}/${api.cases.length}`}</span>
                  <span style={{fontSize:10,color:"#64748b"}}>{isExp?"▼":"▶"}</span>
                </div>
                {isExp && api.cases.map((c,i)=>{
                  const key=`${api.name}::${i}`;
                  const r=results[key];
                  const isPass=r&&r.status===c.expStatus;
                  return (
                    <div key={i} style={{display:"flex",alignItems:"center",padding:"5px 16px 5px 32px",gap:8,background:selected[key]?"#0f2a4a":"transparent",cursor:"pointer"}}
                      onClick={()=>toggleCase(api.name,i)}>
                      <input type="checkbox" checked={!!selected[key]} onChange={()=>toggleCase(api.name,i)}
                        onClick={e=>e.stopPropagation()} style={{accentColor:"#3b82f6",width:13,height:13}} />
                      <span style={{flex:1,fontSize:12,color:r?(isPass?"#4ade80":r.error?"#f59e0b":"#f87171"):"#94a3b8"}}>{c.name}</span>
                      {r && <span style={{fontSize:10}}>{isPass?"✓":"✗"}</span>}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Results */}
        <div style={{flex:1,overflowY:"auto",padding:20}} ref={reportRef}>
          {Object.keys(results).length === 0 && !running && (
            <div style={{textAlign:"center",padding:"60px 20px",color:"#475569"}}>
              <div style={{fontSize:48,marginBottom:12}}>🚀</div>
              <div style={{fontSize:16,fontWeight:600,color:"#64748b"}}>Select test cases and click Run Selected</div>
              <div style={{fontSize:13,marginTop:8,color:"#475569"}}>Set your baseUrl and apiKey in Variables above first</div>
            </div>
          )}
          {APIS.map(api => {
            const apiRan = api.cases.some((_,i)=>results[`${api.name}::${i}`]);
            if (!apiRan) return null;
            return (
              <div key={api.name} style={{marginBottom:24}}>
                <h3 style={{color:"#7dd3fc",margin:"0 0 12px",fontSize:16,borderBottom:"1px solid #334155",paddingBottom:8}}>
                  {api.name}
                  <span style={{fontSize:12,color:"#64748b",fontWeight:400,marginLeft:12}}>
                    {api.cases.filter((_,i)=>results[`${api.name}::${i}`]&&results[`${api.name}::${i}`].status===api.cases[i].expStatus).length}/
                    {api.cases.filter((_,i)=>results[`${api.name}::${i}`]).length} passed
                  </span>
                </h3>
                {api.cases.map((c,i)=>{
                  const r=results[`${api.name}::${i}`];
                  if(!r) return null;
                  const isPass=r.status===c.expStatus;
                  const isOpen=expanded[`${api.name}::${i}`];
                  return (
                    <div key={i} style={{background:"#1e293b",borderRadius:8,marginBottom:10,border:`1px solid ${r.error?"#78350f":isPass?"#14532d":"#7f1d1d"}`,overflow:"hidden"}}>
                      <div onClick={()=>setExpanded(e=>({...e,[`${api.name}::${i}`]:!isOpen}))}
                        style={{padding:"10px 16px",display:"flex",alignItems:"center",gap:10,cursor:"pointer",background:r.error?"rgba(120,53,15,0.2)":isPass?"rgba(20,83,45,0.2)":"rgba(127,29,29,0.2)"}}>
                        <span style={{fontSize:10,color:"#64748b"}}>{isOpen?"▼":"▶"}</span>
                        <span style={{flex:1,fontWeight:600,fontSize:13,color:"#e2e8f0"}}>{c.name}</span>
                        <span style={{fontSize:12,color:"#94a3b8",marginRight:8}}>exp: {c.expStatus}</span>
                        {r.error ? <span style={{background:"#92400e",color:"#fef3c7",borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:700}}>⚠ NETWORK ERROR</span>
                          : <span style={{background:isPass?"#166534":"#7f1d1d",color:"#fff",borderRadius:4,padding:"2px 8px",fontSize:11,fontWeight:700}}>
                              {isPass?"✓ PASS":"✗ FAIL"} {r.status}
                            </span>}
                      </div>
                      {isOpen && (
                        <div style={{padding:"12px 16px",borderTop:"1px solid #334155"}}>
                          <div style={{fontSize:11,color:"#64748b",marginBottom:6}}>POST {r.url}</div>
                          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
                            <div>
                              <div style={{fontSize:11,fontWeight:700,color:"#94a3b8",marginBottom:6}}>📤 REQUEST PAYLOAD</div>
                              <pre style={{background:"#0f172a",padding:10,borderRadius:6,fontSize:11,color:"#86efac",margin:0,overflowX:"auto",whiteSpace:"pre-wrap",maxHeight:200,overflowY:"auto"}}>
                                {JSON.stringify(r.resolvedBody, null, 2)}
                              </pre>
                            </div>
                            <div>
                              <div style={{fontSize:11,fontWeight:700,color:"#94a3b8",marginBottom:6}}>
                                📥 RESPONSE {r.status ? <span style={{color:isPass?"#4ade80":"#f87171"}}>({r.status})</span> : ""}
                              </div>
                              <pre style={{background:"#0f172a",padding:10,borderRadius:6,fontSize:11,color:r.error?"#fbbf24":"#93c5fd",margin:0,overflowX:"auto",whiteSpace:"pre-wrap",maxHeight:200,overflowY:"auto"}}>
                                {r.error ? `Network Error: ${r.error}` : r.responseText || "(empty response)"}
                              </pre>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}