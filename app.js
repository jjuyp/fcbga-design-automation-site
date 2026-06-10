const ptiExperience = {
  underfill: {
    "U8410-302SNS8": { count: 77, note: "FCBGA 主流，大尺寸與大 die 首選 low modulus。" },
    "U8410-302": { count: 11, note: "標準 BOM，PKG <=35mm 且 Die <=15mm。" },
    "U8410-73C": { count: 21, note: "舊世代案例最多之一，小尺寸或 gap <20um 可參考。" },
    "U8410-302F": { count: 5, note: "High Tg，用於 bump protection 或 wick ELK wafer。" },
    "U8410-402": { count: 2, note: "NPI，高 Tg 需求。" }
  },
  tim: {
    "SE-4450": { count: 54, note: "PTI 主流 TIM，1.9 W/m-K，Automotive HVM/Qualified。" },
    "X-23-7772-4": { count: 11, note: "3.8 W/m-K gel，消費型 HVM/Qualified。" },
    "993TC": { count: 5, note: "3.8 W/m-K mild adhesion，車規 Qualified。" },
    "X-23-8181": { count: 0, note: "6.3 W/m-K，Qualified，較高散熱需求。" },
    "X-23-8186": { count: 0, note: "7 W/m-K mild adhesion，NPI。" },
    "TC-CWP04": { count: 0, note: "25-45 W/m-K film type，R&D/roadmap。" },
    "Indalloy 90In/10Ag": { count: 1, note: "71 W/m-K，FCBGA metal TIM，需 chip BSM。" }
  },
  adhesive: {
    "SE-4450": { count: 74, note: "PTI 主流 adhesive/TIM，無接地需求優先。" },
    "X-43-5603-7AQ": { count: 9, note: "Ag filler epoxy，HS grounding 與散熱接地需求。" },
    "EA6900": { count: 1, note: "高 elongation，無 warpage constraint 或 stress relief。" },
    "TCX-02": { count: 0, note: "2026-2027 roadmap，big FCBGA balanced group。" }
  },
  substrate: {
    "E-700G(R) / GX-92 / SR7300G": { count: 50, note: "ABF SBT 標準高經驗搭配。" },
    "E-705G / GX-92 / SR7300G": { count: 44, note: "Low CTE core，PKG >=25mm 或 warpage 控制。" },
    "HL-832NSF(LCA) / GHPL-830NSF(LC) / AUS SR1": { count: 17, note: "BT SBT 小尺寸 low CTE core and PP。" },
    "E-705G / GL102F / SR7400": { count: 25, note: "Large PKG、12-20L、low Df ABF。" },
    "E-795G / GL103 or GL107 / SR-FK": { count: 3, note: "Ultra low CTE/DF，大尺寸高階 NPI。" }
  },
  heatsink: {
    "C1100 Ni plating": { count: 88, note: "Full lid、semi-lid、<=85x85 ring 的標準材料。" },
    "SUS304 / SUS430 Ni plating": { count: 1, note: ">85x85 ring/smart ring，結構支撐較佳。" },
    "AlSiC / Al diamond": { count: 0, note: "Roadmap，高導熱與低 CTE mismatch。" }
  },
  solderBall: {
    "SAC305": { count: 76, note: "標準與 balanced OBTCT/drop。" },
    "SAC305Ni": { count: 13, note: "OSP surface finish balanced option。" },
    "Cyclomax": { count: 11, note: "High OBTCT performance。" },
    "SAC105 / SAC1205Ni": { count: 0, note: "High drop performance，low Ag。" }
  }
};

const statusLabel = count => {
  if (count >= 20) return { text: "Strong PTI experience", cls: "strong" };
  if (count >= 5) return { text: "Medium PTI experience", cls: "medium" };
  return { text: "Limited / roadmap", cls: "limited" };
};

const n = id => {
  const value = Number(document.getElementById(id).value);
  return Number.isFinite(value) && value > 0 ? value : null;
};

const readInputs = () => ({
  pkgX: n("pkgX"),
  pkgY: n("pkgY"),
  dieX: n("dieX"),
  dieY: n("dieY"),
  thermalK: n("thermalK"),
  layers: n("layers"),
  heatSink: document.getElementById("heatSink").value,
  grounding: document.getElementById("grounding").checked,
  reliability: document.getElementById("reliability").value
});

const maxOf = (...values) => {
  const filtered = values.filter(v => v !== null);
  return filtered.length ? Math.max(...filtered) : null;
};

const chooseUnderfill = (input, mode) => {
  const pkg = maxOf(input.pkgX, input.pkgY);
  const die = maxOf(input.dieX, input.dieY);
  if (mode === "high" && input.reliability === "automotive") return pick("underfill", "U8410-302F", "High Tg 版本，適合 bump protection、wick ELK wafer 或特殊可靠度需求。");
  if ((pkg && pkg > 35) || (die && die > 15) || mode !== "risk") return pick("underfill", "U8410-302SNS8", "大尺寸 FCBGA 與大 die 優先，low modulus 與填充性較適合。");
  if (pkg && pkg <= 20) return pick("underfill", "U8410-73C", "小尺寸或細 gap 可參考既有小尺寸經驗。");
  return pick("underfill", "U8410-302", "標準 BOM，適合 PKG <=35mm、Die <=15mm 的保守選擇。");
};

const chooseTim = (input, mode) => {
  const k = input.thermalK || (mode === "risk" ? 1.9 : mode === "balanced" ? 3.8 : 6.3);
  if (mode === "risk" && k <= 2) return pick("tim", "SE-4450", "標準 1.9 W/m-K，PTI 使用最多，量產風險最低。");
  if (mode === "balanced" && k <= 4) return pick("tim", input.reliability === "automotive" ? "993TC" : "X-23-7772-4", "3.8 W/m-K 等級，兼顧較高散熱與既有 qualified/HVM 經驗。");
  if (k <= 5) return pick("tim", "993TC", "5 W/m-K 以下且需 mild adhesion 時可作為高階替代。");
  if (k <= 7) return pick("tim", mode === "high" ? "X-23-8186" : "X-23-8181", "6.3-7 W/m-K 等級，適合 high-performance/HPC thermal tier。");
  if (k <= 45) return pick("tim", "TC-CWP04", "Film type TIM，25-45 W/m-K roadmap，適合高散熱探索版。");
  return pick("tim", "Indalloy 90In/10Ag", "Metal TIM 約 71 W/m-K，但需 chip BSM 與製程條件確認。");
};

const chooseAdhesive = (input, mode) => {
  const pkg = maxOf(input.pkgX, input.pkgY);
  if (input.grounding) return pick("adhesive", "X-43-5603-7AQ", "Ag filler epoxy，符合 HS grounding / conductive adhesive 需求。");
  if (mode === "high" && pkg && pkg >= 55) return pick("adhesive", "TCX-02", "Big FCBGA roadmap balanced group，作為高性能探索版。");
  if (input.reliability === "warpage") return pick("adhesive", "X-43-5603-7AQ", "High stiffness group 較有利 warpage control，但需確認接地/應力風險。");
  if (mode === "balanced" && pkg && pkg >= 55) return pick("adhesive", "EA6900", "大尺寸且重視 stress relief 時，可用低模數高 elongation 方向評估。");
  return pick("adhesive", "SE-4450", "無接地需求時的 PTI 主流 adhesive/TIM 選擇。");
};

const chooseSubstrate = (input, mode) => {
  const pkg = maxOf(input.pkgX, input.pkgY);
  const layers = input.layers;
  if (mode === "high" && pkg && pkg > 55) return pick("substrate", "E-795G / GL103 or GL107 / SR-FK", "超大尺寸或 ultra low Df/CTE 需求，對應 roadmap/NPI 高階組合。");
  if ((layers && layers >= 12) || (pkg && pkg >= 55)) return pick("substrate", "E-705G / GL102F / SR7400", "12-20L 或大型 PKG，採 low CTE core + low Df ABF 控制 warpage 與訊號損耗。");
  if ((pkg && pkg < 20) && (!layers || layers <= 8)) return pick("substrate", "HL-832NSF(LCA) / GHPL-830NSF(LC) / AUS SR1", "小尺寸 BT SBT，low CTE core/PP 有既有案例支持。");
  if ((pkg && pkg >= 25) || input.reliability === "warpage" || mode === "balanced") return pick("substrate", "E-705G / GX-92 / SR7300G", "PKG >=25mm 或 warpage 考量，E-705G low CTE core 較穩健。");
  return pick("substrate", "E-700G(R) / GX-92 / SR7300G", "ABF SBT 標準組合，PTI 案例數高。");
};

const chooseHeatsink = (input, mode) => {
  const pkg = maxOf(input.pkgX, input.pkgY);
  if (input.heatSink === "none") return { category: "Heat Sink", name: "不需要", count: 0, reason: "客戶未要求 heat sink，僅保留 TIM/adhesive 評估。", note: "未套用 heat sink BOM。", status: statusLabel(0) };
  if (mode === "high" && input.thermalK && input.thermalK > 8) return pick("heatsink", "AlSiC / Al diamond", "高性能探索版可評估低 CTE mismatch 與高導熱 roadmap 材料。");
  if (input.heatSink === "ring" && pkg && pkg > 85) return pick("heatsink", "SUS304 / SUS430 Ni plating", ">85x85 stiffener/smart ring 選 SUS 系列，結構支撐較佳。");
  return pick("heatsink", "C1100 Ni plating", "Full lid、semi-lid 或一般 ring 的標準選擇，散熱與量產經驗佳。");
};

const chooseSolderBall = (input, mode) => {
  if (input.reliability === "drop") return pick("solderBall", "SAC105 / SAC1205Ni", "Low Ag 高延展性，偏向 drop performance。");
  if (input.reliability === "obtct" || mode === "high") return pick("solderBall", "Cyclomax", "High OBTCT performance，機械強度較高。");
  return pick("solderBall", "SAC305", "標準 balanced 選擇，PTI 案例最多。");
};

const pick = (category, name, reason) => {
  const info = ptiExperience[category][name] || { count: 0, note: "需工程確認。" };
  return {
    category: categoryName(category),
    name,
    count: info.count,
    reason,
    note: info.note,
    status: statusLabel(info.count)
  };
};

const categoryName = key => ({
  underfill: "Underfill",
  tim: "TIM",
  adhesive: "Adhesive",
  substrate: "Substrate Core / ABF / SR",
  heatsink: "Heat Sink",
  solderBall: "Solder Ball"
}[key]);

const buildVersions = input => [
  {
    title: "低風險版",
    subtitle: "優先選 PTI 案例數高、HVM/Qualified 的材料。",
    tone: "strong",
    materials: [
      chooseUnderfill(input, "risk"),
      chooseTim(input, "risk"),
      chooseAdhesive(input, "risk"),
      chooseSubstrate(input, "risk"),
      chooseHeatsink(input, "risk"),
      chooseSolderBall(input, "risk")
    ]
  },
  {
    title: "平衡版",
    subtitle: "在既有經驗內提高散熱、warpage 或可靠度餘裕。",
    tone: "medium",
    materials: [
      chooseUnderfill(input, "balanced"),
      chooseTim(input, "balanced"),
      chooseAdhesive(input, "balanced"),
      chooseSubstrate(input, "balanced"),
      chooseHeatsink(input, "balanced"),
      chooseSolderBall(input, "balanced")
    ]
  },
  {
    title: "高性能版",
    subtitle: "面向高散熱、大尺寸或新材料需求，需工程驗證。",
    tone: "limited",
    materials: [
      chooseUnderfill(input, "high"),
      chooseTim(input, "high"),
      chooseAdhesive(input, "high"),
      chooseSubstrate(input, "high"),
      chooseHeatsink(input, "high"),
      chooseSolderBall(input, "high")
    ]
  }
];

const missingFields = input => {
  const missing = [];
  if (!input.pkgX || !input.pkgY) missing.push("PKG size");
  if (!input.dieX || !input.dieY) missing.push("die size");
  if (input.heatSink === "unknown") missing.push("heat sink type");
  if (!input.thermalK) missing.push("TIM 導熱需求");
  if (!input.layers) missing.push("基板層數");
  return missing;
};

const render = input => {
  const versions = buildVersions(input);
  const missing = missingFields(input);
  document.getElementById("missingBox").textContent = missing.length
    ? `未提供：${missing.join("、")}。系統已用保守預設補足，正式報價前建議補齊。`
    : "";
  const pkg = input.pkgX && input.pkgY ? `${input.pkgX} x ${input.pkgY} mm` : "未提供";
  const die = input.dieX && input.dieY ? `${input.dieX} x ${input.dieY} mm` : "未提供";
  document.getElementById("caseSummary").textContent = `PKG ${pkg}，Die ${die}，TIM ${input.thermalK || "未提供"} W/m-K，Layer ${input.layers || "未提供"}。`;
  document.getElementById("versions").innerHTML = versions.map(versionTemplate).join("");
};

const versionTemplate = version => {
  const score = summarize(version.materials);
  return `
    <article class="version">
      <header>
        <div>
          <h3>${version.title}</h3>
          <p>${version.subtitle}</p>
        </div>
        <span class="badge ${version.tone}">${score}</span>
      </header>
      <div class="materials">
        ${version.materials.map(materialTemplate).join("")}
      </div>
    </article>
  `;
};

const materialTemplate = item => `
  <div class="material">
    <div class="material-title">
      <span>${item.category}</span>
      <span>${item.status.text}</span>
    </div>
    <p><strong>${item.name}</strong></p>
    <small>理由：${item.reason}<br>PTI：${item.count ? `${item.count} 筆/次案例參考。` : "需 NPI 或工程驗證。"}${item.note}</small>
  </div>
`;

const summarize = materials => {
  const total = materials.reduce((sum, item) => sum + item.count, 0);
  if (total >= 180) return "經驗高";
  if (total >= 70) return "經驗中";
  return "需驗證";
};

document.getElementById("designForm").addEventListener("submit", event => {
  event.preventDefault();
  render(readInputs());
});

document.getElementById("sampleBtn").addEventListener("click", () => {
  document.getElementById("pkgX").value = 55;
  document.getElementById("pkgY").value = 55;
  document.getElementById("dieX").value = 16;
  document.getElementById("dieY").value = 18;
  document.getElementById("thermalK").value = 3.8;
  document.getElementById("layers").value = 12;
  document.getElementById("heatSink").value = "full";
  document.getElementById("reliability").value = "warpage";
  document.getElementById("grounding").checked = false;
  render(readInputs());
});

document.getElementById("clearBtn").addEventListener("click", () => {
  document.getElementById("designForm").reset();
  render(readInputs());
});

document.getElementById("printBtn").addEventListener("click", () => window.print());

render(readInputs());
