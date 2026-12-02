import { groups, quiz, type VisitLesson } from "./model";

export type Module = Exclude<keyof typeof groups, "Advanced">;
export const moduleIds = Object.keys(groups).filter((key): key is Module => key !== "Advanced");
export const prerequisites: Record<Module,string[]> = {
  Basics: [], A: ["safety","danger"], B: ["height","controls"], C: ["risk-basics","danger"],
  D: ["controls","danger"], E: ["risk-basics","danger"], F: ["entry","controls"],
  G: ["risk-basics","reporting"], H: ["permits","chemicals"], I: ["exits","permits"],
  J: ["risk-basics","controls"], K: ["chemicals","reporting"], L: ["events","permits"],
  M: ["permit-families","handover"], N: ["conveyor","change-review"], O: ["events","inspection-closure"],
  P: ["reporting","permit-families"], Q: ["etp","treatment-readings"], R: ["risk-basics","noise"],
  S: ["tools","controls"], T: ["audit-review","statutory","esg-assurance"],
};
export function roleLevel(group: Module) {
  if (["N","O","P","Q","R","S","T"].includes(group)) return "Fresher, supervisor and specialist or EHS lead";
  return group === "Basics" ? "Fresher" : "Fresher and supervisor";
}

export const gate: VisitLesson = {
  id:"gate-arrival",group:"A",title:"Arriving at the security gate",
  summary:"The gate controller checks who is arriving and how they will reach induction safely.",
  tags:"visitor arrival gate contractor public footpath vehicle reversing induction security access PPE",
  meaning:"Visitors and contractors need an agreed route, escort and emergency instructions before entering the work area.",
  example:"At the fictional East Gate, a contractor arrives on foot. A delivery lorry covers the painted walking line. The guard points across the turning area towards induction.",
  harm:"The driver can lose sight of someone beside the cab as the vehicle turns.",
  act:"A visitor starts to cross when the guard gestures from the far side.",
  condition:"The walking route passes through the turning area and the waiting area has no secure crossing.",
  cause:"A temporary delivery diversion has moved heavy traffic onto the marked approach.",
  before:"Identify the protected waiting place, your escort and the route to induction.",
  during:"Wait behind the barrier and tell the gate controller that the normal route is blocked.",
  change:"After a delivery diversion, ask the controller for a protected route before moving.",
  authority:"The new arrival can stay clear and raise the issue. The gate controller and traffic supervisor organise access.",
  report:"East Gate, morning delivery. A lorry covers the pedestrian line. I waited behind the barrier and informed the gate controller.",
  verify:"The gate supervisor walks the revised route and observes an arrival during a delivery.",
  rule:"",
  recognition:quiz("Who is exposed at the gate?",["Both the contractor and people walking past the entrance","The turning vehicle crosses both routes."],["Only the driver","The cab can shield the driver while hiding pedestrians."],["Only permanent staff","Visitors and the public can enter the vehicle’s path."]),
  decision:quiz("How do you reach induction?",["Wait in the protected area and ask the controller for an escorted route","The controller can arrange separation before you move."],["Walk behind the reversing vehicle","The rear of the vehicle can be a blind spot."],["Step out and raise a hand","A gesture cannot confirm that the driver sees you."]),
  transfer:quiz("How should the supervisor check a changed delivery layout?",["Observe a delivery and trace the whole pedestrian route","This checks the crossing while traffic is actually present."],["Look at yesterday’s map","The diversion changed the site."],["Count high-visibility jackets","A jacket cannot create a protected crossing."]),
};
