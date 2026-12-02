import type { Rule } from "./rules";

const checked = "2 December 2026";
const ntpc = {
  authority: "NTPC Safety Rules for construction contractors. Company specification.",
  edition: "Published NTPC contractor safety rules, Section 2",
  url: "https://ntpctender.ntpc.co.in/Heading/NTPC_Safety_Rules.pdf"
};
const central = {
  authority: "Ministry of Labour and Employment, Occupational Safety, Health and Working Conditions (Central) Rules. Indian regulation.",
  edition: "G.S.R. 345(E) of 8 May 2026, effective on Gazette publication",
  url: "https://www.goa.gov.in/wp-content/uploads/2026/10/The-Occupational-Safety-Health-and-Working-Conditions-Central-Rules-2026.pdf"
};
const code = {
  authority: "Occupational Safety, Health and Working Conditions Code. Indian statute.",
  edition: "Act 37 of 2020, in force from 21 November 2025",
  url: "https://labour.maharashtra.gov.in/sites/default/files/2026-04/the-occupational-safety-health-and-working-conditions-code-2020.pdf"
};
const fire = {
  authority: "Bureau of Indian Standards, National Building Construction Standards, Part F, Fire and Life Safety. Building standard.",
  edition: "SP 7:2026, established 30 April 2026",
  url: "https://dfes.goa.gov.in/wp-content/uploads/2026/05/sp7_2026_nbcs-212-1480.pdf"
};

export const officerRules: Rule[] = [
  {
    id: "height-ladder", title: "How should an access ladder meet the landing?", status: "Verified example",
    value: "The NTPC contractor example requires the ladder to project at least 1 m beyond the highest point being reached, with an upright continuing as a handhold.",
    scope: "Indian construction contractor specification, for ladders used to access another level. A stepladder or tower ladder needs its own setup.",
    method: "Check the intended task from a safe viewpoint. The supervisor compares footing, securing, rated load, landing protection and ladder angle with the approved method and manufacturer instructions.",
    ...ntpc, provision: "Ladders, clauses (n)–(p), PDF page 49 in the BHEL-hosted contract copy.", checked,
    url: "https://bhel.com/sites/default/files/ntpc-safety-rule-1590145991.pdf#page=49",
    obtain: "Get the specific ladder model, instructions and the site's access plan. The projection alone cannot establish stability or suitability."
  },
  {
    id: "height-opening", title: "What protects someone at an uncovered floor opening?", status: "Verified example",
    value: "Where a person could fall through an opening, the NTPC rule calls for covering or fencing it. This clause sets no minimum fall distance.",
    scope: "Indian construction contractor example. An uncovered pit with projecting steel can seriously injure a worker approaching at ground level.",
    method: "The competent person checks the cover's load rating and fixing, or physical guarding that prevents access to the edge. A painted outline cannot carry a load or stop a foot.",
    ...ntpc, provision: "Clause 1.12(f), protection against falls of persons.", checked,
    obtain: "Obtain the opening location and dimensions, foreseeable foot or vehicle loads and approved cover or barrier detail. Verify the installed protection before reopening the route."
  },
  {
    id: "height-clearance", title: "How much arrest clearance and rescue provision does this system need?", status: "Site-specific review",
    value: "Use the clearance diagram and rescue instructions for the actual model and anchor arrangement. A single lanyard length cannot answer either question.",
    scope: "Manufacturer example for the listed 3M DBI-SALA energy-absorbing lanyards. Applicability follows the equipment model, configuration and instructions supplied at the site.",
    method: "A competent planner checks anchor and harness attachment levels, allowed free fall, deployment, worker geometry, swing path, obstacles and model margin. Record how the trained team can reach and recover a suspended worker.",
    authority: "3M DBI-SALA Energy Absorbing Lanyards, manufacturer user instructions.",
    provision: "Instruction 5908119, safety information and sections on rescue plan, swing falls and fall clearance.", edition: "Instruction 5908119, check the revision supplied with the actual product", checked,
    url: "https://multimedia.3m.com/mws/media/2239960O/3m-dbi-sala-energy-absorbing-lanyards-user-instructions.pdf",
    obtain: "Get the model label, matching clearance chart, measured geometry, rescue plan and evidence of rescue capability. Trainees review a drawing from safety."
  },
  {
    id: "scaffold-load", title: "What can be placed on this platform?", status: "Site-specific review",
    value: "Use the handed-over platform's specified duty, load distribution and configuration. A green tag alone supplies no load calculation.",
    scope: "Indian construction project example. Tubular scaffolds, system scaffolds, mobile towers and suspended platforms have different design and manufacturer conditions.",
    method: "The responsible scaffold person checks the approved loading against workers, tools, materials, loading bays and any lifting attachments. An alteration needs a fresh assessment and recorded release.",
    authority: "Bharat Heavy Electricals Limited, contractor specification. Project scaffold requirements.",
    provision: "Scaffolds, items (ix)–(xii) on maximum design load, bracing, supports and stability, page 125.", edition: "BHEL boundary-wall work, published contract specification", checked,
    url: "https://www.bhel.com/sites/default/files/Boundry%20wall%20QB_new.pdf#page=125",
    obtain: "Get the duty class or engineer's load schedule, bay arrangement, handover and inspection records. Ask who authorised any extra load."
  },
  {
    id: "trench-egress", title: "What determines trench access and edge loading?", status: "Verified example",
    value: "In this NTPC contract, excavations deeper than 1.5 m require ladders, stairs or ramps for access. Conditions at smaller depths can also require protected access.",
    scope: "Indian construction contractor excavation example. This access trigger does not define a safe depth, protected slope or allowable vehicle load.",
    method: "From outside the zone, identify how the planned exit could flood or be blocked and where vehicles or spoil impose loads. An authorised competent person checks the soil, support design, water and surcharge after weather or plant changes.",
    ...ntpc, provision: "Sections 11.17(c) and 11.18, stability after rain and safe access and egress.", checked,
    obtain: "Get the current excavation drawing, approved egress and spoil/vehicle locations, revised risk assessment and inspection. Keep entry with the competent person."
  },
  {
    id: "electrical-building", title: "Is a building clearance a crane or worker approach distance?", status: "Verified example",
    value: "For an overhead line at up to and including 650 V beside a flat-roof building, the cited regulation specifies 1.2 m horizontal building clearance. When the line passes over that roof, the vertical figure is 2.5 m.",
    scope: "India, fixed line-to-building geometry described in regulation 62. A live worker, moving crane, load or scaffold requires its own approach controls from the line owner.",
    method: "Authorised engineering staff apply maximum sag for vertical geometry and maximum wind deflection for horizontal geometry, using the prescribed drawing. A learner never approaches the line with a tape.",
    authority: "Central Electricity Authority, Measures relating to Safety and Electric Supply Regulations. Indian regulation.",
    provision: "Regulation 62(1), (2)(i), (4) and (5), Schedule VIII C. Regulation 63 addresses higher voltages.", edition: "2023 regulations, read with the 2026 amendment", checked,
    url: "https://upload.indiacode.nic.in/showfile?actid=AC_HR_67_129_00003_00003_1741583896620&filename=cea_regulations_2023.pdf&type=regulation",
    obtain: "Get the voltage and circuit from the utility, building geometry, activity, equipment envelope and the written approach or isolation plan."
  },
  {
    id: "electrical-temporary", title: "What protection does this temporary supply need?", status: "Site-specific review",
    value: "The authorised electrical designer selects the circuit protection, residual-current device, cable, connector and enclosure for the supply, environment and connected equipment.",
    scope: "India, temporary construction lighting. Central Rule 46 specifically addresses equipment, glare and cables for that activity. Other temporary supplies need their applicable electrical rules.",
    method: "Look for a wet connector, crushed cable or missing distribution-board cover from a safe location. The electrical person checks the design, earthing and protective-device test results before authorising use.",
    ...central, provision: "Rule 46, building and other construction proviso (c)–(e), particularly cable rating and mechanical strength.", checked,
    obtain: "Get voltage, earthing arrangement, load, wet-area rating, approved distribution drawing, device specifications and recorded tests. A marked switch position cannot confirm isolation."
  },
  {
    id: "lifting", title: "When must this lifting accessory be examined?", status: "Verified example",
    value: "Under this Assam utility construction manual, lifting gear in service is thoroughly examined by a competent person at least every 12 months. It also calls for a responsible person to examine a chain in service at least monthly.",
    scope: "Assam Electricity Grid Corporation Limited (AEGCL) construction manual. A pre-use check and a formal examination have different purposes. The asset's own statutory and contract requirements govern the site.",
    method: "Match the sling or chain ID and working load limit to the register and certificate. Confirm configuration, design angle convention, damage and repairs. Quarantine suspect gear for the competent person.",
    authority: "AEGCL Safety Manual on the Assam Electricity Regulatory Commission site. Utility construction specification.",
    provision: "Rule 70(a)–(c), test and periodical examination of lifting gears.", edition: "Published AEGCL Safety Manual, Rule 70", checked,
    url: "https://aerc.assam.gov.in/sites/default/files/Safety_Manual_AEGCL.pdf#page=24",
    obtain: "Get equipment category, governing rule, manufacturer's rejection criteria, pre-use check, actual certificate and due date. Also check event-driven examinations."
  },
  {
    id: "gas-test", title: "Can one oxygen reading authorise entry?", status: "Verified example",
    value: "At Garden Reach Shipbuilders & Engineers, oxygen below 19.5% or above 23.5% calls for an unsafe-space label. A reading between those values provides no conclusion about toxic gas, flammable vapour or other hazards.",
    scope: "Indian shipyard contractor requirements for confined-space work. The project requires testing and an entry certificate from the competent authority. Site-specific entry conditions and alarm settings also need verification.",
    method: "A competent person identifies possible gases, detector capabilities, sample locations, response times, changing inflows and monitoring needs. Normal oxygen can coexist with toxic or flammable substances.",
    authority: "Garden Reach Shipbuilders & Engineers Limited, Safety Guidelines for Contractors. Indian contractor specification.",
    provision: "Appendix E, confined-space items (ac) and (ad)(i)–(v), pages 21–22.", edition: "Revision 5.0, 25 November 2025", checked,
    url: "https://www.grse.in/enclosures-related-to-the-tenders-of-sub-contracting-activities/Safety_Guidelines%20_for_contractors_Revision_5_0_dated_25_11_2025.pdf#page=22",
    obtain: "Get the approved entry procedure, gas-specific limits, isolation record, monitoring plan, attendant and trained rescue provision. A fresher stays outside."
  },
  {
    id: "gas-test-instrument", title: "What does a detector's bump test establish?", status: "Site-specific review",
    value: "A bump test checks response to known test gas. Calibration compares and adjusts the reading to a reference. The instrument manual determines the gases, method and intervals for the actual model.",
    scope: "Direct-reading portable gas instruments. A displayed date alone cannot establish sensor function, sampled location or suitability for the substances present.",
    method: "An authorised tester follows manufacturer instructions and records instrument identity, gas concentration and expiry, sensor response and any failure. A failed check is resolved before use.",
    authority: "US OSHA Safety and Health Information Bulletin, Calibrating and Testing Direct-Reading Portable Gas Monitors. International technical guidance.",
    provision: "Sections Calibration, Bump Test (Function Check) and Calibration Check.", edition: "SHIB 09-30-2013, updated guidance on OSHA's publication page", checked,
    url: "https://www.osha.gov/publications/shib093013",
    obtain: "Get the instrument-specific instructions, sensor list, current calibration and function-check records, sampling plan and approved action levels."
  },
  {
    id: "medical", title: "Who covers first aid on this shift?", status: "Verified example",
    value: "Where Central Rule 54 applies, each shift needs a readily available certificate-holder responsible for each first-aid box. Each department or section needs at least one equipped box. Its number must increase above 200 employees in that department or section.",
    scope: "Rule 54(iv) also requires first-aid training for at least 33% of workers, refreshers every three years and at least one trained woman where women work. Check the establishment and jurisdiction covered by the Central Rules.",
    method: "Walk the shift with its roster. Match named people to training certificates and reachable locations, check access, contents and arrangements during absences. Count employees in the correct department.",
    ...central, provision: "Rule 54(i)–(iv), First Aid and Medical Appliances, with the applicable annexure.", checked,
    obtain: "Get legal applicability, department and shift counts, training and refresher coverage, box inspection and local emergency contacts."
  },
  {
    id: "medical-staffing", title: "When does the central ambulance-room staffing example apply?", status: "Verified example",
    value: "In the cited factory, mine or construction establishment ordinarily employing more than 500 workers, Central Rule 55 provides for an ambulance room or dispensary. A full-time qualified medical practitioner is assisted by at least one nurse and one General Duty Assistant–Healthcare or Nursing Assistant.",
    scope: "Covered establishments under the Indian Central Rules. This headcount is strictly greater than 500. Hazardous processes, mines and applicable state provisions can require additional occupational health services.",
    method: "Verify the ordinary workforce and shift pattern, professional qualifications, staffing coverage, room readiness, referral pathway and practising cover.",
    ...central, provision: "Rule 55(i)–(v), Ambulance Room. Read with Code section 24(2)(i).", checked,
    obtain: "Obtain the applicable rule, staffing roster, practitioner appointment and qualifications, equipment record and local hospital arrangements."
  },
  {
    id: "medical-surveillance", title: "Which workers need an annual health examination?", status: "Verified example",
    value: "In Central Rule 5's dock work and building or other construction work example, the employer arranges a free annual examination for employees who have completed 40 years of age.",
    scope: "Specified Indian central sectors. Chemical, noise, radiation or other exposure may trigger different surveillance arrangements regardless of age.",
    method: "The qualified practitioner follows the applicable surveillance requirements and issues the prescribed certificate. The training record uses fictional attendance and an authorised fitness outcome, keeping clinical and diagnostic records restricted.",
    ...central, provision: "Rule 5(1)–(2), annual health examinations and Form VIII, including its provisos.", checked,
    obtain: "Get jurisdiction, activity and exposure groups, relevant examination protocol, worker consent arrangements, practitioner and fitness-report access rules."
  },
  {
    id: "medical-radiography", title: "Who can release an industrial radiography job?", status: "Site-specific review",
    value: "The licensee needs competent-authority approval before commissioning a radiography site. A trained industrial radiographer works under the Radiological Safety Officer's instructions. A contractor permit alone cannot establish these approvals.",
    scope: "India, industrial radiography with X-rays or sealed sources within the AERB code. The approved installation or field conditions determine access, shielding, monitoring and exclusion boundaries.",
    method: "From the safe side, verify the job location and time against the approval, named RSO, radiographer, access controls and documented all-clear. Refer missing dosimetry or survey records to the RSO.",
    authority: "Atomic Energy Regulatory Board (AERB), Industrial Radiography safety code. Indian regulator.",
    provision: "AERB/RF-IR/SC-1 (Rev.1), sections 4.1, 5.6, 5.7.1 and 5.9.1.", edition: "Revision 1, March 2016, subject to the current site licence and approval", checked,
    url: "https://www.aerb.gov.in/storage/uploads/documents/regdocot1Qt.pdf#page=41",
    obtain: "Get the current AERB approval, licence, RSO authorisation, dosimetry arrangements, controls and signed clearance to resume adjacent work."
  },
  {
    id: "statutory-workforce", title: "Which workers count for contractor, migrant and canteen duties?", status: "Verified example",
    value: "The Indian Code uses 50 contract labour for the contract-labour Part and 10 inter-State migrant workers for the migrant-worker Part, each looking at employment on any day in the preceding 12 months. For a canteen the test is 100 ordinarily employed workers, including contract labour.",
    scope: "Sections 45 and 59 have distinct categories and lookbacks. Section 45 also covers manpower-supply contractors and addresses establishments with only intermittent or casual work. Section 24 has its own population test.",
    method: "Build a dated worker count by employer, category and establishment. Reconstruct peak past staffing from actual attendance. Apply statutory definitions and the relevant exception before reaching a conclusion.",
    ...code, provision: "Sections 2(1), 24(1)(v), 45(1)–(2) and 59; see the explanations to section 45.", checked,
    obtain: "Get the 12-month workforce and attendance history, contractor and migrant-worker records, activity details and the legally applicable canteen rules."
  },
  {
    id: "statutory-appointment", title: "Which documents show the employer met its appointment and register duties?", status: "Verified example",
    value: "Section 6 requires an appointment letter for every employee on appointment. For existing employees who lacked one at commencement, the section gave a three-month transition. Section 33 permits prescribed registers electronically or otherwise.",
    scope: "Indian OSHWC Code. The appropriate government prescribes letter particulars and register forms. Retention, access and officer responsibilities also depend on the operative rules.",
    method: "For fictional records, match employer and worker IDs to letter, attendance, hours, rest, leave, overtime and wages. Check the prescribed form, controlled access, original entry and documented correction.",
    ...code, provision: "Sections 6(1)(f) and 33(a)–(d), appointment letters, registers, notices, wage slips and returns.", checked,
    obtain: "Get the applicable form, signed appointment sample, register owner and authorised correction history. Verify any portal transmission from its acknowledgement."
  },
  {
    id: "statutory", title: "Which headcounts trigger a safety-officer appointment?", status: "Verified example",
    value: "Section 22(2) uses 500 workers for a factory, 250 for a factory carrying on a hazardous process, 250 for building or other construction work and 100 for a mine. Each threshold includes that number.",
    scope: "India. Count workers ordinarily employed and determine the statutory activity. Rules made by the appropriate government prescribe officer numbers, duties and qualifications. Safety committees have a separate basis under section 22(1).",
    method: "Use workforce and contractor records, the Code's worker definition, scope and site classification. Document the basis and refer contested categories to the competent legal reviewer.",
    ...code, provision: "Sections 2(1) and 22(1)–(2), worker definitions, safety committees and safety officers.", checked,
    obtain: "Confirm the appropriate government, factory or construction boundary, hazardous process and exemptions, then the qualifications and actual appointment."
  },
  {
    id: "statutory-commencement", title: "When did the Indian OSHWC Code commence?", status: "Verified example",
    value: "The Occupational Safety, Health and Working Conditions (OSHWC) Code took effect on 21 November 2025. The enactment year 2020 does not give the start date.",
    scope: "India. Central Rules were separately notified in May 2026. State instruments, sector coverage and the Code's savings provision must be checked for each proposed duty.",
    method: "Start with the commencement notification. Read Code sections 1(2), 2(1)(d) and 143 alongside the relevant gazetted rule, subsequent amendments and effective date.",
    authority: "Ministry of Labour and Employment, Gazette notification under the OSHWC Code. Indian commencement instrument.",
    provision: "S.O. 5321(E), under section 1(2) of Act 37 of 2020.", edition: "21 November 2025", checked,
    url: "https://clc.gov.in/clc/sites/default/files/mygov_17638774221.pdf",
    obtain: "Record the workplace, authority, operative rule and amendment. Section 143(3) saves earlier action and rules only within its stated conditions."
  },
  {
    id: "statutory-tamil-nadu", title: "Can a draft Tamil Nadu rule support a compliance finding?", status: "Site-specific review",
    value: "Tamil Nadu G.O. Ms. No. 38 of 11 April 2022 publishes draft OSHWC rules for consultation. That publication alone supplies no operative site deadline.",
    scope: "The Code makes the state the appropriate government for occupational safety, health and working conditions at a factory in Tamil Nadu. A mine or metro establishment can fall under central jurisdiction. Check later final notifications.",
    method: "Record the site activity and ownership, statutory authority, publication status, commencement wording and amendments. Test a legacy factory or construction provision against Code section 143(3).",
    authority: "Tamil Nadu Labour Welfare and Skill Development Department. Official draft notification, used to teach source status.",
    provision: "G.O. Ms. No. 38, SRO A-8(c)/2022, opening notice and proposed rule 1.", edition: "Draft dated 11 April 2022", checked,
    url: "https://labour.tn.gov.in/pdf/Occupational_Safety_Health_and_Working_Conditions_Code.pdf#page=2",
    obtain: "Get the final Tamil Nadu Gazette and effective date for the actual duty or a documented savings analysis. Have the site's legal owner verify the operative form."
  },
  {
    id: "statutory-karnataka", title: "Can the Tamil Nadu form be used for a Karnataka site?", status: "Site-specific review",
    value: "Karnataka Gazette No. 99 of 23 January 2026 publishes draft OSHWC rules for comment. Compare against the operative instrument for this establishment before adopting a form or filing date.",
    scope: "Karnataka. A factory, metro project, mine or major port may have different competent authorities. A document downloaded in Tamil Nadu cannot determine the regulator in Karnataka.",
    method: "Identify the employer, ownership, activity, worker population and effective date. Record the primary texts for both states in separate rows with a basis for any provision kept under section 143(3).",
    authority: "Government of Karnataka Gazette. Archived image of the published state draft.",
    provision: "Notification LD 245 LET 2021, January 2026 publication, preamble and proposed rule 1.", edition: "Draft published 23 January 2026", checked,
    url: "https://egazette.servantsofknowledge.in/details/in.gazette.karnataka_eo.2026-01-23.9812/pdf/",
    obtain: "Get the certified final notification and amendments from Karnataka's official e-Rajyapatra, the applicable regulator and signed legal-register determination. Final applicability remains open."
  },
  {
    id: "statutory-hours", title: "How do you check a proposed shift and rest break?", status: "Verified example",
    value: "Code section 25(1)(a) sets 8 hours in a day. The Central Government's S.O. 2517(E) specifies no more than 5 continuous hours before a break of at least 30 minutes.",
    scope: "India. Check the appropriate government's notification, worker category, sector provisions and lawful exceptions for the actual roster. For night work by women, section 43 requires consent and prescribed safeguards.",
    method: "Reconstruct actual work, rest and overtime for each worker. Compare with the applicable daily and weekly rules, overtime provisions and night-shift safeguards before releasing the roster.",
    authority: "OSHWC Code and Ministry of Labour and Employment notification. Indian statute and central notification.",
    provision: "Code sections 25–27 and 43; S.O. 2517(E) under section 25(1)(b).", edition: "Code effective 21 November 2025; notification dated 13 May 2026, effective on publication", checked,
    url: "https://www.labour.gov.in/static/uploads/2026/05/71e30b7362363ceb07423af6fd804b69.pdf#page=2",
    obtain: "Get the local notification, employment category, current roster, actual hours, rest records, consent and applicable exemptions."
  },
  {
    id: "statutory-forms", title: "Which injury or dangerous occurrence needs a notice?", status: "Verified example",
    value: "In the covered central jurisdiction, Rule 7(1) requires immediate notification of a fatal accident using Form XI and the specified channels. Rule 7(3) separately gives 12 hours for listed dangerous occurrences, including events without injury.",
    scope: "Indian Central Rules. An ordinary observation, non-fatal injury, delayed death and scheduled dangerous occurrence have different triggers, recipients and clocks.",
    method: "Preserve the event time, outcome and communications. An authorised duty holder checks the applicable classification, Rule 7(4) list, recipients, time limits and acknowledgement. A training form remains a simulation.",
    ...central, provision: "Rule 7(1)–(4) and provisos; Form XI. Rule 8 separately covers occupational disease.", checked,
    obtain: "Get jurisdiction, facts, applicable form revision and recipient contacts. A report saved in the Portal does not confirm a submission to an authority."
  },
  {
    id: "fire-approval", title: "Which travel distance and exit width apply?", status: "Verified example",
    value: "For Group B educational occupancy, Table 4 gives 30 m for unsprinklered construction types 1 or 2, 45 m when sprinklered, and 22.5 m for construction types 3 or 4. These are distinct building cases.",
    scope: "Indian SP 7:2026, Part F, used as an occupancy comparison. A warehouse or factory requires the correct group and subdivision, verified construction and sprinkler status and local approval.",
    method: "Trace the prescribed actual travel path from the relevant remote point to the exit. A fire professional checks common-path restrictions, occupant load and exit width separately. A straight line on a floor plan is insufficient.",
    ...fire, provision: "Part F, Table 4, row (ii) and notes, maximum travel distance; Tables 2 and 3 for occupant load and egress capacity.", checked,
    obtain: "Get the adopted local rule, fire no-objection certificate (NOC), approved drawings, occupancy, construction type, occupant load and system test or impairment status."
  },
  {
    id: "fire-approval-watch", title: "How long does a hot-work fire watch continue?", status: "Verified example",
    value: "For this Himachal Pradesh irrigation project, the hot-work permit requires a fire watch throughout the operation and for 30 minutes after the work ends.",
    scope: "Indian government contract for HP-SHIVA irrigation works in Solan. The responsible issuer at another site follows its applicable permit and impairment plan, including longer watches and follow-up checks where required.",
    method: "Review hidden spaces, combustible materials, protection availability and where sparks could travel. The permit names the trained watcher, relief arrangements, post-work period and evidence needed for release.",
    authority: "Himachal Pradesh Jal Shakti Vibhag, HP-SHIVA project tender. Indian construction contract specification.",
    provision: "Section 6, Annexure 8, clause 4.1.10(iv)–(v), hot-work permit and fire watch.", edition: "Package 1 for Kunihar and Nalagarh, issued 27 September 2022", checked,
    url: "https://hpshiva.hp.gov.in/cms/media/45lnhm25/tender-document.pdf#page=503",
    obtain: "Get the local permit and fire-impairment provisions. A timer or guard's signature alone cannot resolve an unprotected hot-work area."
  },
  {
    id: "waste", title: "Which records connect a hazardous waste dispatch to its destination?", status: "Verified example",
    value: "For covered hazardous or other waste, Form 3 records operations, Form 4 is the annual return and Form 10 is the domestic movement manifest. The annual return is due by 30 June following its financial year under the cited rules.",
    scope: "India, Hazardous and Other Wastes Rules for the covered occupier or disposal operator and domestic movement. E-waste, batteries, plastics and biomedical waste have separate regimes.",
    method: "Match waste code, authorisation, quantity and unit to the transporter and authorised receiver. Reconcile dispatched and accepted weights, retain original records and resolve differences.",
    authority: "Ministry of Environment, Forest and Climate Change, Hazardous and Other Wastes (Management and Transboundary Movement) Rules, official pollution-board copy.",
    provision: "Rules 6(5), 19 and 20; Forms 3, 4 and 10.", edition: "2016 Rules as amended; confirm current stream-specific amendments and authorisation", checked,
    url: "https://hspcb.gov.in/uploads/laws/hsm1.pdf#page=13",
    obtain: "Get the waste classification, operation-specific authorisation, active portal or filing direction, manifest acknowledgements and authorised-receiver evidence."
  },
  {
    id: "waste-biomedical", title: "Which annual record covers waste from the site clinic?", status: "Verified example",
    value: "Under the Biomedical Waste Management Rules, the covered occupier or operator uses Form IV to report the preceding January to December by 30 June. Hazardous-waste Form 4 uses a different reporting period.",
    scope: "India, healthcare facilities and common biomedical waste treatment facilities within the rules. Verify the factory clinic's authorisation, designated occupier and treatment arrangement.",
    method: "Reconcile the clinic's category-wise weights and handovers with the authorised receiver's receipts and the annual totals. Keep clinical information out of the waste training record.",
    authority: "Ministry of Environment, Forest and Climate Change, Bio-Medical Waste Management Rules. Gazette text via CPCB.",
    provision: "Rules 2, 8, 10 and 13(1), Schedule I and Form IV.", edition: "2016 Rules as amended; verify the current SPCB directions and authorisation", checked,
    url: "https://cpcb.nic.in/uploads/Projects/Bio-Medical-Waste/Bio-medical_Waste_Management_Rules_2016.pdf#page=33",
    obtain: "Get the clinic's current authorisation and collection contract, dispatch and receipt data, portal directions and the annual filing receipt."
  },
  {
    id: "environment-clearance", title: "Does an expansion require a new environmental clearance?", status: "Site-specific review",
    value: "The EIA notification uses the scheduled activity, capacity change, project category and later amendments to determine whether prior environmental clearance is required. An existing consent to operate does not answer that question.",
    scope: "India. Environmental clearance and pollution-board consents are separate decisions. The competent authority and conditions depend on sector, scale, location, exemptions and modifications.",
    method: "Trace the proposed change to the current notification, schedule entry and conditions of the issued clearance. Match effluent outlets, sampling and operating limits to the site's actual consent.",
    authority: "Ministry of Environment, Forest and Climate Change, Environmental Impact Assessment Notification. Indian notification.",
    provision: "S.O. 1533(E), paragraph 2 and project Schedule, read with current amendments and site-specific orders.", edition: "14 September 2006 as amended; consolidated applicability depends on the project", checked,
    url: "https://environmentclearance.nic.in/report/View_EIA_Notifications.aspx",
    obtain: "Get the expansion details, current schedule and amendments, clearance letter, approved capacities and drawings, Consent to Establish and Consent to Operate."
  },
  {
    id: "waste-producer", title: "Does purchasing batteries create a producer's EPR duty?", status: "Site-specific review",
    value: "Identify whether the entity is a producer as defined in the Battery Waste Management Rules, a consumer, a refurbisher or a recycler. A purchase invoice alone cannot establish its extended producer responsibility (EPR) target.",
    scope: "India, batteries within the 2022 Rules as amended. Own-brand sale or import, category and year can change the decision. Other waste streams have their own definitions and registers.",
    method: "Reconcile procurement, import, sales, use and dispatch records. Where producer duties apply, match registration, returns and certificates to actual product categories and reporting period.",
    authority: "Ministry of Environment, Forest and Climate Change, Battery Waste Management Rules. Gazette text via CPCB.",
    provision: "Rules 3–5, including producer and consumer duties, and Schedule II on producer obligations.", edition: "2022 Rules as amended; select the operative schedule and reporting year", checked,
    url: "https://cpcb.nic.in/uploads/hwmd/Battery-WasteManagementRules-2022.pdf#page=30",
    obtain: "Get the current rules, entity and brand ownership, import or sales records, battery categories and applicable portal registrations and annual return."
  },
  {
    id: "process", title: "When does this unfired pressure vessel need examination?", status: "Site-specific review",
    value: "A vessel's class, contents, operating history and licence determine its applicable tests. A boiler certificate or a relief-valve check cannot replace the vessel's own examination.",
    scope: "Indian Petroleum and Explosives Safety Organisation (PESO) regime for static or mobile unfired pressure vessels within its scope. Air receivers and other plant equipment require an applicability check.",
    method: "A competent specialist matches nameplate, service, design, maximum working pressure, corrosion, previous test and modifications to the applicable inspection scheme. The learner reviews records only.",
    authority: "PESO, Standard Operating Procedure for the Static and Mobile Pressure Vessels (Unfired) Rules. Regulator procedure.",
    provision: "Rules 18–19 and PESO's sections on testing fittings, safety relief valves and periodic vessel tests.", edition: "2016 Rules, PESO procedure dated 2 December 2024; check amendments and licence", checked,
    url: "https://www.peso.gov.in/web/sites/default/files/2024-12/SOP%20for%20SMPV%28U%29%20Rules%2C%202016-Final%20-%2002.12.2024.pdf#page=16",
    obtain: "Get the actual vessel classification, statutory scheme, test certificate, relief-device record, competent-person authorisation and limits before setting a due date."
  },
  {
    id: "process-boiler", title: "Does the date on a boiler certificate establish permission to operate?", status: "Verified example",
    value: "On initial registration, the usual statutory maximum certificate period is 12 months at the specified maximum pressure. Section 12(6) has a narrowly worded process-plant exception allowing up to 24 months.",
    scope: "Indian Boilers Act, 2025. The exception requires an integral economiser or unfired boiler in a processing plant generating steam solely with oil, asphalt or bitumen as its heating medium. The Chief Inspector decides the actual period.",
    method: "Check certificate, pressure, registration marking, history and whether any event in section 13 ended its validity, including a boiler accident. The authorised competent person handles renewal and inspection.",
    authority: "Boilers Act, 2025, Gazette of India. Indian statute.",
    provision: "Sections 12(6) and 13(1)–(5), initial certificate, events ending validity and renewal.", edition: "Act 12 of 2025, effective 1 May 2025", checked,
    url: "https://egazette.gov.in/writeReadData/2025/262299.pdf#page=8",
    obtain: "Get the issued certificate, current pressure limit, actual expiry date, repair and accident history, and current inspector or competent-person records."
  },
  {
    id: "process-major-accident", title: "Which major-accident duties apply to this inventory?", status: "Site-specific review",
    value: "The chemical, inventory basis, isolated storage or industrial activity, and applicable schedule and column determine the duty and threshold.",
    scope: "India, Manufacture, Storage and Import of Hazardous Chemical Rules. Applicable reporting, safety reports and emergency planning depend on site facts.",
    method: "The process safety specialist reconciles chemicals, maximum holdings, connected storage and operations against the relevant schedules. Record changes in layout, process and inventory before approving a restart.",
    authority: "Ministry of Environment, Forest and Climate Change, Manufacture, Storage and Import of Hazardous Chemical Rules. Indian regulation.",
    provision: "Rules 6–7, 10, 13–14, and Schedules 2 and 3 where applicable.", edition: "1989 Rules as amended; verify the site's chemical-specific thresholds", checked,
    url: "https://hspcb.gov.in/uploads/laws/hsm2.pdf",
    obtain: "Get the current chemical identity, actual and maximum inventory, threshold schedule, site notification, safety report and on-site/off-site authority interfaces."
  },
  {
    id: "esg", title: "Who must have BRSR Core assessed or assured?", status: "Verified example",
    value: "The January 2026 SEBI master circular's schedule reaches the top 500 listed entities in financial year 2025–26 and the top 1,000 in 2026–27, ranked by market capitalisation.",
    scope: "India, Securities and Exchange Board of India (SEBI), relevant listed entities. Business Responsibility and Sustainability Reporting (BRSR) Core is a subset of the wider report. Value-chain disclosures have a separate scope.",
    method: "The reporting owner verifies listing and rank, the financial year, reporting boundary, contractor inclusion, underlying records and the assessment or assurance arrangement.",
    authority: "SEBI master circular on compliance with the Listing Obligations and Disclosure Requirements Regulations. Indian securities regulator.",
    provision: "BRSR Core, paragraphs 2.4.1–2.4.2 and table, and the subsequent value-chain provisions.", edition: "Master circular dated 30 January 2026, applying the cited financial-year schedule", checked,
    url: "https://www.sebi.gov.in/sebi_data/attachdocs/jan-2026/1769776024792.pdf#page=25",
    obtain: "Get the entity's applicable ranking, reporting period, latest SEBI amendments, methodology and assurance scope. A site spreadsheet alone cannot establish group applicability."
  },
  {
    id: "esg-scopes", title: "Which greenhouse-gas scope owns this source?", status: "Verified example",
    value: "Scope 1 covers direct emissions from owned or controlled sources. Scope 2 covers emissions from purchased energy in its defined categories. Scope 3 covers other indirect value-chain emissions.",
    scope: "International Greenhouse Gas Protocol corporate inventory framework. Define the organisational boundary and the reporting method before calculating a site or group total.",
    method: "Trace fuel or electricity to invoices and meters. Check the emission factor, units and period, distinguish onsite fuel from purchased electricity, and reconcile contractor activities to the chosen boundary.",
    authority: "Greenhouse Gas Protocol, Corporate Accounting and Reporting Standard. International reporting standard.",
    provision: "Chapter 3, organisational boundaries, and chapter 4, operational boundaries and scopes.", edition: "Corporate Standard, revised edition (2004), used with applicable scope guidance", checked,
    url: "https://ghgprotocol.org/sites/default/files/standards/ghg-protocol-revised.pdf#page=27",
    obtain: "Get the approved consolidation method, meter and invoice evidence, source and version of factors, category mapping and correction history."
  },
  {
    id: "iso", title: "Which occupational safety management standard does the site use?", status: "Verified example",
    value: "ISO 45001:2018 is the published occupational health and safety management-system standard. Amendment 1:2024 adds climate-action changes.",
    scope: "International Organization for Standardization (ISO). Management-system requirements apply through the organisation's chosen scope or another adoption instrument. They do not supply a gas limit or permit validity period.",
    method: "Compare certificate scope, adopted edition, worker consultation, operational control, performance evidence and corrective-action follow-up.",
    authority: "ISO official catalogue, ISO 45001 and its published amendments. International standard.",
    provision: "ISO 45001:2018 catalogue and amendments; use clauses 5, 8, 9 and 10 in the site's controlled copy for the audit subject.", edition: "2018 edition, published March 2018, and Amendment 1:2024", checked,
    url: "https://www.iso.org/standard/45001",
    obtain: "Get the controlled standard, adopted amendments, certification scope and actual records. An auditor checks implementation at the worksite."
  },
  {
    id: "iso-environment", title: "Which environmental management edition is current?", status: "Verified example",
    value: "ISO 14001:2026 was published in April 2026. Identify which edition the site has adopted and its certification transition arrangements.",
    scope: "International environmental management systems. The standard provides a management framework. The discharge limit still comes from the applicable law or consent.",
    method: "Follow a significant aspect and a legal obligation into the operating control, monitoring result, compliance evaluation, corrective action and management review.",
    authority: "ISO official catalogue, Environmental management systems. International standard.",
    provision: "ISO 14001:2026, requirements with guidance for use, edition and publication information.", edition: "Fourth edition, April 2026", checked,
    url: "https://www.iso.org/standard/14001",
    obtain: "Get the site-adopted edition, certificate and transition evidence, current consent, monitoring records and management review."
  },
  {
    id: "iso-audit", title: "Which guidance supports an integrated audit?", status: "Verified example",
    value: "ISO 19011:2026 was published in May 2026. It gives guidance on auditing management systems.",
    scope: "International audit guidance. The applicable standard, law, contract or procedure supplies audit criteria. Audit guidance does not itself impose a plant inspection frequency.",
    method: "Define criteria and scope, check auditor competence and independence, select a traceable sample and record the evidence behind each finding.",
    authority: "ISO official catalogue, Guidelines for auditing management systems. International guidance.",
    provision: "ISO 19011:2026, audit programme, audit conduct and auditor competence within the published scope.", edition: "Fourth edition, May 2026", checked,
    url: "https://www.iso.org/standard/19011",
    obtain: "Get the audit programme, adopted criteria and editions, sampled records, authorised owners and effectiveness evidence."
  }
];
