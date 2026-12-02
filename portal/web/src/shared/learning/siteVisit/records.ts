import { officerRecords } from "./officerRecords";
export const recordTemplates: {
  id: string;
  title: string;
  example: string;
  fields: string[];
  screen?: string;
}[] = [
  {
    id: 'observation', title: 'Safety observation',
    example: 'Morning shift, packing ramp R2. Wash water covered the lower turn used by trolley handlers. A handler approached with a loaded trolley. I waited on the dry landing, warned the handler and told the packing supervisor. The supervisor restricted access. Check the drainage and the route during the next wash.',
    fields: ['When and exactly where did you make the observation?', 'What did you see and who could be exposed?', 'What did you do from safety and whom did you inform?', 'Who will check the route and what will show that it is safe to use?'],
    screen: '/reports',
  },
  {
    id: 'near-miss', title: 'Near-miss report',
    example: 'Afternoon shift, stores aisle C. A carton fell from the upper shelf and landed beside a picker. The picker reported no contact. I saw the carton land. A witness said it had been pushed from behind, which still needs checking. The stores lead kept people out of the aisle and preserved the shelf condition. The safety lead will review storage and interview both workers.',
    fields: ['What event occurred, where and when?', 'Who narrowly avoided harm and what was the possible consequence?', 'Which facts did you witness and what still needs confirmation?', 'Who protected the area, received the report and will investigate?'],
    screen: '/investigations',
  },
  {
    id: 'incident', title: 'Incident or accident report',
    example: 'At evening dispatch a reversing lorry struck the corner of an empty shelter at Bay C. The guard saw the impact. The shelter was damaged and no person reported contact. The bay supervisor stopped movements around the shelter and informed the site incident lead. The lead preserved the camera time reference and requested an engineering check before the bay reopens.',
    fields: ['What happened and in what order?', 'What actual and possible harm or damage is known?', 'Which controls were put in place and who received the report?', 'Which evidence needs preserving, who owns follow-up and what remains unknown?'],
    screen: '/investigations',
  },
  {
    id: 'injury', title: 'Injury and first-aid referral',
    example: 'At the packing bench on morning shift, a packer reported a cut while handling damaged strapping. The supervisor called the designated first aider and secured the work area. The first aider took over the care record. The safety lead retained the packaging and is checking the receiving controls. General shift notes identify the task and the referral without private treatment details.',
    fields: ['When and where did the task occur?', 'What factual injury or complaint was reported and by whom, using a fictional role?', 'Who summoned care, who took over and where is the restricted record held?', 'What worksite evidence should the safety team examine?'],
    screen: '/investigations',
  },
  {
    id: 'illness', title: 'Confidential occupational-health referral',
    example: 'A fictional finisher reported recurring discomfort during dusty sanding tasks at the night-shift booth. The worker was offered the site’s confidential occupational-health contact. The area supervisor received the task and exposure circumstances so the dust controls could be checked. Clinical details stayed with authorised health staff. The hygienist will review the work pattern and controls. The clinician assesses any relationship with work.',
    fields: ['Which fictional job, task, shift and potential exposure are relevant?', 'How was the concern raised and where will the confidential referral go?', 'What minimum exposure information does the supervisor need for prevention?', 'Who will assess the workplace and who manages confidential clinical follow-up?'],
  },
  {
    id: 'environment-incident', title: 'Environmental incident or unusual result',
    example: 'Afternoon delivery, west fuel bay. A sheen was visible beside stormwater inlet S3. The liquid and its source were unconfirmed. I stayed on the designated walkway and alerted the area controller. The environmental lead recorded the weather, drain destination and response-team reference. They will check the pathway, source evidence and applicable site notification conditions before recording closure.',
    fields: ['Where, when and under what site or weather conditions was the issue seen?', 'Which source, pathway and receptor are known or uncertain?', 'What did you observe, what remains unconfirmed and who was alerted?', 'Who checks response evidence, the applicable consent or reporting duty and closure?'],
    screen: '/environment',
  },
  {
    id: 'drill', title: 'Emergency drill and debrief',
    example: 'Planned evacuation drill at the workshop, afternoon shift. The coordinator tested visitor accountability while a delivery crew was on site. Workshop staff reached the assigned point. A visitor appeared on the gate register but was missing from the first tally. The controller reconciled the visitor with their escort. The security lead will test the revised visitor handover at another drill and record whether the first tally agrees with the register.',
    fields: ['What exercise, area, shift and objective were agreed?', 'Which roles and groups took part and what did observers see?', 'Which discrepancy was found and how was it resolved during the exercise?', 'Who owns the improvement and what later exercise will test it?'],
    screen: '/site-forms',
  },
  {
    id: 'corrective-action', title: 'Corrective action',
    example: 'Repeated finding at Dock Gate DG1. Pallets stored within the swing path damaged the gate spring. The supervisor protected the crossing and maintenance repaired the spring. Logistics will relocate and mark pallet overflow before the next dispatch peak. The action owner will provide the updated layout and evidence from the first busy shift. An independent verifier is assigned.',
    fields: ['Which finding recurred and what evidence identifies its cause?', 'What immediate correction or interim protection is in place?', 'What change addresses that cause, who owns it and when is it due?', 'What evidence is due and who will verify effectiveness?'],
    screen: '/actions',
  },
  {
    id: 'effectiveness', title: 'Independent effectiveness check',
    example: 'A supervisor outside the repair team observed Dock Gate DG1 during the next afternoon dispatch. Pallets remained in the new overflow space and the gate closed freely on repeated normal passages. The verifier recorded the shift, layout revision and observations, then accepted the action with a later busy-shift follow-up. A renewed obstruction will reopen the finding.',
    fields: ['Which action and original failure are you checking?', 'Who is the independent verifier and under what representative conditions was the check made?', 'What direct evidence shows the control succeeds or fails?', 'What is the decision, next check or condition for reopening?'],
    screen: '/actions',
  },
  {
    id: 'permit-review', title: 'Permit review and handback',
    example: 'Fictional mechanical permit for Pump P4, morning shift. The requester described an inspection of the coupling and the issuer identified the equipment and recorded its isolation reference. The performing supervisor accepted the scope after the joint work-point check. A second open job also depends on the isolation. P4 crew accounted for tools and people at handback. The issuer retained the shared isolation for the second job and recorded the outstanding dependency.',
    fields: ['Which task, asset, location, validity and revision apply?', 'Who requests, issues, accepts and physically verifies prerequisites?', 'Which other jobs, isolations or changed conditions affect this permit?', 'What is the handback decision, what remains protected and who can release the equipment?'],
    screen: '/permits',
  },
  {
    id: 'inspection', title: 'Inspection finding',
    example: 'Workshop exit E2, delivery shift. The delivery-use inspection covers the full route to assembly. The internal doorway was clear but a van occupied the external path. The shift lead arranged access control and assigned the delivery supervisor to relocate the bay. A verifier will follow the route during the next delivery and record the result before closure.',
    fields: ['What is the scope, condition of use and inspection reference?', 'What did you actually check and what defect remains?', 'Who was exposed and what interim action was taken?', 'Who owns the change and how will it be verified during use?'],
    screen: '/inspections',
  },
  {
    id: 'handover-note', title: 'Shift and contractor handover',
    example: 'At the change to night shift at PH2, the day lead reported Valve V7 unavailable under an open maintenance permit. The contractor still held the job and the remote radio check had failed. The incoming operations lead repeated the restrictions back, retained access controls and referred lone visits to the duty supervisor. The supervisor will confirm communications before authorising further visits.',
    fields: ['Which area, shift, equipment and contractors are affected?', 'What work is open and which isolation or restriction remains?', 'What has changed and which decisions are outstanding?', 'Who received and acknowledged the handover, and who checks the next action?'],
    screen: '/shift-reports',
  },
  ...officerRecords
];
