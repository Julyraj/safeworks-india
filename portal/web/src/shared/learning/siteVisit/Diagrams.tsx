import { useId, type ReactNode } from "react";
import "./diagrams.css";

type Drawing = {
  title: string;
  description: string;
  caption: string;
  height: number;
  picture: ReactNode;
};

function exitRoute(hatching: string): Drawing {
  return {
    title: "The route through Exit E2",
    description: "A dashed route leads from a workbench through Exit E2 and across the yard to the assembly point. Cartons block the workshop side. A vehicle obstructs the same route outside.",
    caption: "Trace the dashed line from the bench to the assembly point. A photograph taken at the door can leave the vehicle in the yard outside the frame.",
    height: 204,
    picture: <>
      <rect className="visit-dg-zone" x="6" y="5" width="248" height="92" rx="5" />
      <text className="visit-dg-area" x="15" y="23">Workshop</text>
      <path className="visit-dg-route dashed" d="M70 59 H135 V178 H203" />
      <path className="visit-dg-route" d="m196 173 7 5-7 5" />
      <rect className="visit-dg-object" x="15" y="45" width="59" height="28" rx="3" />
      <text x="44" y="64" textAnchor="middle">Bench</text>
      <text x="127" y="36" textAnchor="middle">Cartons</text>
      <rect className="visit-dg-hazard" x="109" y="47" width="34" height="24" fill={hatching} />
      <path className="visit-dg-solid" d="M6 97 H105 M160 97 H254" />
      <path className="visit-dg-leader" d="M105 97 V79" />
      <text x="167" y="88">Exit E2</text>
      <text className="visit-dg-area" x="15" y="119">Yard</text>
      <g className="visit-dg-hazard" fill={hatching}>
        <rect x="103" y="133" width="46" height="22" rx="2" />
        <path d="M149 139 h12 l5 7 v9 h-17z" />
      </g>
      <circle className="visit-dg-ink-fill" cx="114" cy="156" r="3" />
      <circle className="visit-dg-ink-fill" cx="154" cy="156" r="3" />
      <text x="172" y="150">Vehicle</text>
      <circle className="visit-dg-destination" cx="215" cy="178" r="7" />
      <text x="247" y="198" textAnchor="end">Assembly point</text>
    </>,
  };
}

function floorOpening(): Drawing {
  return {
    title: "An opening in the upper floor",
    description: "Side view. The upper floor ends at each side of an unprotected opening. An arrow through the gap points to the level below.",
    caption: "Look across the floor line from a protected position. A person or a dropped tool can pass through the gap even when the change of level looks small.",
    height: 167,
    picture: <>
      <text className="visit-dg-area" x="14" y="23">Upper floor</text>
      <text x="132" y="44" textAnchor="middle">Opening</text>
      <path className="visit-dg-leader" d="M132 49 V61" />
      <rect className="visit-dg-object" x="11" y="70" width="94" height="15" />
      <rect className="visit-dg-object" x="158" y="70" width="92" height="15" />
      <path className="visit-dg-warning" d="M105 69 V86 M158 69 V86" />
      <path className="visit-dg-warning dashed" d="M132 74 V116" />
      <path className="visit-dg-warning" d="m126 110 6 8 6-8" />
      <rect className="visit-dg-object" x="11" y="130" width="239" height="12" />
      <text className="visit-dg-area" x="14" y="161">Level below</text>
    </>,
  };
}

function scaffold(): Drawing {
  return {
    title: "A changed scaffold bay",
    description: "Front view of two scaffold bays. The inspection tag still hangs on the left post, but the top rail across the right bay is missing. A dashed line marks the gap.",
    caption: "Compare the two bays from ground level. Tell the scaffold supervisor which bay changed so a competent inspector can reassess it before use.",
    height: 172,
    picture: <>
      <text x="182" y="22" textAnchor="middle">Missing top rail</text>
      <path className="visit-dg-leader" d="M183 28 V44" />
      <path className="visit-dg-solid" d="M37 44 V148 M127 44 V148 M221 44 V148 M37 52 H127 M37 75 H221" />
      <path className="visit-dg-warning dashed" d="M134 52 H215" />
      <rect className="visit-dg-object" x="31" y="94" width="196" height="9" />
      <path className="visit-dg-leader" d="m39 105 86 37 m0-37-86 37 m90-37 89 37 m0-37-89 37 M30 149 H245" />
      <path className="visit-dg-object" d="m16 62 15 0 5 5-5 5v17H16z" />
      <path className="visit-dg-leader" d="M21 90 V153" />
      <text x="14" y="168">Inspection tag still displayed</text>
    </>,
  };
}

function pedestrianRoute(hatching: string): Drawing {
  return {
    title: "A shortcut through a reversing bay",
    description: "Plan view. A forklift reverses toward a shaded possible blind area. A shortcut crosses this area. A barrier separates the marked pedestrian route below from the loading bay.",
    caption: "The arrow at the forklift shows reversing movement. Follow the designated pedestrian route behind the barrier. Sight lines change with the vehicle, its load and its position.",
    height: 187,
    picture: <>
      <rect className="visit-dg-zone" x="6" y="5" width="248" height="113" rx="5" />
      <text className="visit-dg-area" x="13" y="22">Loading bay</text>
      <path d="m169 54-83-27-23 67 106-19z" fill={hatching} className="visit-dg-hazard" />
      <path className="visit-dg-solid dashed" d="M102 32 V96" />
      <path className="visit-dg-warning" d="m97 59 11 11 m0-11-11 11" />
      <text x="118" y="22">Shortcut</text>
      <path className="visit-dg-leader" d="m119 25-14 12" />
      <path className="visit-dg-solid" d="M163 65 H136 m7-5-7 5 7 5" />
      <rect className="visit-dg-object" x="171" y="48" width="39" height="31" rx="6" />
      <rect className="visit-dg-plain" x="189" y="51" width="15" height="25" rx="2" />
      <path className="visit-dg-solid" d="M211 48 V79 M211 54 H240 M211 74 H240" />
      <text x="13" y="110">Blind area</text>
      <path className="visit-dg-leader" d="m66 101 9-13" />
      <text x="170" y="102">Forklift</text>
      <path className="visit-dg-solid" d="M11 129 H249 M25 124 V134 M82 124 V134 M169 124 V134 M233 124 V134" />
      <text x="116" y="119" textAnchor="middle">Barrier</text>
      <path className="visit-dg-route" d="M23 151 H236 m-7-5 7 5-7 5" />
      <text x="130" y="178" textAnchor="middle">Pedestrian route</text>
    </>,
  };
}

function treatmentPlant(sewage: boolean): Drawing {
  const inlet = sewage ? "Sewage inlet" : "Industrial inlet";
  return {
    title: sewage ? "Where sewage and sludge go" : "Where effluent and sludge go",
    description: `${inlet} feeds treatment. Sludge leaves for separate management. Treated water reaches the outlet and follows an approved reuse or discharge route where the site permits it.`,
    caption: sewage
      ? "Domestic wastewater enters the works. Track sludge separately from the treated water. The plant plan and consent identify the monitoring points and approved destinations."
      : "The inlet receives the industrial streams specified for this plant. Check the flow diagram and consent for the actual outlets, sampling points, sludge arrangements and permitted uses.",
    height: 220,
    picture: <>
      <path className="visit-dg-flow" d="M83 38 V54 m-5-6 5 6 5-6 M83 91 V108 m-5-6 5 6 5-6 M150 74 H173 m-6-5 6 5-6 5 M83 147 V157 H66 V170 m-5-6 5 6 5-6 M83 157 H194 V170 m-5-6 5 6 5-6" />
      <rect className="visit-dg-node" x="14" y="6" width="137" height="32" rx="5" />
      <rect className="visit-dg-node" x="14" y="58" width="137" height="33" rx="5" />
      <rect className="visit-dg-object" x="178" y="58" width="72" height="33" rx="5" />
      <rect className="visit-dg-node" x="14" y="112" width="137" height="35" rx="5" />
      <text x="83" y="27" textAnchor="middle">{inlet}</text>
      <text x="83" y="80" textAnchor="middle">Treatment</text>
      <text x="214" y="80" textAnchor="middle">Sludge</text>
      <text x="83" y="135" textAnchor="middle">Treated outlet</text>
      <rect className="visit-dg-node" x="9" y="174" width="113" height="42" rx="5" />
      <rect className="visit-dg-node" x="135" y="174" width="117" height="42" rx="5" />
      <text textAnchor="middle"><tspan x="65" y="192">Approved</tspan><tspan x="65" y="208">reuse</tspan></text>
      <text textAnchor="middle"><tspan x="194" y="192">Approved</tspan><tspan x="194" y="208">discharge</tspan></text>
    </>,
  };
}

export function LessonDiagram({ topic }: { topic: string }) {
  const id = `visit-diagram-${useId().replace(/:/g, "")}`;
  const hatching = `url(#${id}-hatch)`;
  let drawing: Drawing;
  switch (topic) {
    case "exits": drawing = exitRoute(hatching); break;
    case "height": drawing = floorOpening(); break;
    case "scaffold": drawing = scaffold(); break;
    case "vehicles": drawing = pedestrianRoute(hatching); break;
    case "stp": case "etp": drawing = treatmentPlant(topic === "stp"); break;
    default: return null;
  }
  return <figure className="visit-diagram">
    <svg viewBox={`0 0 260 ${drawing.height}`} role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-description`} focusable="false">
      <title id={`${id}-title`}>{drawing.title}</title>
      <desc id={`${id}-description`}>{drawing.description}</desc>
      <defs>
        <pattern id={`${id}-hatch`} patternUnits="userSpaceOnUse" width="7" height="7">
          <rect className="visit-dg-hatch-bg" width="7" height="7" />
          <path className="visit-dg-hatch-line" d="M-2 2 2-2 M0 7 7 0 M5 9 9 5" />
        </pattern>
      </defs>
      {drawing.picture}
    </svg>
    <figcaption><strong>{drawing.title}</strong><p>{drawing.caption}</p></figcaption>
  </figure>;
}
