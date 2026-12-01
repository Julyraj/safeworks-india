// Cross-industry environmental records. IDs are stable for site checklists and task links.
CHECKLISTS4.push(
  {id:"cl-stp-log", t:"STP shift log and treated-water reuse", cat:"Environment", items:[
    "Record the plant ID, shift, inlet, treated, reused and discharged volumes in cubic metres. Identify the meters and outlets.",
    "Record downtime, abnormal observations and wet sludge removed. Keep the log and disposal reference together.",
    "Match each outlet sample to its date, sampling point, result unit and site consent condition.",
    "Record the corrective-action reference for deviations and the independent reviewer's decision."
  ]},
  {id:"cl-etp-log", t:"ETP shift log and industrial effluent evidence", cat:"Environment", items:[
    "Identify the treatment train, production stream, shift, inlet meter and discharge or reuse point.",
    "Record inlet, treated, reused and discharged volumes. Explain material changes and interruptions.",
    "Link the laboratory report, sample ID, parameter, result, unit and applicable consent condition.",
    "Trace ETP sludge to its documented storage or receiving facility and link follow-up observations."
  ]},
  {id:"cl-env-sampling", t:"Water, soil and chemical pollution monitoring", cat:"Environment", items:[
    "Identify the sample point, medium, date, sampler and laboratory or field instrument reference.",
    "Copy the parameter, result qualifier, value and unit from the source. Preserve below-reporting-limit results.",
    "Identify the applicable consent or approved specification and compare only like units and measurement bases.",
    "Log exceedances and releases, attach evidence and track corrective action through verification."
  ]},
  {id:"cl-greenbelt", t:"Tagged tree and greenbelt inventory", cat:"Environment", items:[
    "Assign a persistent tag to each tree. Record its species, location, condition and latest inspection date.",
    "Record planting, maintenance, death, replacement or removal against the same tag. Give a replacement tree its own tag.",
    "Record the authority decision and permission reference where applicable, with any replacement commitments.",
    "Review survival and outstanding care against the site's approved plan and schedule the next inspection."
  ]},
  {id:"cl-env-approvals", t:"Environmental approvals, conditions and renewals", cat:"Environment", items:[
    "Identify the facility, issuing authority, approval number, covered activity and responsible owner.",
    "Record the application or issue status from documentary evidence, including the issue or receipt and expiry dates.",
    "Enter each review or renewal date from the applicable approval, with a link to the condition and supporting report.",
    "Keep the authority receipt or issued order with the internal review record. Review outstanding actions."
  ]},
  {id:"cl-esg-evidence", t:"ESG indicator evidence and period reconciliation", cat:"Environment", items:[
    "Record the reporting dates, organisational boundary, data owner and indicator definition.",
    "Reconcile water, electricity, emissions and waste to source records. Document the method and any estimation or factor.",
    "Record the unit and source for workforce hours, grievances, training and governance findings.",
    "Keep explicit zeroes separate from missing records. Review corrections and overlapping boundaries before combining figures."
  ]},
  {id:"cl-release-review", t:"Chemical storage, spill evidence and follow-up", cat:"Environment", items:[
    "Match product, storage location, inventory quantity and units to the current controlled safety data sheet.",
    "Record the inspection of segregation and secondary containment against the approved site procedure.",
    "For a release, record the substance, affected area or environmental medium, observed impact and response log.",
    "Link the observation, assigned corrective action, permit if used, and independent verification."
  ]},
  {id:"cl-fire-impairment", t:"Fire protection impairment and restoration register", cat:"Fire", items:[
    "Identify the affected asset, area, impairment period and responsible person.",
    "Record the site-authorised controls, notifications and linked work permit under the approved fire plan.",
    "Record restoration evidence, independent review and the next inspection date.",
    "For a drill, retain attendance, accountability results, findings and corrective-action references."
  ]}
);

const ENVIRONMENT_PACKS = [
  ["water","wat-stp-logs","STP shift records and reuse",["water"],["cl-stp-log","cl-env-sampling"],["air-water","ep-act"],[]],
  ["water","wat-etp-logs","ETP operations and outlet monitoring",["water","chemicals"],["cl-etp-log","cl-env-sampling"],["air-water","ep-act"],[]],
  ["water","wat-env-maint","STP and ETP maintenance permits",["ptw","water"],["cl-stp-log","cl-etp-log"],["air-water"],["STP / ETP maintenance","Confined space entry","Energy isolation / LOTO","Line breaking / vessel opening"]],
  ["chemical","chem-release-log","Chemical stock, SDS and pollution releases",["chemicals","ptw"],["cl-release-review","cl-env-sampling"],["msihc","ep-act"],["Chemical transfer","Line breaking / vessel opening"]],
  ["chemical","chem-fire-review","Fire system impairment and restoration",["firesys","fire","ptw"],["cl-fire-impairment","cl-firesys"],["fire-systems"],["Fire protection impairment","Hot work"]],
  ["corporate","corp-greenbelt","Company trees and greenbelt inventory",["esg"],["cl-greenbelt"],["eia-2006","iso-14001"],[]],
  ["corporate","corp-env-approvals","Environmental consents and renewal tracking",["esg","water"],["cl-env-approvals"],["air-water","ep-act","eia-2006"],[]],
  ["corporate","corp-esg-data","Environmental, social and governance evidence",["esg","ghg"],["cl-esg-evidence","cl-ghg"],["brsr","iso-14001"],[]],
  ["corporate","corp-env-monitor","Water, chemical, air and noise monitoring records",["water","chemicals"],["cl-env-sampling","cl-environment"],["air-water","noise-rules"],[]]
];
for (const [industry, id, t, procs, cks, regs, permits] of ENVIRONMENT_PACKS) {
  const profile = INDUSTRIES.find(item => item.id === industry);
  profile.tasks.push({id, t, procs, cks, regs, permits, talks: []});
  for (const checklist of cks) if (!profile.cks.includes(checklist)) profile.cks.push(checklist);
}
