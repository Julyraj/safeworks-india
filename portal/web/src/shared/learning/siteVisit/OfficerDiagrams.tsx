import { useId, useState } from "react";
import "./officerDiagrams.css";

type TankCondition = "original" | "inflow" | "fan-stop";
type SampleRecord = "hatch" | "both" | "repeat";

const tankConditions: Record<TankCondition, { label: string; observation: string }> = {
  original: {
    label: "Original line-up",
    observation: "The log shows the side inlet isolated and the fan running. A partition partly screens the side recess from the main chamber.",
  },
  inflow: {
    label: "A side inlet starts flowing",
    observation: "At 09:10 a side inlet starts flowing. The new stream can change what is in the tank and how it mixes around the partition. The isolation record needs investigation.",
  },
  "fan-stop": {
    label: "The ventilation fan stops",
    observation: "At 09:10 the fan stops. The previous airflow pattern can change, including in the recess behind the partition. The cause and the atmospheric conditions need reassessment.",
  },
};

const samples: Record<SampleRecord, string> = {
  hatch: "09:00 · hatch only",
  both: "09:00 · hatch and recess",
  repeat: "09:20 · hatch and recess",
};

function sampleEvidence(condition: TankCondition, sample: SampleRecord) {
  const changed = condition !== "original";
  if (sample === "hatch") {
    return changed
      ? "Only the hatch has an instrument record. It predates the change at 09:10, and there is no measurement for the side recess."
      : "Only the hatch has an instrument record. The recess may mix differently across the partition. Its conditions remain unknown.";
  }
  if (sample === "both" && changed) {
    return "Both locations have an instrument record, but both observations were made before the change. The records belong to the earlier conditions.";
  }
  if (sample === "repeat" && changed) {
    return "Both locations were sampled after the change. The record now covers those places at 09:20. Check which gases the instrument could detect, response time and continuing conditions. The permit issuer must resolve the change.";
  }
  return "The record covers two places at one time. Check which gases the instrument could detect, its response time and the possible conditions elsewhere along the work route.";
}

function TankDiagram() {
  const id = `tank-${useId().replace(/:/g, "")}`;
  const [condition, setCondition] = useState<TankCondition>("original");
  const [sample, setSample] = useState<SampleRecord>("hatch");
  const recessLogged = sample !== "hatch";
  const description = `Cross-section of a tank with a roof hatch above A and a recess around a partition at B. ${tankConditions[condition].observation} ${sampleEvidence(condition, sample)}`;
  return <figure className="officer-diagram" aria-labelledby={`${id}-heading`}>
    <figcaption><h4 id={`${id}-heading`}>What does this tank record cover?</h4>
      <p>[TRAINING DATA] Nobody is inside. Compare a change in the tank with the time and place of the available samples.</p>
    </figcaption>
    <div className="officer-dg-controls">
      <label htmlFor={`${id}-condition`}>Tank condition
        <select id={`${id}-condition`} value={condition} onChange={e => setCondition(e.target.value as TankCondition)}>
          {Object.entries(tankConditions).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}
        </select>
      </label>
      <label htmlFor={`${id}-record`}>Available sampling record
        <select id={`${id}-record`} value={sample} onChange={e => setSample(e.target.value as SampleRecord)}>
          {Object.entries(samples).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </div>
    <div className="officer-dg-display">
      <svg viewBox="0 0 276 183" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`} focusable="false">
        <title id={`${id}-title`}>Sampling locations at the hatch and behind the partition</title>
        <desc id={`${id}-desc`}>{description}</desc>
        <path className="officer-dg-vessel" d="M99 44H44V86H18v11h26v58h216V83h-24V44H116" />
        <path className="officer-dg-edge" d="M98 44v-7m18 7v-7M172 45v65" />
        <text x="93" y="24" textAnchor="middle">Hatch</text>
        <text x="192" y="24" textAnchor="middle">Fan duct</text>
        <path className="officer-dg-duct" d="M151 16v54h-13" />
        <text x="9" y="74">Inlet</text>
        {condition === "inflow" ? <>
          <path className="officer-dg-possible" d="M20 91c42 0 69-3 88 17s32 26 61 26" />
          <path className="officer-dg-flow-tip" d="m162 129 7 5-7 5" />
        </> : <path className="officer-dg-edge" d="m25 85 11 12m0-12-11 12" />}
        {condition === "fan-stop" ? <path className="officer-dg-alert" d="m143 34 15 15m0-15-15 15" /> : <>
          <path className="officer-dg-possible" d="M137 70c-23 2-24 28-13 43" />
          <path className="officer-dg-flow-tip" d="m117 110 7 3 0-8" />
        </>}
        <circle className="officer-dg-point recorded" cx="107" cy="62" r="7" />
        <text x="88" y="67">A</text>
        <circle className={`officer-dg-point ${recessLogged ? "recorded" : "unrecorded"}`} cx="224" cy="118" r="7" />
        <text x="237" y="123">B</text>
        <text x="178" y="71">Partition</text>
        <path className="officer-dg-leader" d="m186 75-12 9" />
        <text x="221" y="174" textAnchor="middle">Side recess</text>
      </svg>
      <div className="officer-dg-notes">
        <p>{tankConditions[condition].observation}</p>
        <p>A is just inside the hatch. B is in the side recess. Filled circles mark recorded locations. Dashed arrows show possible movement. Gas concentrations remain unknown.</p>
      </div>
    </div>
    <p className="officer-dg-result" role="status" aria-live="polite">{sampleEvidence(condition, sample)}</p>
    <details><summary>What an authorised team still needs</summary>
      <p>Report the change from outside and hold the entry decision. The authorised team must review isolation, the sampling and monitoring plan, ventilation, the attendant and the rescue arrangements under the site permit. Every setting here is a simulation.</p>
      <a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1910/1910.146AppB" target="_blank" rel="noreferrer">US Occupational Safety and Health Administration guidance on atmospheric testing</a>
    </details>
  </figure>;
}

function SlingDiagram() {
  const id = `sling-${useId().replace(/:/g, "")}`;
  const [angle, setAngle] = useState(30);
  const weight = 10;
  const radians = angle * Math.PI / 180;
  const tension = weight / (2 * Math.cos(radians));
  const centreX = 137, halfSpan = 61, loadY = 150;
  const hookY = loadY - halfSpan / Math.tan(radians);
  const arcRadius = 24;
  const arcX = centreX + arcRadius * Math.sin(radians);
  const arcY = hookY + arcRadius * Math.cos(radians);
  const result = `At ${angle}° from vertical, each leg carries ${tension.toFixed(2)} kN of tension. Each leg supplies 5.00 kN of upward force.`;
  return <figure className="officer-diagram" aria-labelledby={`${id}-heading`}>
    <figcaption><h4 id={`${id}-heading`}>How sling angle changes leg tension</h4>
      <p>[TRAINING DATA] A level load weighs 10 kilonewtons (kN). Its centre of gravity sits halfway between two equal-height lifting points. Two identical legs support it at rest.</p>
    </figcaption>
    <div className="officer-dg-controls">
      <label htmlFor={`${id}-angle`}>Angle of each leg from vertical
        <select id={`${id}-angle`} value={angle} onChange={e => setAngle(Number(e.target.value))}>
          {[30, 35, 40, 45, 50, 55, 60].map(value => <option key={value} value={value}>{value}° from vertical</option>)}
        </select>
      </label>
    </div>
    <div className="officer-dg-display">
      <svg viewBox="0 0 274 204" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`} focusable="false">
        <title id={`${id}-title`}>{`Two sling legs at ${angle} degrees from vertical`}</title>
        <desc id={`${id}-desc`}>{`The top point is above the centre of gravity. A dashed vertical axis and the right sling leg bound the shaded angle. The two attachment points stay fixed. ${result}`}</desc>
        <path className="officer-dg-axis" d={`M${centreX} 15V172`} />
        <text x="151" y="23">Vertical axis</text>
        <path className="officer-dg-angle" d={`M${centreX} ${hookY}v${arcRadius}A${arcRadius} ${arcRadius} 0 0 0 ${arcX} ${arcY}Z`} />
        <path className="officer-dg-edge sling" d={`M${centreX - halfSpan} ${loadY} L${centreX} ${hookY} L${centreX + halfSpan} ${loadY}`} />
        <circle className="officer-dg-pin" cx={centreX} cy={hookY} r="4" />
        <text x="43" y={hookY + 3}>Hook</text>
        <path className="officer-dg-leader" d={`M82 ${hookY} H128`} />
        <rect className="officer-dg-load" x="49" y={loadY} width="176" height="23" rx="3" />
        <circle className="officer-dg-pin" cx={centreX - halfSpan} cy={loadY} r="4" />
        <circle className="officer-dg-pin" cx={centreX + halfSpan} cy={loadY} r="4" />
        <circle className="officer-dg-pin" cx={centreX} cy="162" r="3" />
        <path className="officer-dg-weight" d={`M${centreX} 166v26m-5-6 5 6 5-6`} />
        <text x="151" y="193">Weight 10 kN</text>
      </svg>
      <div className="officer-dg-notes"><p>The shaded angle runs from the dashed vertical line to one sling leg. The weight and lifting points stay fixed as the hook height changes.</p>
        <p>A wider angle from vertical leaves a smaller share of each leg’s tension acting upwards. The tension has to rise to support the same weight.</p>
      </div>
    </div>
    <p className="officer-dg-result" role="status" aria-live="polite">{result}</p>
    <details><summary>Check the calculation and its limits</summary>
      <p>Each leg’s upward component is its tension multiplied by the cosine of the angle from vertical. In balance, those two upward components add to the load’s weight.</p>
      <p className="officer-dg-calculation">Tension per leg = 10 kN ÷ (2 × cos {angle}°) = {tension.toFixed(2)} kN.</p>
      <p>This exercise assumes equal load sharing and ignores sling weight, movement and shock. A qualified lift planner must verify the actual load, its centre of gravity, tagged accessories, configuration, crane radius and manufacturer’s load charts before authorising a lift.</p>
      <a href="https://www.osha.gov/safe-sling-use/wire" target="_blank" rel="noreferrer">US Occupational Safety and Health Administration guidance on wire-rope sling selection</a>
    </details>
  </figure>;
}

const roofStates = {
  visible: {
    label: "Skylight visible in daylight",
    feature: "Fragile skylight",
    evidence: "The translucent sheet is visible. Its appearance gives no evidence that it can support a person. Flag its position before anyone proposes access.",
  },
  painted: {
    label: "Roof has been repainted",
    feature: "Outline from earlier plan",
    evidence: "The newly painted sheet blends into the roof. The dashed outline comes from the earlier drawing. A competent person must identify the fragile area and review the access plan.",
  },
  removed: {
    label: "Skylight panel removed",
    feature: "Open roof void",
    evidence: "Removing the sheet creates an opening above the occupied building. Report both the opening and the exposure below. The access and work arrangements require review.",
  },
};

function RoofDiagram() {
  const id = `roof-${useId().replace(/:/g, "")}`;
  const [state, setState] = useState<keyof typeof roofStates>("visible");
  const roof = roofStates[state];
  return <details className="officer-dg-supplement"><summary>Explore a fragile roof and skylight</summary>
    <figure className="officer-diagram" aria-labelledby={`${id}-heading`}>
      <figcaption><h4 id={`${id}-heading`}>From the roof hatch to the solar array</h4>
        <p>[TRAINING DATA] An earlier roof plan puts a skylight between the access hatch and a solar array. The visit is being planned from the ground.</p>
      </figcaption>
      <div className="officer-dg-controls"><label htmlFor={`${id}-state`}>Roof condition
        <select id={`${id}-state`} value={state} onChange={e => setState(e.target.value as keyof typeof roofStates)}>
          {Object.entries(roofStates).map(([value, option]) => <option key={value} value={value}>{option.label}</option>)}
        </select>
      </label></div>
      <div className="officer-dg-display">
        <svg viewBox="0 0 276 154" role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} focusable="false">
          <title id={`${id}-title`}>Roof plan with a skylight in the proposed access line</title>
          <desc id={`${id}-description`}>{`The hatch is on the left and the solar array on the right. The proposed line stops before the central skylight. ${roof.evidence}`}</desc>
          <defs><pattern id={`${id}-hatch`} width="7" height="7" patternUnits="userSpaceOnUse">
            <rect className="officer-dg-hole-bg" width="7" height="7" />
            <path className="officer-dg-hole-stroke" d="M-2 2 2-2 M0 7 7 0 M5 9 9 5" />
          </pattern></defs>
          <rect className="officer-dg-vessel" x="8" y="32" width="260" height="94" rx="3" />
          <path className="officer-dg-roof-sheet" d="M66 34v90m29-90v90m36-90v90m44-90v90m23-90v90" />
          <rect className="officer-dg-load" x="22" y="69" width="38" height="30" rx="2" />
          <path className="officer-dg-leader" d="M40 24v38M220 24v25" />
          <text x="12" y="19">Access hatch</text><text x="261" y="19" textAnchor="end">Solar array</text>
          <path className="officer-dg-axis" d="M63 85h32" /><path className="officer-dg-edge" d="M95 78v14" />
          <rect x="106" y="62" width="55" height="47" className={`officer-dg-skylight ${state}`} fill={state === "removed" ? `url(#${id}-hatch)` : undefined} />
          {state === "visible" && <path className="officer-dg-glazing" d="m112 90 20-24m-12 36 27-32m-5 32 13-16" />}
          <rect className="officer-dg-load" x="203" y="54" width="48" height="52" />
          <path className="officer-dg-leader" d="M227 54v52m-24-35h48m-48 17h48" />
          <path className="officer-dg-leader" d="M133 111v23" />
          <text x="136" y="149" textAnchor="middle">{roof.feature}</text>
        </svg>
        <p>Ground-level alternatives and the competent person’s assessment come before assigning roof access. The drawing records a possible route for discussion.</p>
      </div>
      <p className="officer-dg-result" role="status" aria-live="polite">{roof.evidence}</p>
      <a href="https://www.hse.gov.uk/construction/safetytopics/fragile.htm" target="_blank" rel="noreferrer">UK Health and Safety Executive guidance on fragile surfaces</a>
    </figure>
  </details>;
}

type ProcessStep = [unit: string, purpose: string];

const sewageWater: ProcessStep[] = [
  ["Domestic sewage inlet", "The inlet register identifies this sewage stream."],
  ["Screening and grit removal", "Separate coarse objects and grit from the water."],
  ["Primary settling", "Some suspended solids settle out as sludge."],
  ["Aeration and final settling", "Microorganisms break down biodegradable material. Settling separates the biological solids."],
  ["Disinfection and treated outlet", "The plant record links the outlet sample to its point and time."],
];
const industrialWater: ProcessStep[] = [
  ["Specified industrial inlet", "Identify the process stream covered by the plant design."],
  ["Equalisation", "A tank evens out changes in the incoming flow and composition."],
  ["Mixing and primary settling", "In this plant, treatment forms larger particles that settle in a clarifier."],
  ["Aeration and final settling", "The biological stage treats the biodegradable fraction. Another clarifier separates solids."],
  ["Treated outlet", "Match the sample identifier and date to the monitoring point in this site’s consent."],
];
const sewageSludge: ProcessStep[] = [
  ["Primary and final settling", "Primary sludge and excess biological sludge leave the water stream. Some biological solids return to aeration."],
  ["Sludge treatment", "The plant stabilises the collected solids."],
  ["Dewatering", "Removing water reduces the material’s volume."],
  ["Approved destination", "Compare the dispatch quantity with the receipt from the approved receiving facility."],
];
const industrialSludge: ProcessStep[] = [
  ["Clarifiers", "Track each industrial sludge stream to its source and classification."],
  ["Dewatering", "The authorised plant team records the separated solids."],
  ["Identified storage", "Check that the waste description, batch and recorded quantity agree."],
  ["Authorised receiver", "Match dispatch, the required transport documents and receiver acknowledgement to the same waste stream."],
];

function TreatmentDetails({ sewage }: { sewage: boolean }) {
  const id = `train-${useId().replace(/:/g, "")}`;
  const [stream, setStream] = useState("water");
  const water = stream === "water";
  const process = sewage ? "sewage" : "industrial effluent";
  const steps = sewage ? (water ? sewageWater : sewageSludge) : (water ? industrialWater : industrialSludge);
  const result = water
    ? "Verification follows the water. Match the sampling point, result, flow records and destination to the site’s consent. Check which of these outlets it authorises."
    : "Verification follows the solids. Match the sludge records to the site’s approved destination and actual receipt. An outlet-water result provides no evidence of where that sludge went.";
  return <details className="officer-dg-supplement"><summary>Trace the {process} treatment stages</summary>
    <figure className="officer-diagram" aria-labelledby={`${id}-heading`}>
      <figcaption><h4 id={`${id}-heading`}>One {process} treatment train</h4>
        <p>{sewage
          ? "[TRAINING DATA] This fictional plant uses an activated-sludge system to treat domestic sewage. Other sewage plants can use different units."
          : "[TRAINING DATA] This fictional plant receives a specified industrial stream containing suspended and biodegradable material. Its process stages follow the stream characteristics and design."}</p>
      </figcaption>
      <div className="officer-dg-controls"><label htmlFor={`${id}-stream`}>Which stream are you verifying?
        <select id={`${id}-stream`} value={stream} onChange={e => setStream(e.target.value)}>
          <option value="water">Treated water</option><option value="solids">Separated sludge</option>
        </select>
      </label></div>
      <ol className="officer-dg-process" aria-label={`${process} ${water ? "water" : "sludge"} process in flow order`}>
        {steps.map(([unit, purpose]) => <li key={unit}><strong>{unit}</strong><span>{purpose}</span></li>)}
      </ol>
      {water && <div className="officer-dg-outlets" role="group" aria-label="Two possible consented water destinations">
        <span>Permitted reuse</span><span>Permitted discharge</span>
      </div>}
      <p className="officer-dg-result" role="status" aria-live="polite">{result}</p>
      {sewage
        ? <a href="https://www.mohua.gov.in/upload/uploadfiles/files/CMWSSB_Chennai_PPT_0.pdf#page=47" target="_blank" rel="noreferrer">Chennai Metropolitan Water Supply and Sewerage Board example, activated-sludge flow diagram</a>
        : <a href="https://cpcb.nic.in/uploads/hwmd/49c_SOP%2049_November_2022.pdf#page=4" target="_blank" rel="noreferrer">Central Pollution Control Board, example industrial treatment flow in Figure 1</a>}
    </figure>
  </details>;
}

export function OfficerDiagram({ topic }: { topic: string }) {
  if (topic === "gas-test") return <TankDiagram />;
  if (topic === "sling" || topic === "math-lifting" || topic === "fall-lift-maths") return <SlingDiagram />;
  if (topic === "height") return <RoofDiagram />;
  if (topic === "stp" || topic === "etp") return <TreatmentDetails key={topic} sewage={topic === "stp"} />;
  return null;
}
