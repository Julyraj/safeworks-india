import type { recordTemplates } from './records';

export const officerRecords: typeof recordTemplates = [
  {
    id: 'first-aid', title: 'First-aid attendance and follow-up',
    example: '[TRAINING DATA] A warehouse picker reported a small cut from damaged packaging at dispatch. The designated first aider dressed the cut and entered the attendance in restricted register FA4. The supervisor removed the damaged packages from use and raised a packaging review. The records lead will check the applicable outcome classification if the worker later receives additional care.',
    fields: ['Which fictional task and location were involved, and when?', 'What did the worker report and who provided or arranged first aid?', 'Who holds the confidential entry and what minimum action information goes to the supervisor?', 'What prevention action and later outcome review are required?'],
    screen: '/investigations',
  },
  {
    id: 'medical-treatment', title: 'Medical treatment and case classification',
    example: '[TRAINING DATA] After a packing-press injury, the first aider entered case M4. Later that shift the clinician documented suturing in the restricted clinical record and confirmed an outcome beyond first aid under the chosen internal definition. The case owner retained the initial entry and added a dated classification update. Clinical detail stayed in the restricted health record. The employer’s designated lead separately reviewed statutory reporting against the site’s jurisdiction and facts.',
    fields: ['Which fictional event and source entry need an update?', 'What authorised evidence supports the outcome category under the chosen framework?', 'Which information can the EHS case owner receive and where is the confidential record?', 'Who revises the record, checks applicable statutory duties and retains the earlier entry?'],
    screen: '/investigations',
  },
  {
    id: 'restricted-work', title: 'Restricted duties and reassessment',
    example: '[TRAINING DATA] After a handling injury, the occupational-health clinician advised a temporary task restriction. The restriction applied to two scheduled shifts. The supervisor agreed on seated inventory work that met the documented restriction, with review before the third shift. The case owner recorded the effective period, decision source and work arrangement. The clinical reason remained restricted. The prevention lead reviewed the original handling task.',
    fields: ['Which fictional role, event and time period are relevant?', 'Who supplied the work restriction and where is the restricted source record?', 'Which duties were agreed, who verified suitability, and when is reassessment due?', 'Who checks the applicable reporting classification and the original task control?'],
    screen: '/investigations',
  },
  {
    id: 'lost-time', title: 'Days away and return-to-work update',
    example: '[TRAINING DATA] Case LT3 occurred on Monday. The operator missed the scheduled Tuesday and Wednesday shifts and returned to restricted work on Thursday. The fictional internal register counts scheduled shifts missed after the event, giving two lost workdays. Thursday is labelled restricted duty. The case owner retained the source dates and original entry. The clinician and supervisor reviewed the return plan. The statistics owner reconciled the case once against the same population and period as the hours ledger.',
    fields: ['Which fictional case, covered worker group and period apply?', 'What evidence establishes the days away and which counting convention is being used?', 'How are later restricted duties and clinical privacy handled?', 'Who reviews return arrangements, reconciles the rate ledger and records revisions?'],
    screen: '/investigations',
  },
  {
    id: 'dangerous-occurrence', title: 'Dangerous occurrence and disclosure review',
    example: '[TRAINING DATA] A lifting appliance support failed at an empty maintenance bay. Operations secured the area and retained the identification plate, scene and witness references. The designated legal and EHS lead opened a review of the jurisdiction, activity, applicable dangerous-occurrence schedule, recipient, form and time trigger. No injury was reported. Notification status remains “decision pending” in this fictional record. A dispatch timestamp and receipt would be separate evidence if notification were required.',
    fields: ['What occurred, where, when and what is known about actual and potential harm?', 'Who protected people, preserved the evidence and escalated internally?', 'Which jurisdiction, activity, provision, trigger, recipient, form and timing still need checking?', 'Who owns the disclosure decision and how would dispatch, receipt and revision be distinguished?'],
    screen: '/investigations',
  },
  {
    id: 'simops', title: 'Simultaneous operations and linked permits',
    example: '[TRAINING DATA] At the west utility bay, a fuel delivery and a proposed contractor hot-work task were shown in the same work window. The two permit applications referenced different area maps. The coordinator held the conflicting work, marked the shared area with the two supervisors and recorded a sequence and revalidation point under the approved site plan. The incoming shift repeated the remaining restrictions back. No work release was issued by this exercise.',
    fields: ['Which two activities, crews, locations, times and permit references overlap?', 'What shared area, ignition hazard, isolation or other control creates the dependency?', 'Who coordinated the hold and what evidence must change before revalidation?', 'How will the incoming issuer, affected contractors and operations confirm handback and residual restrictions?'],
    screen: '/permits',
  },
  {
    id: 'radiography-permit', title: 'Radiography permit coordination',
    example: '[TRAINING DATA] A radiography contractor requested a night examination on a fabricated joint. The proposed controlled area crossed an access route used by an incoming cleaning crew. The area issuer held both overlapping activities. The authorised radiation safety officer was asked to verify the approved work plan, applicable authorisations, access arrangements, survey evidence and emergency arrangements. The commissioning team will record formal handback only after authorised clearance.',
    fields: ['Which fictional examination, location, period, contractor and adjacent work are involved?', 'Which authorised radiation personnel and applicable approvals must be identified?', 'What boundary, access, monitoring and emergency evidence needs their review?', 'Who coordinates the hold, informs affected shifts and verifies authorised clearance before reopening?'],
    screen: '/permits',
  },
  {
    id: 'gas-test', title: 'Atmospheric test record review',
    example: '[TRAINING DATA] Sump S4 has an upper access and a side pocket. At 08:10 the authorised tester recorded the upper sampling port on instrument G7 while ventilation was running. The synthetic readings were oxygen 20.7% by volume, carbon monoxide 3 parts per million, hydrogen sulphide below the fictional display limit of 1 part per million, and flammable gas 0% of the lower explosive limit at that point. Tester, functional check and calibration record references were logged. The side pocket had no documented sample, and the process inflow changed after the readings. The supervisor recorded the gaps and referred the entry permit back for competent reassessment. The missing sample was left unknown.',
    fields: ['Which fictional space, geometry, inflows, conditions and permit scope apply?', 'Which authorised tester, instrument, channels, units, instrument checks, times and sampling locations are recorded?', 'What measured results, missing points, changes and uncertainties remain, using clearly invented training readings only?', 'Who reviews the assessed criteria and authorised entry, communication, rescue and retest arrangements?'],
    screen: '/permits',
  },
  {
    id: 'mentor-request', title: 'Request a supervised field assessment',
    example: '[TRAINING DATA] A learner who completed the fictional scaffold-change scenario requested supervised assessment of recognising and reporting altered access from a safe observation point. The request identifies the task, role boundary, proposed site and the online evidence reference. The training coordinator must verify an authorised mentor, supervision arrangements, scope and suitable field opportunity. This entry records a request. A separate authorised mentor records any actual assessment, date and supporting evidence.',
    fields: ['Which practical skill, role limit and site scope do you want assessed?', 'What classroom or simulation evidence supports your request?', 'What suitable field conditions, authorised mentor and arrangements must be confirmed?', 'What observable evidence should the mentor collect before deciding the outcome?'],
  },
  {
    id: "exit-route", title: "Workshop Exit E2 observation",
    example: "At 2:15 pm, cartons left in the marked aisle blocked the route from the workbench to Exit E2. A delivery vehicle also obstructed the outside path to assembly. People evacuating could be trapped at either point. I told the shift supervisor from a safe location. The facilities lead will walk the whole route and observe the next delivery to verify the revised parking arrangement.",
    fields: ["Which observable act occurred? Record the time and location.", "Identify both physical obstructions and who could be exposed.", "What delivery-layout or scheduling failure would you investigate, and whom would you notify?", "The cartons are moved. A photo shows the doorway is clear. What must still be physically checked, by whom, before closure?"],
  },
  {
    id: "report-rewrite", title: "Rewrite an unclear safety report",
    example: "Weak report · Area unsafe. Revised report · At 10:20 am on the fictional Bay D packing route, a loose strip of flooring curled across the workplace exit. Two packers approached with a trolley. I warned them from the clear landing and informed the shift supervisor. After repair, the area owner will walk the route with the trolley and assess it again during the next wash.",
    fields: ["Rewrite “area unsafe”. Where and when did you observe the problem?", "What did you actually see, and who was exposed?", "What did you do from safety and whom did you inform?", "Who will verify the fix in the workplace and what record will support closure?"],
  },
];
