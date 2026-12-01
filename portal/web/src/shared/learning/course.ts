export type Case = {
  id: string; title: string; setting: string; scene: string; question: string;
  feedback: string; verify: string; source: string; url: string;
};
export type Lesson = Case & {
  topics: string; idea: string; example: string; guided: string; portfolio: string;
};
export type Capstone = Case & { evidence: string; changed: string };

const controls = { source: "NIOSH · US guidance on controls", url: "https://www.cdc.gov/niosh/hierarchy-of-controls/about/" };
const permit = { source: "HSE · UK permit-to-work guidance", url: "https://www.hse.gov.uk/humanfactors/topics/ptw.htm" };
const chemical = { source: "HSE · UK exposure-control guidance", url: "https://www.hse.gov.uk/coshh/basics/" };
const fire = { source: "HSE · UK fire-safety guidance", url: "https://www.hse.gov.uk/fireandexplosion/fire-safety.htm" };
const environment = { source: "Tamil Nadu Pollution Control Board", url: "https://tnpcb.gov.in/" };
const iso = { source: "ISO management systems catalogue", url: "https://www.iso.org/sectors/management-services/systems" };

export const diagnostic: Case = {
  id: "wet-walkway", title: "The wet walkway", setting: "Factory · morning shift",
  scene: "I arrive at a factory during the morning shift. Water is collecting near a walkway. A temporary electrical cable crosses the wet area. A worker says it has been like this since yesterday. The supervisor says nobody has received a shock and maintenance will come after lunch.",
  question: "What would you do first, and why?",
  feedback: "Keep clear of the wet area. From a safe position, warn people away and alert the person responsible for the area immediately. If you proposed touching or moving the cable, walking through the water, or directing someone else to do so, revise that decision. Leave electrical isolation, testing and repair to an authorised, competent person.",
  verify: "The supervisor’s account tells you about the past. It cannot establish the cable’s condition now. Identify who will control access and who must confirm the area is safe before it reopens. Record the location, time, observation and responsible person.",
  source: "HSE · UK guidance on work near electricity", url: "https://www.hse.gov.uk/Electricity/nearelectric.htm"
};

export const lessons: Lesson[] = [
  {
    id: "foundations", title: "Hazards, exposure and risk", setting: "Construction",
    topics: "Energy, force, gravity, electricity, pressure, heat, dose, duration, units and uncertainty.",
    idea: "Start with a person and a route to harm. A hazard can cause harm. Exposure describes how a person comes into contact with it. Risk considers the possible harm and how likely it is under the actual conditions.",
    example: "A trolley passes a doorway six times an hour. Over a four-hour delivery window there are 24 passes. That count describes opportunities for an encounter. It does not tell you the chance of an injury on each pass.",
    guided: "A second doorway has half as many passes and twice as many people. List the observations you need before ranking the doorways.",
    scene: "A crane load crosses an otherwise quiet access road once each shift. A risk matrix gives the activity a low score because few people use the road.",
    question: "What could the score conceal, and what evidence would change your decision?",
    feedback: "Trace the load’s path and identify anyone who could be beneath it. Low foot traffic can coincide with a severe consequence. Look for a way to remove the crossing or separate people from it.",
    verify: "A reviewer should compare the planned route, actual access and a real shift handover. Explain the remaining uncertainty.",
    portfolio: "Walkdown note and hazard register. Record the task, person exposed, route to harm, control, owner and evidence to check.", ...controls
  },
  {
    id:"risk-design", title:"Risk assessment and safer design", setting:"Manufacturing",
    topics:"Hazard identification and risk assessment, job safety analysis, design review, what-if studies, hazard and operability studies, failure modes, bow ties, fault trees, event trees and layers of protection.",
    idea:"A barrier must work when needed. Two safeguards can fail together if they depend on the same sensor, person or power supply.",
    example:"A warning light and an automatic stop both use one level sensor. A failed sensor could leave the light off and the stop inactive. A barrier diagram should show the shared dependency.",
    guided:"Sketch the dependency and mark one assumption that needs a design specialist to verify.",
    scene:"A design review lists two alarms as independent protections. Both reach the same operator on the same display during a busy shutdown.",
    question:"Which claim would you challenge before accepting this design?",
    feedback:"Identify the shared display, operator and response time. Obtain the design basis and evidence that each credited layer is effective and independent. Escalate unresolved design assumptions to the competent specialist.",
    verify:"Record the dependency explicitly, identify the evidence owner and revisit the decision when that evidence arrives.",
    portfolio:"Job safety analysis and critical-control sheet. Map one job step, potential event, barriers, shared dependencies and a verification method.", ...controls
  },
  {
    id:"operations", title:"Construction, machinery and stored energy", setting:"Factory maintenance",
    topics:"Height work, temporary works, excavations, lifting, vehicle separation, machinery guards, electrical isolation, hydraulic and pneumatic energy, pressure systems and commissioning.",
    idea:"Equipment can store energy after motion stops. Gravity, pressure and electricity can each create a separate route to harm.",
    example:"A maintenance sheet says a conveyor is stopped. A raised section above the work area adds a gravity hazard. The supervisor needs the authorised isolation and restraint evidence for both sources.",
    guided:"On paper, separate the evidence for electrical isolation from the evidence for mechanical restraint.",
    scene:"A contractor presents a stopped-machine photo for maintenance on a raised assembly. The handover contains no evidence for the suspended part.",
    question:"What would you request before the maintenance decision?",
    feedback:"Identify each energy source and the affected work zone. Have the authorised team establish and verify the equipment-specific controls. A still photograph cannot prove the assembly is secure.",
    verify:"Identify who owns the isolation, the verification record and the controlled handback. Only qualified personnel perform these tasks.",
    portfolio:"Shift handover. List equipment, energy sources, control owner, outstanding evidence and acceptance conditions.", ...permit
  },
  {
    id:"permits",title:"Work permits and regulatory permissions",setting:"Construction shutdown",
    topics:"Hot work, confined space, excavation, lifting, height, electrical work and line breaking. Requester, issuer, performing supervisor, shared isolations, suspension, expiry, shift handover and closure.",
    idea:"A permit to work controls a defined job. A regulatory consent authorises specified site activities under stated conditions. Each document answers a different question.",
    example:"A site consent covers operations at the works. A contractor also needs the site’s job-specific authorisation for a proposed activity. The two records have different owners, scope and evidence.",
    guided:"Mark the job boundary, affected parties and handback owner on a fictional permit.",
    scene:"Two maintenance jobs share one isolation. The first crew finishes and requests release. The second crew’s permit is still open.",
    question:"How should the issuer decide whether the shared isolation can be released?",
    feedback:"Check all dependent permits and the people still exposed. Keep the shared protection under the site’s authorised isolation process while any dependent job still needs it.",
    verify:"Trace each permit revision, shift acceptance and physical verification to the authorised person. A digital signature alone cannot demonstrate field conditions.",
    portfolio:"Permit review and dependency diagram. Draw both jobs, their shared isolation, affected crews and handback evidence.", ...permit
  },
  {
    id:"process",title:"Chemical and process safety",setting:"Process plant",
    topics:"Inventories, safety data sheets, compatibility, containment, combustible dust, process diagrams, operating limits, alarms, trips, relief, mechanical integrity and management of change.",
    idea:"A change can introduce hazards outside the equipment being changed. Follow the material from receipt through use, maintenance, waste and emergency response.",
    example:"A site proposes a replacement cleaner. A similar trade name does not establish compatibility, exposure controls or waste handling. A change review assigns competent owners to verify those questions.",
    guided:"Write one question for the process engineer and one for the environmental reviewer.",
    scene:"A plant plans to trial a replacement solvent on the next shift. The previous chemical’s assessment is attached to the change request.",
    question:"What information must the review establish before a trial decision?",
    feedback:"Identify the actual material, exposure pathways, compatibility and the affected storage, fire protection and waste arrangements. An appropriate specialist must review the change and authorise the next stage.",
    verify:"Link the correct safety data sheet and dated review to the change. Identify the evidence that operators saw the approved revision.",
    portfolio:"Management-of-change review. Give the reason, affected systems, evidence, responsible reviewer and open decisions.", ...chemical
  },
  {
    id:"fire",title:"Fire protection and emergencies",setting:"Factory and contractor",
    topics:"Ignition and fuels, detection, alarms, compartmentation, active protection, evacuation, accountability, impairments, drills and recovery.",
    idea:"An impaired protection system changes the assumptions under which work was approved.",
    example:"A drill records that people reached an assembly point. If a contractor was absent from the roster, the attendance sheet cannot establish that everyone was accounted for.",
    guided:"Name two records the emergency coordinator could reconcile after the drill.",
    scene:"A contractor requests hot work while the fire detection zone serving the area is impaired. Yesterday’s permit refers to normal protection.",
    question:"What decision and escalation belong in the permit review?",
    feedback:"Escalate the impairment and hold the proposed work pending a fresh assessment by the authorised parties. Establish the affected area, available protections and the site’s impairment procedure.",
    verify:"Record the impairment owner, restoration test and who may reauthorise work. The exercise is a tabletop decision.",
    portfolio:"Fire impairment and contractor coordination note. Record affected protection, scope, decision owner, restoration evidence and communication.", ...fire
  },
  {
    id:"health",title:"Occupational health and human factors",setting:"Manufacturing",
    topics:"Silica, fumes, solvents, noise, vibration, heat, manual handling, ergonomics, fatigue, workload, sampling, calibration and confidential surveillance.",
    idea:"A measurement is meaningful only when you know whose exposure it represents, for which task, and for how long.",
    example:"In a fictional four-hour exercise, exposure is 8 units per cubic metre for one hour and 2 for three hours. The time-weighted value is (8 × 1 + 2 × 3) ÷ 4 = 3.5 units per cubic metre. This represents those four hours only.",
    guided:"Explain why a missing hour cannot automatically be recorded as zero.",
    scene:"A quiet shift was sampled. A temporary worker reports doing a different, dusty clean-up task after the sampler was removed.",
    question:"What does the sample establish, and what belongs in the next assessment?",
    feedback:"Separate the observed task and period from the unmeasured work. Ask a competent occupational hygienist to define representative exposure groups, sampling and control checks.",
    verify:"Keep named medical findings with the authorised health service. The learning record needs the task, sampling basis and controls.",
    portfolio:"Exposure assessment plan. Include task and duration, representative groups, sampling method, quality checks and confidentiality.", ...chemical
  },
  {
    id:"investigation",title:"Investigations and independent verification",setting:"Construction and logistics",
    topics:"High-potential near misses, observations and inferences, timelines, interviews, barrier analysis, inspections, audits, corrective action and effectiveness checks.",
    idea:"A visible repair is evidence that something changed. Effectiveness needs a separate check under the conditions that produced the event.",
    example:"A photograph shows a freshly marked pedestrian route. A follow-up walkdown during the delivery shift can show whether a reversing vehicle still crosses it.",
    guided:"Write a factual observation and a separate inference about the crossing.",
    scene:"An investigation closes after a toolbox talk. Its conclusion says a worker was careless. Deliveries and pedestrians still use the same blind corner.",
    question:"What evidence would justify reopening the action?",
    feedback:"Trace the timing, layout and work pressures. Compare the original exposure with the present route and examine whether the action addressed the cause.",
    verify:"Assign a second person to verify the control during comparable work. Record the test, result and next decision.",
    portfolio:"Near-miss report, timeline and effectiveness review. Distinguish observed facts, witness accounts, inferred causes and follow-up evidence.", ...controls
  },
  {
    id:"environment",title:"Treatment plants, pollution and biodiversity",setting:"Effluent treatment plant",
    topics:"Sewage and effluent treatment, pH, dissolved oxygen, biochemical and chemical oxygen demand, solids, discharge, water balance, sludge, air, soil, waste manifests, trees and greenbelts.",
    idea:"Follow the pollutant from source to pathway to receptor. Sewage treatment addresses domestic wastewater. Industrial effluent treatment depends on the industrial stream and its characteristics.",
    example:"A fictional stream at 60 cubic metres per day contains 100 milligrams per litre of a pollutant. Its load is 60 × 100 ÷ 1,000 = 6 kilograms per day. Check that the sample and flow represent the same period.",
    guided:"At the same flow, calculate the load at 50 milligrams per litre and write one assumption.",
    scene:"A monthly average looks acceptable. One sample is above a fictional daily consent condition. A resample the next morning is below it.",
    question:"How would you account for the original result and decide what to verify?",
    feedback:"Read the applicable consent’s parameter, outlet, units and averaging period. Preserve both samples and examine custody, calibration, flow and plant conditions. Follow the site’s authorised investigation and reporting process.",
    verify:"Reconcile influent, reuse, discharge and storage without double-counting recirculation. An independent review should address the original event and corrective effectiveness.",
    portfolio:"Treatment log, water balance and exceedance review. Include sampling point, flow, units and record quality. Also reconcile waste receipts and calculate tree survival using a defined planting cohort.", ...environment
  },
  {
    id:"standards",title:"Indian requirements, ISO systems and audits",setting:"Indian factory",
    topics:"Jurisdiction, commencement, state rules, consent conditions and editions. ISO 45001, 14001, 45002, 45003, 45004, 19011, 31000, 50001, 46001, 14064-1, 12100 and 7010.",
    idea:"Separate the management process from the site-specific legal requirement. Establish location, activity, equipment and the operative document before drawing a compliance conclusion.",
    example:"An environmental audit can trace a consent condition to a sampling method, original result, review and action. The numerical condition comes from the applicable instrument.",
    guided:"Create a blank register row for provision, jurisdiction, effective date, site applicability, owner and verification date.",
    scene:"A team copies a discharge limit from another factory and cites ISO 14001 as the source. The sites have different consents.",
    question:"What documents and evidence would make this finding defensible?",
    feedback:"Retrieve the site’s current consent and relevant official provisions. Check dates, units and conditions. Use the ISO catalogue for the management-system scope and current edition.",
    verify:"Record source, jurisdiction, revision and verification date. Have a competent reviewer resolve applicability before presenting a conclusion.",
    portfolio:"Legal register, renewal tracker, ISO audit finding and clause-to-evidence map. Record what was checked and what evidence is missing.", ...iso
  },
  {
    id:"esg",title:"ESG metrics and trustworthy records",setting:"Multi-site reporting",
    topics:"Environmental, social and governance reporting, leading and lagging indicators, boundaries, denominators, energy, greenhouse gases, water, waste, contractors and Indian business responsibility and sustainability reporting.",
    idea:"A reported number needs a boundary, a period, consistent units and a trace back to evidence.",
    example:"A fictional site planted 120 trees. At a defined review date, 90 of that cohort are alive. Survival is 90 ÷ 120 × 100 = 75%. Replacements belong to an identified cohort so the original result stays traceable.",
    guided:"Explain what changes if fifteen replacements are added to the live count.",
    scene:"Two sites both include the same contractor’s waste transfer in their annual totals. The dashboard shows an improvement after a reporting boundary changed.",
    question:"How would you investigate whether performance really improved?",
    feedback:"Trace the transfers to source records. Reconcile period, units and ownership, find duplicates and compare like-for-like boundaries. Document any restatement.",
    verify:"Ask another reviewer to reproduce the indicator from source data, including estimates and exclusions.",
    portfolio:"Trace an ESG indicator. Include numerator, denominator, source, boundary, calculation, reviewer and revision.",
    source:"Greenhouse Gas Protocol · Corporate Standard",url:"https://ghgprotocol.org/corporate-standard"
  },
  {
    id:"leadership",title:"Senior judgement and specialist decisions",setting:"Mixed industrial operations",
    topics:"Contractor selection, procurement, project reviews, integrity, ethical escalation, budgeting, consultation and specialist pathways in construction, manufacturing, process, energy, mining, logistics and environment.",
    idea:"A defensible recommendation states who is exposed, what decision is needed now, what still needs engineering review and how the owner will verify the result.",
    example:"An inspection backlog contains a cosmetic defect and an overdue safety-critical review. A manager needs the credible harm, affected work and uncertainty for each to choose priorities.",
    guided:"Draft a two-sentence brief for a plant head and a separate explanation for the affected crew.",
    scene:"Two contractors share a work area during a shutdown. Production asks you to accept one contractor’s assurance on behalf of both.",
    question:"What would you decide now, and what needs competent independent review?",
    feedback:"Identify the shared interfaces and who can authorise work for each party. Escalate unresolved exposure and ownership. Make a specific management recommendation with an owner and time for verification.",
    verify:"Ask a reviewer to challenge your strongest assumption. Record which new fact would change the decision.",
    portfolio:"One-page management brief and worker toolbox talk. State the decision, reason, outstanding specialist question and verification owner.", ...permit
  }
];

export const capstones: Capstone[] = [
  {id:"cap-construction",title:"Two permits at shift change",setting:"Construction capstone",
    scene:"Two crews are handing over a lift and a maintenance permit. One entry in the shared isolation register has no receiving signature.",
    question:"Give the incoming supervisor your first decision and reasoning.",
    evidence:"The outgoing crew signed its handback. The maintenance crew is still in the affected area.",
    changed:"The incoming supervisor has a digital approval from the previous shift, and the planned exclusion area has changed.",
    feedback:"Reconcile the active jobs, exposed people and shared protection before an authorised person accepts handover.",verify:"Name the evidence owner for both crews and how the current area and revision will be confirmed.", ...permit},
  {id:"cap-manufacturing",title:"A chemical change during an impairment",setting:"Manufacturing capstone",
    scene:"A production trial introduces a new cleaner. The change pack references the previous cleaner. Maintenance reports that one fire-protection zone is impaired.",
    question:"What immediate decision would you give the plant head, and why?",
    evidence:"The supplier’s updated safety data sheet has arrived. The stores and waste teams were left out of the review.",
    changed:"A contractor requests hot work in the affected area before the trial and restoration checks are complete.",
    feedback:"Bring the material change, impairment and contractor activity into a coordinated specialist review.",verify:"Identify the checks that establish protection, the responsible authorisers and the evidence needed to revisit the trial.", ...fire},
  {id:"cap-effluent",title:"An exceedance in the ESG return",setting:"Environmental capstone",
    scene:"One daily outlet sample exceeds a fictional site consent condition. The monthly dashboard is green. A contractor collected the sample.",
    question:"What would you preserve and what decision can you make on the evidence available?",
    evidence:"The contractor can supply the custody record. The device calibration record for that day has not yet been located.",
    changed:"A passing resample arrives while the annual ESG summary is awaiting approval.",
    feedback:"Keep both results and their provenance, evaluate the actual consent condition, and flag uncertainty in the report.",verify:"Identify the decision owner, applicable reporting obligations and independent evidence of an effective correction.", ...environment}
];

export const course: Case[] = [diagnostic, ...lessons, ...capstones];
