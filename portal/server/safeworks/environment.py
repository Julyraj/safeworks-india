"""Environmental register definitions and measurement validation shared by both portal screens."""

from datetime import date
from decimal import Decimal, InvalidOperation


def field(key, label, kind="text", *, optional=False, choices=()):
    return {"key": key, "label": label, "type": kind, "required": not optional, "choices": list(choices)}


def choice(key, label, *choices):
    return field(key, label, "select", choices=choices)


def register(title, tag, *fields, due=None):
    return {"title": title, "tagLabel": tag, "fields": list(fields), "dueField": due}


TREATMENT = [
    field("shift", "Shift or reporting interval"),
    field("inflow", "Inlet volume (m³)", "quantity"),
    field("treated", "Treated volume (m³)", "quantity"),
    field("reuse", "Reused volume (m³)", "quantity"),
    field("discharge", "Discharged volume (m³)", "quantity"),
    field("outlet", "Discharge or reuse destination"),
    field("sludge", "Sludge removed (kg, wet basis)", "quantity", optional=True),
    field("source", "Meter or logbook reference"),
    choice("condition", "Plant condition", "Operating", "Partly operating", "Out of service"),
]
METRICS = {
    "Freshwater withdrawn": "m³",
    "Water reused": "m³",
    "Electricity consumed": "kWh",
    "Renewable electricity consumed": "kWh",
    "Waste generated": "kg",
    "Waste recovered": "kg",
    "Scope 1 emissions": "tCO₂e",
    "Scope 2 emissions (location-based)": "tCO₂e",
    "Scope 2 emissions (market-based)": "tCO₂e",
    "Scope 3 emissions": "tCO₂e",
    "Worker training": "person-hours",
    "Worker hours": "person-hours",
    "Worker grievances received": "count",
    "Worker grievances resolved": "count",
    "Ethics training participants": "count",
    "Governance audit findings closed": "count",
}
REGISTERS = {
    "stp": register("Sewage treatment plant (STP)", "Plant or train ID", *TREATMENT),
    "etp": register("Effluent treatment plant (ETP)", "Plant or train ID", *TREATMENT),
    "sample": register(
        "Water, effluent and chemical monitoring",
        "Sample or laboratory ID",
        choice(
            "medium",
            "Sample medium",
            "STP inlet",
            "STP outlet",
            "ETP inlet",
            "ETP outlet",
            "Surface water",
            "Groundwater",
            "Stormwater",
            "Drinking water",
            "Soil",
            "Other",
        ),
        field("point", "Sampling point"),
        field("parameter", "Parameter or chemical analysed"),
        choice("qualifier", "Laboratory result", "Measured", "Below reporting limit", "Not quantified"),
        field("value", "Measured result", "number", optional=True),
        field("reportingLimit", "Laboratory reporting limit", "quantity", optional=True),
        field("unit", "Unit for the result and both limits"),
        field("minimum", "Site lower limit", "number", optional=True),
        field("maximum", "Site upper limit", "number", optional=True),
        field("basis", "Consent condition or approved specification", optional=True),
        field("source", "Laboratory report or field instrument reference"),
    ),
    "release": register(
        "Spills and chemical pollution",
        "Release or incident reference",
        field("substance", "Substance or product"),
        field("location", "Location and source"),
        choice(
            "medium",
            "Affected medium",
            "Soil",
            "Drain",
            "Surface water",
            "Groundwater",
            "Air",
            "Contained on site",
            "Under assessment",
        ),
        field("amount", "Estimated amount", "quantity", optional=True),
        field("unit", "Amount unit", optional=True),
        field("response", "Response and notifications recorded"),
        field("owner", "Follow-up owner"),
    ),
    "chemical": register(
        "Chemical inventory and SDS",
        "Inventory or storage ID",
        field("product", "Chemical or product"),
        field("location", "Storage location"),
        field("quantity", "Stock quantity", "quantity"),
        choice("unit", "Stock unit", "kg", "L", "m³", "cylinders", "containers"),
        field("sds", "Controlled SDS number and revision"),
        field("controls", "Storage, segregation and containment inspection"),
        field("owner", "Custodian"),
        field("due", "Next review", "date"),
        due="due",
    ),
    "trees": register(
        "Trees and greenbelt",
        "Permanent tree tag",
        field("species", "Species"),
        field("location", "Plot, coordinates or mapped location"),
        choice("status", "Tree status", "Planted", "Established", "Under care", "Dead", "Removed"),
        field("work", "Condition and maintenance recorded"),
        field("permission", "Permission or replacement reference", optional=True),
        field("due", "Next inspection", "date", optional=True),
        due="due",
    ),
    "fire": register(
        "Fire protection equipment and impairments",
        "Equipment or system tag",
        choice(
            "equipment",
            "System",
            "Extinguisher",
            "Hydrant",
            "Fire pump",
            "Alarm and detection",
            "Sprinkler",
            "Emergency lighting",
            "Other",
        ),
        field("location", "Location"),
        choice("status", "Inspection outcome", "In service", "Impaired", "Restored"),
        field("source", "Inspection or impairment log reference"),
        field("followup", "Findings, interim arrangements or restoration evidence"),
        field("due", "Next inspection or restoration review", "date"),
        due="due",
    ),
    "drill": register(
        "Fire and evacuation drills",
        "Drill reference",
        field("location", "Location and scenario"),
        field("participants", "People participating", "count"),
        field("rollcall", "Accountability outcome"),
        field("findings", "Findings and improvement actions"),
        field("owner", "Drill lead"),
    ),
    "waste": register(
        "Waste, sludge and manifests",
        "Consignment or batch reference",
        field("stream", "Waste stream or code"),
        choice(
            "category",
            "Category",
            "Hazardous waste",
            "STP sludge",
            "ETP sludge",
            "Non-hazardous waste",
            "E-waste",
            "Battery waste",
            "Other",
        ),
        field("quantity", "Quantity", "quantity"),
        choice("unit", "Unit", "kg", "tonnes", "L", "m³"),
        field("route", "Storage, reuse, treatment or disposal route"),
        field("receiver", "Storage location or receiving facility"),
        field("source", "Manifest, authorisation or weighbridge reference"),
    ),
    "air_noise": register(
        "Air emissions and boundary noise",
        "Monitoring report ID",
        choice("medium", "Monitoring type", "Stack emission", "Ambient air", "Boundary noise"),
        field("point", "Monitoring point and averaging period"),
        field("parameter", "Parameter"),
        choice("qualifier", "Result type", "Measured", "Below reporting limit", "Not quantified"),
        field("value", "Measured result", "number", optional=True),
        field("reportingLimit", "Laboratory reporting limit", "quantity", optional=True),
        field("unit", "Unit for the result and both limits"),
        field("minimum", "Site lower limit", "number", optional=True),
        field("maximum", "Site upper limit", "number", optional=True),
        field("basis", "Consent or approved specification", optional=True),
        field("source", "Report or instrument reference"),
    ),
    "consent": register(
        "Environmental consents, clearances and fire NOCs",
        "Stable approval or facility reference",
        choice(
            "approval",
            "Approval type",
            "Consent to establish",
            "Consent to operate",
            "Environmental clearance",
            "Waste authorisation",
            "Groundwater permission",
            "Tree permission",
            "Fire NOC",
            "Other site approval",
        ),
        field("authority", "Issuing authority"),
        field("number", "Application or approval number"),
        field("scope", "Activity, conditions and location"),
        choice(
            "status",
            "Authority status",
            "Application prepared",
            "Submitted",
            "Granted",
            "Refused",
            "Expired",
            "Closed",
        ),
        field("expires", "Expiry on the issued document", "date", optional=True),
        field("owner", "Responsible person"),
        field("due", "Next filing or condition review", "date", optional=True),
        due="due",
    ),
    "esg": register(
        "ESG performance and BRSR evidence",
        "Reporting boundary or business unit",
        choice("metric", "Indicator", *METRICS),
        field("start", "Reporting period start", "date"),
        field("end", "Reporting period end", "date"),
        field("amount", "Reported quantity", "quantity"),
        field("method", "Calculation method or emissions factor source"),
        field("source", "Bill, meter, HR register or audit evidence reference"),
        field("owner", "Data owner"),
    ),
}

REFERENCES = {
    "CPCB environmental discharge standards": "https://www.cpcb.nic.in/GeneralStandards.pdf",
    "SEBI BRSR Core": "https://www.sebi.gov.in/legal/circulars/jul-2023/brsr-core-framework-for-assurance-and-esg-disclosures-for-value-chain_73854.html",
    "SEBI BRSR assessment and value-chain update": "https://www.sebi.gov.in/legal/circulars/mar-2025/measures-to-facilitate-ease-of-doing-business-with-respect-to-framework-for-assurance-or-assessment-esg-disclosures-for-value-chain-and-introduction-of-voluntary-disclosure-on-green-credits_93102.html",
    "PARIVESH environmental clearances": "https://parivesh.nic.in/",
    "Tamil Nadu Pollution Control Board waste authorisations": "https://www.tnpcb.gov.in/hazardousWaste.php",
    "Tamil Nadu Fire and Rescue Services": "https://www.tnfrs.tn.gov.in/",
}


def validate_values(kind, submitted, recorded_on):
    if kind not in REGISTERS:
        raise ValueError("Choose a register.")
    fields = REGISTERS[kind]["fields"]
    if submitted.keys() - {f["key"] for f in fields}:
        raise ValueError("An unknown field was submitted.")
    values = {}
    for f in fields:
        key, typ = f["key"], f["type"]
        val = submitted.get(key, "").strip()
        if not val:
            if f["required"]:
                raise ValueError("Complete the field “" + f["label"] + "”.")
            continue
        if typ in {"quantity", "count", "number"}:
            try:
                n = Decimal(val)
                if not n.is_finite() or not -12 <= n.as_tuple().exponent <= 18 or n.copy_abs() > Decimal("1e18"):
                    raise ValueError()
                if typ in {"quantity", "count"} and n < 0 or typ == "count" and n != n.to_integral_value():
                    raise ValueError()
            except (ValueError, InvalidOperation):
                raise ValueError("Enter a valid number for “" + f["label"] + "”.") from None
            val = format(n, "f")
        elif typ == "date":
            val = date.fromisoformat(val).isoformat()
        elif typ == "select" and val not in f["choices"]:
            raise ValueError("Choose an available option for “" + f["label"] + "”.")
        values[key] = val
    result = None
    if kind in {"sample", "air_noise"}:
        lo, hi = (Decimal(values[k]) if k in values else None for k in ("minimum", "maximum"))
        if lo is not None and hi is not None and lo > hi:
            raise ValueError("The lower limit exceeds the upper limit.")
        if (lo is not None or hi is not None) and not values.get("basis"):
            raise ValueError("Identify the source of the site limit.")
        if values["qualifier"] == "Measured" and "value" not in values:
            raise ValueError("Enter the measured result.")
        if values["qualifier"] != "Measured" and "value" in values:
            raise ValueError("A measured value needs a measured laboratory result.")
        if values["qualifier"] == "Below reporting limit" and "reportingLimit" not in values:
            raise ValueError("Enter the laboratory reporting limit.")
        result = "Review required"
        if "value" in values and (lo is not None or hi is not None):
            x = Decimal(values["value"])
            outside = (lo is not None and x < lo) or (hi is not None and x > hi)
            result = "Outside recorded limits" if outside else "Within recorded limits"
    if kind == "esg":
        if values["start"] > values["end"] or values["end"] > recorded_on.isoformat():
            raise ValueError(
                "The reporting period must end on or before the record date and after or on its start."
            )
        if METRICS[values["metric"]] == "count" and Decimal(values["amount"]) % 1:
            raise ValueError("This indicator requires a whole count.")
    if kind == "release" and ("unit" in values) != ("amount" in values):
        raise ValueError("Record the estimated amount and its unit together.")
    return values, result


def followup_date(kind, values):
    dates = [values.get(REGISTERS[kind]["dueField"])]
    if kind == "consent":
        if values["status"] == "Closed":
            return None
        dates.append(values.get("expires"))
    if kind == "trees" and values["status"] == "Removed":
        return None
    return min((date.fromisoformat(v) for v in dates if v), default=None)
