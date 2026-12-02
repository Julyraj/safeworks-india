import { officerRules } from "./officerRules";
export type Rule = {
  id: string;
  title: string;
  status: "Verified example" | "Site-specific review";
  value: string;
  scope: string;
  method: string;
  authority: string;
  provision: string;
  edition: string;
  checked: string;
  url: string;
  obtain: string;
};

const checked = "2 December 2026";
const utilityCode = "https://cdnbbsr.s3waas.gov.in/s311a4820477a26a04ef9eb23f8e37977f/uploads/2025/08/202508062024891782.pdf";
const fireStandard = "https://dfes.goa.gov.in/wp-content/uploads/2026/05/sp7_2026_nbcs-212-1480.pdf";
const petroleumAct = "https://upload.indiacode.nic.in/showfile?actid=AC_CEN_32_0_000010_193430_1523351268465&filename=a1934-30.pdf&type=actfile#page=6";
const scaffoldContract = "https://www.mcgm.gov.in/irj/go/km/docs/documents/Tenders/ETH/ETH_8000036127_Volume%207A.pdf#page=13";

export const rules: Rule[] = [
  {
    id: "light", title: "An indoor walkway and a workshop task", status: "Verified example",
    value: "50 lux for passages and stairs. 200 lux for rough bench or machine work. 500–1,000 lux for fine assembly or fine machine work.",
    scope: "Company code for Power Transmission Corporation of Uttarakhand (PTCUL), India. These examples describe different visual tasks during normal use.",
    method: "Lux measures light arriving at a surface. Survey the route at floor level. At the bench, measure on the actual work surface with the operator in position. Record glare, shadows, daylight and the shift.",
    authority: "PTCUL and Central Board of Irrigation and Power, Code of Practice for Safety. Utility specification.",
    provision: "Sections 2.5.3–2.5.5, particularly table rows 2, 4 and 6, printed page 15.",
    edition: "September 2021 edition", checked, url: utilityCode + "#page=22",
    obtain: "Ask for the adopted lighting schedule, task description and calibrated lux-meter survey. A ceiling reading cannot establish lighting at the hands."
  },
  {
    id: "light-precision", title: "Inspecting a precision mechanism", status: "Verified example",
    value: "750 / 1,000 / 1,500 lux. These are the three service-illuminance values in the fine-inspection row.",
    scope: "Indian Central Public Works Department (CPWD) electrical-design specification for inspection and testing shops, where the work includes reading calibrated scales or inspecting a precision mechanism.",
    method: "Take readings where the scale or defect must be seen, with the sensor in the task plane, under normal working conditions. Check whether a hand or machine guard casts a shadow.",
    authority: "CPWD General Specifications for Electrical Works, Part I, Internal. Project design specification where adopted.",
    provision: "Table 8, inspection and testing shops, row 7.7.3, PDF page 282.",
    edition: "2023 published edition", checked,
    url: "https://www.cpwd.gov.in/Publication/CPWD_General_Specification_for_Electrical_Works_Part-I_Internal_2023.pdf#page=282",
    obtain: "Obtain the site's approved task category and selected design value. A reading from the adjacent walkway cannot establish compliance at the inspection station."
  },
  {
    id: "light-emergency", title: "Emergency lighting along an escape route", status: "Verified example",
    value: "At least 10 lux on the floor centreline. On routes up to 2 m wide, at least 5 lux across half the width. Emergency lighting within 5 seconds, maintained for at least 90 minutes.",
    scope: "Indian National Building Construction Standards, Part F, general escape routes. The standard separately addresses assembly venues during performances. The building's adoption and approval determine its application.",
    method: "The authorised facilities team tests the independent supply and logs floor-level readings, coverage, start-up and duration. A lit exit sign alone gives none of these readings.",
    authority: "Bureau of Indian Standards (BIS), SP 7, National Building Construction Standards, Part F. Building standard.",
    provision: "Part F, 3.5.6.1(b), (d) and (f), Escape lighting and exit signage.",
    edition: "SP 7:2026, established 30 April 2026", checked, url: fireStandard,
    obtain: "Check occupancy, the approved fire plan, the standard adopted by the approving authority and the emergency-lighting test record."
  },
  {
    id: "noise", title: "Noise level and exposure time in Indian mining", status: "Verified example",
    value: "85 dB(A) over 8 hours is a warning benchmark in this mining circular.",
    scope: "India, Directorate General of Mines Safety (DGMS). This is a published mining guidance example. A factory needs its own applicable occupational exposure criteria.",
    method: "The A weighting reflects how sound is measured for hearing risk. A personal dosimeter near the ear follows the worker between tasks. An area reading identifies a noisy place. Have a competent assessor account for time on each task and measure peaks separately.",
    authority: "DGMS Technical Circular 18/1975, Protection of workers against noise. Regulator guidance.",
    provision: "Paragraph 3.2.1, Recommended Noise Standards. See also paragraphs 4.1–4.2 for identifying noisy areas.",
    edition: "1975 circular in the September 2025 DGMS compilation", checked,
    url: "https://www.dgms.gov.in/writereaddata/UploadFile/CIRCULARSNew_19092025.pdf#page=459",
    obtain: "Obtain the site's jurisdiction, sector, shift profile, calibration record, applicable daily criterion and peak criterion. A phone reading at the door gives insufficient information."
  },
  {
    id: "noise-tamil-nadu", title: "Reading a Tamil Nadu factory noise table", status: "Site-specific review",
    value: "The published state table pairs 85 dB(A) with 8 hours and 90 dB(A) with 4 hours of continuous noise exposure in a day. A separate table covers impact noise.",
    scope: "Tamil Nadu, India. This is the 2021 published factory rule for manufacturing processes with high noise. Confirm the operative rule and any subsequent notification for the factory before applying it.",
    method: "Use the total time exposed over the day, including repeated shorter tasks. Report the A-weighted sound level and the instrument's response setting. A competent hygienist assesses multiple levels, impact peaks and the worker's full shift.",
    authority: "Tamil Nadu Government Gazette, amendment to the Tamil Nadu Factories Rules. Published state regulation.",
    provision: "Rule 95, Schedule XXVIII, Part A, paragraphs 2(e) and 3(1), Tables 1 and 2, printed page 84.",
    edition: "Gazette of 19 May 2021; site applicability requires review", checked,
    url: "https://dish.tn.gov.in/assets/pdf/Amendment%20of%20Rule%2095%20Schedules%20XIX%20and%20XXVIII.pdf#page=6",
    obtain: "Ask the factory's responsible person to identify the currently applicable gazetted rule, legal register revision and exposure-assessment method. Apply one identified criterion consistently across the shift."
  },
  {
    id: "noise-dose", title: "What a louder task does to daily noise dose", status: "Verified example",
    value: "85 dB(A) for 8 hours and 88 dB(A) for 4 hours each reach the same recommended daily dose. Each 3 dB increase halves the exposure duration at that dose.",
    scope: "United States occupational-health recommendation used for this comparison. This example assumes a steady level during the stated time. Other noisy periods in the shift add to the daily dose.",
    method: "Use a calibrated personal exposure measurement, identify time at each level and apply the criterion used by the site. Record impulsive peaks independently of the daily average.",
    authority: "US National Institute for Occupational Safety and Health (NIOSH), Occupational Noise Exposure. Health recommendation.",
    provision: "Sections 1.1.1–1.1.3 and table 1-1 of publication 98-126.",
    edition: "Revised criteria, 1998", checked,
    url: "https://www.cdc.gov/niosh/docs/98-126/pdfs/CriteriaDoc_98-126.pdf#page=19",
    obtain: "Ask which exposure criterion governs this Indian workplace and who will review all the tasks. Hearing damage can occur at lower exposures."
  },
  {
    id: "height", title: "Where the 1.8 m trigger comes from", status: "Verified example",
    value: "Potential free fall of more than 1.8 m triggers a work permit in this IndianOil project specification. The same section calls for a full-body harness for height work.",
    scope: "Standby sulphur-recovery train at IndianOil's Paradip Refinery, Odisha. This is a contract example. Different sites can require controls earlier.",
    method: "Work from the actual edge or opening to the possible landing or obstruction. A worker can fall through a floor opening less than 1.8 m deep and strike a pipe. Protect the opening before exposing anyone.",
    authority: "IndianOil project health and safety specification, hosted by Bharat Heavy Electricals Limited. Contract requirement.",
    provision: "Document 080557C-HSES-LSTK1-001, section 6.7, Working at Height, page 37.",
    edition: "Revision A, tender annexure", checked,
    url: "https://tenders.bhel.com/sites/default/files/Annexure-I_HSE_PPE-2025-09-04-03%3A38%3A17.pdf#page=37",
    obtain: "Obtain the approved work-at-height plan. Prevent access or provide collective protection first. For a fall-arrest system, a competent person selects the full-body harness, anchorage, clearance and rescue plan. A waist belt cannot arrest a fall safely."
  },
  {
    id: "scaffold", title: "A scaffold changed since handover", status: "Verified example",
    value: "The scaffold inspection form in this Mumbai contract specifies a 7-day reporting period and an inspection after substantial alteration.",
    scope: "Brihanmumbai Municipal Corporation elevated-road contract 7200048207, Orange Gate to Grant Road, Mumbai. The form gives a separate reporting exception for short-duration mobile towers.",
    method: "From the safe access point, compare the tag and actual platform. A missing guardrail or moved board requires withdrawal from use and reinspection by the competent person before release.",
    authority: "Brihanmumbai Municipal Corporation, contract inspection schedule. Project requirement.",
    provision: "Volume 7, section 1, Scaffold Inspection Report, General guidance 1 and Working Platforms Only 1–3, page 13.",
    edition: "Contract 7200048207, Volume 7A", checked, url: scaffoldContract,
    obtain: "Request this scaffold's design, handover, latest inspection and alteration record. Look up the site's applicable interval and event-driven checks."
  },
  {
    id: "trench", title: "Reassessment after rain", status: "Site-specific review",
    value: "An inspection after rain is a trigger in the NTPC example. The approved excavation plan sets the protective system, loading and setbacks.",
    scope: "NTPC contractor example for excavation and tunnelling in India. Groundwater, soil, adjacent structures, services, spoil and nearby vehicles change the decision.",
    method: "Report water, cracks, loose material and traffic close to the edge from outside the exclusion zone. The responsible person reassesses the excavation before entry resumes.",
    authority: "NTPC Safety Rules, construction and erection contractor requirements.",
    provision: "Section 11.17(c), Stability of structure during general excavation and tunnelling.",
    edition: "Published NTPC Safety Rules, section 11", checked,
    url: "https://ntpctender.ntpc.co.in/Heading/NTPC_Safety_Rules.pdf",
    obtain: "Obtain the current soil and water assessment, service survey, approved design, vehicle and spoil setbacks, access plan and post-rain inspection. A shallow appearance supplies none of these."
  },
  {
    id: "electrical", title: "Distances from overhead lines", status: "Site-specific review",
    value: "The authorised electrical person determines the distance for the voltage, activity and geometry. A building clearance cannot set a worker's or crane's approach distance.",
    scope: "India. Regulations 62 and 63 address overhead-line clearances from buildings in different voltage bands. An unknown line near a crane or transformer needs a separate controlled-work assessment.",
    method: "Supply the location and equipment identity from a safe place. The line owner establishes voltage and arrangement. Authorised people account for sag, wind movement and equipment reach.",
    authority: "Central Electricity Authority, Measures relating to Safety and Electric Supply Regulations. Indian regulation.",
    provision: "Regulation 3 on designated persons, regulations 62–63 on buildings and the associated Schedule VIII drawings.",
    edition: "2023 regulations, read with applicable amendments", checked,
    url: "https://upload.indiacode.nic.in/showfile?actid=AC_HR_67_129_00003_00003_1741583896620&filename=cea_regulations_2023.pdf&type=regulation",
    obtain: "Get the utility's written constraints, circuit identity and job-specific exclusion or isolation plan. A fresher should never approach a conductor to measure it."
  },
  {
    id: "diesel", title: "Diesel quantities and container size", status: "Verified example",
    value: "For confirmed Class B petroleum, section 7(i) covers up to 2,500 litres in total with no single receptacle over 1,000 litres. Both conditions matter.",
    scope: "Indian Petroleum Act licence exemption for transport or storage of Class B petroleum. Confirm the actual diesel product's classification. A bulk tank can fall outside the exemption even when its present contents are low.",
    method: "The owner checks the product safety data sheet, total quantity in possession, rated capacity of each vessel and approved use. A tank label alone cannot establish an exemption.",
    authority: "Petroleum Act, 1934, consolidated India Code text. Statutory licence exemption.",
    provision: "Section 7(i). The Petroleum and Explosives Safety Organisation (PESO) also explains the non-bulk exemption in its Petroleum Rules licensing procedure.",
    edition: "Act 30 of 1934, sections 7 and 8 as substituted with effect from 1 August 1976", checked, url: petroleumAct,
    obtain: "Ask for the licence or documented exemption, approved site plan, delivery controls and local fire conditions. The exemption is not a safe storage capacity or a separation distance."
  },
  {
    id: "petrol", title: "Petrol kept for use on site", status: "Verified example",
    value: "Up to 30 litres total for Class A petroleum held for purposes other than sale under this exemption. Securely stoppered receptacles are capped at 1 litre for glass or stoneware, or 25 litres for metal.",
    scope: "India, small-quantity exemption under the Petroleum Act. Verify the actual petrol product is Class A, its intended use and the amount already held. Retail sales and larger installations need a different assessment.",
    method: "The responsible person reconciles inventory, packaging, receptacle size and intended use against the licence and fire plan. Never handle unknown liquids to identify or measure them.",
    authority: "Petroleum Act, 1934, consolidated India Code text. Statutory licence exemption.",
    provision: "Section 8(1)–(2), non-sale Class A petroleum and specified receptacles.",
    edition: "Act 30 of 1934, section 8 as amended", checked, url: petroleumAct,
    obtain: "Obtain the safety data sheet, licensed purpose, total inventory, approved containers and site storage layout. These statutory maxima do not specify an appropriate site fuel stock."
  },
  {
    id: "fire", title: "Emergency exits and the route beyond the door", status: "Site-specific review",
    value: "Keep the entire exit, passage and discharge route clear. Required numbers, widths and travel distances depend on the building.",
    scope: "Indian National Building Construction Standards, Part F. Verify the state's building rules and the fire authority's conditions for this occupancy.",
    method: "An authorised reviewer walks the marked route from the occupied area through the final exit and external path, checks alarms and lighting records, and resolves delivery obstructions.",
    authority: "Bureau of Indian Standards, SP 7, Part F, Fire and Life Safety. Building standard.",
    provision: "Part F, 4.2.3 and 4.2.4 on unobstructed means of egress and sufficient exits.",
    edition: "SP 7:2026, established 30 April 2026", checked, url: fireStandard,
    obtain: "Obtain occupancy and occupant load, the approved fire drawing, applicable local approval and the current route to the safe assembly area."
  },
  {
    id: "inspection", title: "How often should equipment be inspected?", status: "Site-specific review",
    value: "Use the applicable inspection interval for the named asset. Changes, damage, severe weather or a failed test can trigger additional inspections.",
    scope: "Indian sites use different rules for lifting gear, scaffolds, electrical apparatus and fire assets. The linked Mumbai scaffold schedule illustrates a single asset and contract.",
    method: "Match the asset tag to the controlling document and last signed examination. Record use, damage and changes since then. An authorised competent person assesses any defect before release.",
    authority: "The site's legal register, manufacturer instructions and approved inspection schedule. Linked example from a municipal works contract.",
    provision: "The linked example is contract 7200048207, Volume 7, section 1, Scaffold Inspection Report, page 13.",
    edition: "Local asset and schedule revision required", checked, url: scaffoldContract,
    obtain: "Record equipment type, service conditions, governing provision, examination category, last result, next due date and named verifier."
  },
  {
    id: "permit", title: "Permit duration and shared isolations", status: "Site-specific review",
    value: "Validity, shifts and handback conditions come from the issued permit and approved procedure. Closing one job does not release a shared isolation.",
    scope: "Indian utility example from the Uttarakhand transmission company for simultaneous electrical clearances. Use the corresponding procedure for hot work, entry, lifting or line breaking at another site.",
    method: "The issuer and authorised isolation owner trace both permit IDs to the identified equipment and check the protection needed by the remaining team at the job location.",
    authority: "PTCUL Code of Practice for Safety. Company clearance procedure.",
    provision: "Sections 4.1.7–4.1.9 on multiple supplies, concurrent clearances and identification.",
    edition: "September 2021 edition", checked, url: utilityCode + "#page=32",
    obtain: "Get the permit revision, scope, issuer and acceptor, linked isolation register, shift handover, physical verification and site revalidation procedure."
  },
  {
    id: "environment", title: "Treatment-plant discharge and sampling limits", status: "Site-specific review",
    value: "Use the value, units, averaging period and sample point in the applicable consent and standards. There is no single number for every treatment outlet.",
    scope: "India. State Board consent can set conditions on a discharge. Sewage, industrial effluent, reuse and discharge to a sewer or receiving water can have different requirements.",
    method: "The environmental officer matches the sample ID, outlet, sampling time, laboratory method and chain of custody to the operative consent. Preserve the original result and any resample.",
    authority: "Water (Prevention and Control of Pollution) Act, 1974 and the site's current State Pollution Control Board consent. Statute and site-specific permission.",
    provision: "Section 25(4)(a)(i)–(iii) on outlet, discharge characteristics and consent period.",
    edition: "Act 6 of 1974 as amended; operative consent revision required", checked,
    url: "https://www.indiacode.nic.in/bitstream/123456789/1612/3/A1974-06.pdf#page=18",
    obtain: "Get the issued consent, amendments, receiving destination, pollutant, unit, method, frequency, reporting window and instructions for an exceedance."
  },
  ...officerRules
];
