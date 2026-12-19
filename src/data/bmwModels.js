// Curated UK-market BMW knowledge base (F/G/I generations, roughly 2011 onward).
//
// This table powers *estimated* BMW model info derived from the DVLA/DVSA
// registration lookup: badge/model text, year of manufacture, fuel type and
// engine capacity. It is NOT a VIN build record and cannot identify factory
// options, paint codes or exact build dates.
//
// Year windows mark when an engine was offered and deliberately overlap around
// facelifts and engine changeovers (e.g. N47 -> B47, N20 -> B48). A matcher
// should return every candidate whose window fits rather than guessing.
//
// Engine/chassis issues are shared between models to avoid duplication. Use
// `getBmwModelIssues` to collect the deduplicated list for a matched model.

const issue = (title, detail, severity = "moderate") => ({
  title,
  detail,
  severity,
});

// ---------------------------------------------------------------------------
// Engine families and their known issues
// ---------------------------------------------------------------------------

const N47D20_ISSUES = [
  issue(
    "Timing chain wear",
    "The rear-mounted chain can stretch and rattle on cold start; failure is an engine-out job. Highest risk on pre-2011 and high-mileage cars.",
    "major"
  ),
  issue(
    "Swirl flaps",
    "Intake swirl flaps can break up and be ingested; many owners fit blanking plates as a preventative fix."
  ),
  issue(
    "EGR and DPF clogging",
    "Short urban journeys carbon up the EGR valve and block the DPF, leading to limp mode and repeated regens."
  ),
  issue(
    "Injector seal leaks",
    "Leaking injector seals cause rough running and carbon build-up around the injectors."
  ),
];

const B47_ISSUES = [
  issue(
    "EGR cooler leaks",
    "Coolant loss from a cracked EGR cooler is a known fault and can lead to overheating if ignored.",
    "major"
  ),
  issue(
    "Timing chain check",
    "Much stronger than the N47, but listen for cold-start rattle on high-mileage examples."
  ),
  issue(
    "DPF and EGR clogging",
    "Short trips still carbon up the EGR and DPF; regular longer runs help."
  ),
  issue(
    "Oil leaks",
    "Rocker cover and oil filter housing gaskets harden with age and leak onto hot parts."
  ),
];

const N57D30_ISSUES = [
  issue(
    "Timing chain wear",
    "Rear-mounted chain can stretch on high-mileage cars (notably earlier N57s); replacement is engine-out.",
    "major"
  ),
  issue(
    "EGR cooler leaks",
    "Cracked EGR coolers leak coolant and can overheat the engine; check for coolant residue and loss.",
    "major"
  ),
  issue(
    "Swirl flaps",
    "Swirl flaps can fail and enter the engine; blanking plates are a common preventative fix."
  ),
  issue(
    "Oil and injector leaks",
    "Oil filter housing, vacuum pump and injector seals are regular leak points."
  ),
];

const B57D30_ISSUES = [
  issue(
    "Coolant and EGR leaks",
    "Watch for coolant loss from EGR coolers, expansion tanks and plastic coolant fittings."
  ),
  issue(
    "DPF and EGR clogging",
    "Urban use clogs the DPF and EGR; frequent short journeys shorten component life."
  ),
  issue(
    "Timing chain check",
    "More robust than the N57, but cold-start rattle on high-mileage cars is worth investigating."
  ),
  issue(
    "Oil filter housing leaks",
    "Oil filter housing and rocker cover gaskets can weep oil onto the exhaust side."
  ),
];

const N20B20_ISSUES = [
  issue(
    "Timing chain failure",
    "Chain guides wear and the chain can jump or snap, often with little warning; pre-2015 cars are highest risk and repair is costly.",
    "major"
  ),
  issue(
    "Oil leaks",
    "Valve cover, oil filter housing and front crank seal leaks are common."
  ),
  issue(
    "Coolant leaks",
    "Plastic water pump and thermostat housings become brittle and split."
  ),
  issue(
    "Turbo wastegate rattle",
    "Wastegate flap wear causes a metallic rattle on cold start and can affect boost."
  ),
  issue(
    "PCV failure",
    "A split PCV diaphragm causes rough idle, whistling and oil consumption."
  ),
];

const B48_ISSUES = [
  issue(
    "Coolant leaks",
    "Thermostat, water pump, expansion tank and brittle plastic coolant pipes are the most common fault."
  ),
  issue(
    "Oil leaks",
    "Valve cover and oil filter housing gaskets can weep with age."
  ),
  issue(
    "PCV and valve cover",
    "PCV diaphragm failure causes rough idle, whistling or oil consumption."
  ),
  issue(
    "Carbon build-up",
    "Direct injection deposits on intake valves can cause rough idle and power loss; an intake clean helps."
  ),
];

const N55B30_ISSUES = [
  issue(
    "Oil leaks",
    "Valve cover and oil filter housing gaskets leak oil onto the exhaust and are very common."
  ),
  issue(
    "Valve stem seals",
    "Worn seals cause oil consumption and blue smoke on start-up, especially on earlier cars.",
    "major"
  ),
  issue(
    "Charge pipe and wastegate",
    "The plastic charge pipe can crack; turbo wastegate rattle and boost faults are common."
  ),
  issue(
    "Water pump and thermostat",
    "Electric water pump and thermostat failures can cause sudden overheating."
  ),
  issue(
    "HPFP and injectors",
    "High-pressure fuel pump and injector faults cause long cranking, misfires and limp mode."
  ),
];

const B58B30_ISSUES = [
  issue(
    "Coolant leaks",
    "Thermostat, water pump, oil filter housing and plastic coolant fittings can leak; watch the coolant level."
  ),
  issue(
    "PCV valve",
    "PCV failure can cause rough idle, whistling or oil consumption."
  ),
  issue(
    "Oil leaks",
    "Oil filter housing and valve cover gaskets can weep with age."
  ),
  issue(
    "Ignition misfires",
    "Occasional coil pack or injector faults cause misfires; usually straightforward to diagnose."
  ),
  issue(
    "Timing chain check",
    "Very robust in practice; high-mileage cold-start rattle is rare but worth checking."
  ),
];

const N13B16_ISSUES = [
  issue(
    "Timing chain wear",
    "Chain stretch and failure is a known fault, especially on 2011-2014 cars; listen for a cold-start rattle.",
    "major"
  ),
  issue(
    "Oil consumption",
    "Piston rings and valve stem seals can lead to high oil use between services."
  ),
  issue(
    "Coolant leaks",
    "Thermostat and water pump housings are common leak points."
  ),
  issue(
    "Turbo wastegate rattle",
    "Wastegate wear causes a cold-start rattle and can affect boost control."
  ),
];

const B38_ISSUES = [
  issue(
    "Timing chain check",
    "Early B38 chains can stretch; listen for a cold-start rattle and check service history."
  ),
  issue(
    "Engine mounts",
    "Active engine mounts can fail and send vibration through the cabin."
  ),
  issue(
    "Coolant leaks",
    "Thermostat housings and expansion tanks are regular leak points."
  ),
  issue(
    "Carbon build-up",
    "Direct injection causes intake valve deposits over time."
  ),
];

const B37D15_ISSUES = [
  issue(
    "Timing chain wear",
    "Chain wear has been reported on high-mileage 1.5 diesels; listen for cold-start rattle."
  ),
  issue(
    "EGR and DPF clogging",
    "Short journeys carbon up the EGR and DPF; regular longer runs help."
  ),
  issue(
    "Injector issues",
    "Injector leak-off and rough running can appear on high-mileage cars."
  ),
  issue(
    "Coolant leaks",
    "Thermostat and coolant pipe leaks are worth checking."
  ),
];

const N52B30_ISSUES = [
  issue(
    "Oil leaks",
    "Valve cover and oil filter housing gaskets are common leak points."
  ),
  issue(
    "VANOS rattle",
    "Worn VANOS units or solenoids cause a rattle and flat spots."
  ),
  issue(
    "Valvetronic and eccentric shaft sensor",
    "Oil can wick into the eccentric shaft sensor connector, causing rough running; the Valvetronic motor can fail."
  ),
  issue(
    "Electric water pump",
    "The electric water pump fails without warning and can overheat the engine."
  ),
  issue(
    "DISA valve",
    "The intake DISA flap can rattle or fail and affect low-end torque."
  ),
];

const N54B30_ISSUES = [
  issue(
    "HPFP failure",
    "High-pressure fuel pump failure causes long cranking and limp mode.",
    "major"
  ),
  issue(
    "Injector failure",
    "Injectors fail and misfire; later index injectors are the usual fix.",
    "major"
  ),
  issue(
    "Turbo wastegate rattle",
    "Wastegate wear causes a cold-start rattle and boost issues; turbo replacement is expensive.",
    "major"
  ),
  issue(
    "Oil leaks",
    "Valve cover, oil filter housing, oil pan and rear main seals leak."
  ),
  issue(
    "Charge pipe cracking",
    "The plastic charge pipe splits under boost; an upgraded pipe is a common fix."
  ),
];

const N63B44_ISSUES = [
  issue(
    "Oil consumption and valve stem seals",
    "Valve stem seals and piston rings are a known weakness, causing heavy oil use and blue smoke.",
    "major"
  ),
  issue(
    "Turbo and coolant leaks",
    "Hot-V turbos, coolant lines and expansion tanks run hot and fail, often with expensive consequences.",
    "major"
  ),
  issue(
    "PCV and valve cover",
    "Crankcase ventilation and valve cover gasket failures cause rough running and oil leaks."
  ),
  issue(
    "Injectors and coils",
    "Injector and coil faults lead to misfires and rough running."
  ),
  issue(
    "Battery drain",
    "High standby draw can drain the battery; regular use or a trickle charger helps."
  ),
];

const S55B30_ISSUES = [
  issue(
    "Crank hub slip",
    "The friction-disc crank hub can slip on tuned or hard-driven cars, leading to timing damage.",
    "major"
  ),
  issue(
    "Rod bearings",
    "Rod bearing wear is a known risk, especially on tracked or tuned cars; oil analysis is worthwhile.",
    "major"
  ),
  issue(
    "Charge pipe and intercooler leaks",
    "Boost leaks from charge pipes and intercoolers cause power loss and fault codes."
  ),
  issue(
    "Turbo wastegate rattle",
    "Wastegate wear causes rattle and boost control issues."
  ),
  issue(
    "Oil leaks",
    "Valve cover and oil filter housing gaskets can leak."
  ),
];

const S58B30_ISSUES = [
  issue(
    "Oil and coolant leaks",
    "Valve cover, oil filter housing and coolant lines can weep with age."
  ),
  issue(
    "Boost leaks and wastegate rattle",
    "Charge pipe, intercooler and wastegate faults show up as boost loss or rattle."
  ),
  issue(
    "Carbon build-up",
    "Direct injection deposits on intake valves over time."
  ),
  issue(
    "Hard-use wear",
    "Much improved over the S55, but tracked or tuned cars should still be monitored for bearing and drivetrain wear."
  ),
];

const S63B44_ISSUES = [
  issue(
    "Oil consumption and valve stem seals",
    "Heavy oil use and blue smoke from worn valve stem seals is a known V8 hot-V issue.",
    "major"
  ),
  issue(
    "Turbo and coolant leaks",
    "Turbo coolant lines and expansion tanks run hot and fail.",
    "major"
  ),
  issue(
    "Rod bearings",
    "F10-generation M5/M6 S63 rod bearing wear is a known risk; oil analysis and service history matter.",
    "major"
  ),
  issue(
    "PCV and valve cover",
    "Crankcase ventilation and valve cover failures cause rough running and oil leaks."
  ),
  issue(
    "Injectors and HPFP",
    "High-pressure fuel pump and injector faults cause misfires and long cranking."
  ),
];

const ELECTRIC_ISSUES = [
  issue(
    "Battery degradation",
    "Usable range drops with age and fast charging; check state of health and charging history."
  ),
  issue(
    "12V battery",
    "A weak 12V battery causes odd warning messages and no-start conditions."
  ),
  issue(
    "Charging and software faults",
    "Charging interruptions and control-unit software glitches are usually fixed by dealer updates."
  ),
  issue(
    "Tyre and brake wear",
    "Instant torque wears rear tyres quickly, while brakes can seize from lack of use."
  ),
];

export const BMW_ENGINES = {
  N47D16: {
    code: "N47D16",
    family: "N47",
    fuel: "Diesel",
    capacityCc: 1598,
    cylinders: 4,
    productionYears: "2011-2015",
    commonIssues: N47D20_ISSUES,
  },
  N47D20: {
    code: "N47D20",
    family: "N47",
    fuel: "Diesel",
    capacityCc: 1995,
    cylinders: 4,
    productionYears: "2007-2015",
    commonIssues: N47D20_ISSUES,
  },
  B37D15: {
    code: "B37D15",
    family: "B37",
    fuel: "Diesel",
    capacityCc: 1499,
    cylinders: 3,
    productionYears: "2015-present",
    commonIssues: B37D15_ISSUES,
  },
  B47C20: {
    code: "B47C20",
    family: "B47",
    fuel: "Diesel",
    capacityCc: 1995,
    cylinders: 4,
    productionYears: "2015-present",
    commonIssues: B47_ISSUES,
  },
  B47D20: {
    code: "B47D20",
    family: "B47",
    fuel: "Diesel",
    capacityCc: 1995,
    cylinders: 4,
    productionYears: "2014-present",
    commonIssues: B47_ISSUES,
  },
  N57D30: {
    code: "N57D30",
    family: "N57",
    fuel: "Diesel",
    capacityCc: 2993,
    cylinders: 6,
    productionYears: "2008-2019",
    commonIssues: N57D30_ISSUES,
  },
  B57D30: {
    code: "B57D30",
    family: "B57",
    fuel: "Diesel",
    capacityCc: 2993,
    cylinders: 6,
    productionYears: "2015-present",
    commonIssues: B57D30_ISSUES,
  },
  N13B16: {
    code: "N13B16",
    family: "N13",
    fuel: "Petrol",
    capacityCc: 1598,
    cylinders: 4,
    productionYears: "2011-2016",
    commonIssues: N13B16_ISSUES,
  },
  B38A15: {
    code: "B38A15",
    family: "B38",
    fuel: "Petrol",
    capacityCc: 1499,
    cylinders: 3,
    productionYears: "2015-present",
    commonIssues: B38_ISSUES,
  },
  B38B15: {
    code: "B38B15",
    family: "B38",
    fuel: "Petrol",
    capacityCc: 1499,
    cylinders: 3,
    productionYears: "2015-present",
    commonIssues: B38_ISSUES,
  },
  N20B20: {
    code: "N20B20",
    family: "N20",
    fuel: "Petrol",
    capacityCc: 1997,
    cylinders: 4,
    productionYears: "2011-2016",
    commonIssues: N20B20_ISSUES,
  },
  B48A20: {
    code: "B48A20",
    family: "B48",
    fuel: "Petrol",
    capacityCc: 1998,
    cylinders: 4,
    productionYears: "2015-present",
    commonIssues: B48_ISSUES,
  },
  B48B20: {
    code: "B48B20",
    family: "B48",
    fuel: "Petrol",
    capacityCc: 1998,
    cylinders: 4,
    productionYears: "2015-present",
    commonIssues: B48_ISSUES,
  },
  N52B30: {
    code: "N52B30",
    family: "N52",
    fuel: "Petrol",
    capacityCc: 2996,
    cylinders: 6,
    productionYears: "2005-2011",
    commonIssues: N52B30_ISSUES,
  },
  N54B30: {
    code: "N54B30",
    family: "N54",
    fuel: "Petrol",
    capacityCc: 2979,
    cylinders: 6,
    productionYears: "2006-2016",
    commonIssues: N54B30_ISSUES,
  },
  N55B30: {
    code: "N55B30",
    family: "N55",
    fuel: "Petrol",
    capacityCc: 2979,
    cylinders: 6,
    productionYears: "2010-2016",
    commonIssues: N55B30_ISSUES,
  },
  B58B30: {
    code: "B58B30",
    family: "B58",
    fuel: "Petrol",
    capacityCc: 2998,
    cylinders: 6,
    productionYears: "2015-present",
    commonIssues: B58B30_ISSUES,
  },
  N63B44: {
    code: "N63B44",
    family: "N63",
    fuel: "Petrol",
    capacityCc: 4395,
    cylinders: 8,
    productionYears: "2008-2018",
    commonIssues: N63B44_ISSUES,
  },
  S55B30: {
    code: "S55B30",
    family: "S55",
    fuel: "Petrol",
    capacityCc: 2979,
    cylinders: 6,
    productionYears: "2014-2020",
    commonIssues: S55B30_ISSUES,
  },
  S58B30: {
    code: "S58B30",
    family: "S58",
    fuel: "Petrol",
    capacityCc: 2993,
    cylinders: 6,
    productionYears: "2019-present",
    commonIssues: S58B30_ISSUES,
  },
  S63B44: {
    code: "S63B44",
    family: "S63",
    fuel: "Petrol",
    capacityCc: 4395,
    cylinders: 8,
    productionYears: "2011-present",
    commonIssues: S63B44_ISSUES,
  },
  Electric: {
    code: "Electric",
    family: "Electric",
    fuel: "Electric",
    capacityCc: null,
    cylinders: null,
    productionYears: "2013-present",
    commonIssues: ELECTRIC_ISSUES,
  },
};

// ---------------------------------------------------------------------------
// Chassis codes and their known issues (body/platform faults, not engines)
// ---------------------------------------------------------------------------

const F20_ISSUES = [
  issue(
    "Door lock actuators",
    "Central locking motors fail, often one door at a time; listen for a lazy lock."
  ),
  issue(
    "Window regulators and seals",
    "Regulators can fail and door seals can leak or cause wind noise."
  ),
  issue(
    "Suspension bushes",
    "Front lower arm and thrust bushes wear and cause knocking over bumps."
  ),
  issue(
    "iDrive and head unit",
    "EntryNav/NBT units can reboot, freeze or fail."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; fluid changes help prevent wear."
  ),
];

const F40_ISSUES = [
  issue(
    "Suspension and steering knock",
    "Front arm bushes and steering components can knock; run-flat tyres wear unevenly."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 glitches, CarPlay dropouts and battery drain warnings are not uncommon."
  ),
  issue(
    "Brake judder",
    "Front discs can warp or corrode, especially on low-mileage cars."
  ),
  issue(
    "xDrive transfer case",
    "Transfer case whine or judder on xDrive cars; check fluid service history."
  ),
];

const F22_ISSUES = [
  issue(
    "Frameless windows and seals",
    "Wind noise and water leaks around frameless door glass; regulators and motors can fail."
  ),
  issue(
    "Door lock actuators",
    "Central locking motors fail and can be costly to replace."
  ),
  issue(
    "Suspension bushes",
    "Front arm bushes wear and cause knocking over bumps."
  ),
];

const F23_ROOF = issue(
  "Convertible roof",
  "Check the soft-top mechanism, seals and boot drains for leaks and slow operation."
);

const F3X_ISSUES = [
  issue(
    "Suspension bushes and top mounts",
    "Front top mounts, lower arm bushes and rear subframe bushes wear and cause knocks."
  ),
  issue(
    "Electric steering",
    "Steering rack knock or play and software faults are worth checking on a test drive."
  ),
  issue(
    "Door handles and Comfort Access",
    "Comfort Access handles and door lock actuators fail."
  ),
  issue(
    "Water ingress",
    "Boot and rear-light seals can let water in; check the spare wheel well and boot carpet."
  ),
  issue(
    "iDrive head unit",
    "NBT head units can reboot or fail."
  ),
  issue(
    "xDrive transfer case",
    "Judder or whine on xDrive cars; fluid service helps."
  ),
];

const F32_ISSUES = [
  issue(
    "Frameless windows and regulators",
    "Wind noise, water leaks and window regulator failures are common on coupe and Gran Coupe."
  ),
  issue(
    "Door lock actuators",
    "Locking motors fail and can be expensive to replace."
  ),
  issue(
    "Water ingress",
    "Tail-light seals and boot drains can leak into the boot."
  ),
  issue(
    "Suspension bushes",
    "Front arm bushes and top mounts wear and knock."
  ),
];

const F33_ROOF = issue(
  "Convertible roof",
  "Check the folding roof mechanism, seals and drains for leaks and slow operation."
);

const F8X_M_ISSUES = [
  issue(
    "Suspension and differential bushes",
    "Subframe and differential bushes wear, especially on hard-driven cars."
  ),
  issue(
    "Body panels and roof checks",
    "Check panel alignment and paint, plus carbon roof clear coat where fitted (it can fade or peel)."
  ),
  issue(
    "Damper and brake wear",
    "Adaptive dampers, discs and pads are expensive consumables on M cars."
  ),
];

const G20_ISSUES = [
  issue(
    "Steering rack knock",
    "Some cars report steering knock or play; check for software updates and recalls."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 glitches, CarPlay dropouts and battery drain warnings."
  ),
  issue(
    "Active grille shutters",
    "Grille shutter motors can fail and trigger a check-engine light."
  ),
  issue(
    "Door and window seals",
    "Wind noise from door seals is a common complaint."
  ),
  issue(
    "xDrive transfer case",
    "Judder or whine on xDrive cars; check fluid service."
  ),
];

const G22_ISSUES = [
  issue(
    "Frameless door seals",
    "Wind noise and water leaks around frameless glass; check seals and alignment."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 glitches, CarPlay dropouts and battery drain warnings."
  ),
  issue(
    "Steering rack knock",
    "Some cars report steering knock or play; check for software updates."
  ),
  issue(
    "Water ingress",
    "Tail-light seals and boot drains can leak into the boot."
  ),
];

const G23_ROOF = issue(
  "Convertible roof",
  "Check the soft-top mechanism, seals and boot drains for leaks and slow operation."
);

const F10_ISSUES = [
  issue(
    "Electric steering",
    "Steering rack knock or play and software faults can appear with age."
  ),
  issue(
    "Comfort Access handles",
    "Comfort Access door handles fail and can be costly to replace."
  ),
  issue(
    "iDrive and head unit",
    "CIC/NBT head units can reboot or fail."
  ),
];

const F11_EXTRA = [
  issue(
    "Rear air suspension",
    "Self-levelling air springs and compressors leak or fail; the rear can sag overnight.",
    "major"
  ),
  issue(
    "Panoramic roof drains",
    "Blocked panoramic roof drains can leak water into the cabin and boot."
  ),
];

const G30_ISSUES = [
  issue(
    "Comfort Access handles",
    "Comfort Access door handles can fail."
  ),
  issue(
    "Battery drain and software",
    "Software faults and high standby draw can cause battery warnings."
  ),
  issue(
    "iDrive head unit",
    "iDrive 6/7 units can reboot or glitch."
  ),
];

const G31_EXTRA = [
  issue(
    "Rear air suspension",
    "Self-levelling rear air suspension can leak or develop compressor faults."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked panoramic roof drains can leak water into the cabin and boot."
  ),
];

const G60_ISSUES = [
  issue(
    "Software and iDrive glitches",
    "iDrive 8.5/9 software glitches and over-the-air update issues are common on new cars."
  ),
  issue(
    "Air suspension",
    "Air springs and compressors can leak or fail on air-sprung cars."
  ),
  issue(
    "PHEV charging faults",
    "Charging interruptions or faults on plug-in hybrid models; check for software updates."
  ),
  issue(
    "Door seals and wind noise",
    "Wind noise from door seals is a common complaint."
  ),
];

const F06_ISSUES = [
  issue(
    "Frameless windows and seals",
    "Wind noise and water leaks around frameless glass; regulators can fail."
  ),
  issue(
    "Comfort Access handles",
    "Comfort Access door handles fail."
  ),
  issue(
    "iDrive and software",
    "CIC/NBT head units can reboot or fail."
  ),
];

const F13_ROOF = issue(
  "Convertible roof",
  "Check the folding roof mechanism, seals and boot drains for leaks and slow operation."
);

const G32_ISSUES = [
  issue(
    "Rear air suspension",
    "Self-levelling rear air suspension can leak or develop compressor faults."
  ),
  issue(
    "Door seals and wind noise",
    "Wind noise from frameless door glass and seals."
  ),
  issue(
    "iDrive and software",
    "iDrive 6/7 units can reboot or glitch."
  ),
];

const F01_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors leak or fail; the rear can sag when parked.",
    "major"
  ),
  issue(
    "iDrive and head unit",
    "CCC/CIC head units can reboot or fail."
  ),
  issue(
    "Soft-close doors",
    "Soft-close door motors and latches can fail."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains can leak water into the cabin and boot."
  ),
  issue(
    "Battery drain",
    "High standby draw drains the battery; regular use or a trickle charger helps."
  ),
];

const G11_ISSUES = [
  issue(
    "Rear air suspension",
    "Self-levelling air suspension can leak or develop compressor faults."
  ),
  issue(
    "iDrive and touchscreen",
    "Touchscreen and iDrive 6/7 units can glitch or fail."
  ),
  issue(
    "Soft-close doors",
    "Soft-close door motors and latches can fail."
  ),
  issue(
    "Battery drain",
    "High standby draw can drain the battery on low-mileage cars."
  ),
];

const G70_ISSUES = [
  issue(
    "Air suspension",
    "Air springs and compressors can leak or fail."
  ),
  issue(
    "Software and iDrive",
    "iDrive 8/8.5 software glitches and update issues."
  ),
  issue(
    "PHEV charging faults",
    "Charging interruptions or faults on plug-in hybrid models."
  ),
  issue(
    "Door seals and wind noise",
    "Wind noise from door seals is a common complaint."
  ),
];

const G14_ISSUES = [
  issue(
    "Frameless windows and seals",
    "Wind noise and water leaks around frameless glass; regulators can fail."
  ),
  issue(
    "Door lock actuators",
    "Locking motors can fail."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 units can reboot or glitch."
  ),
];

const G14_ROOF = issue(
  "Convertible roof",
  "Check the soft-top mechanism, seals and boot drains for leaks and slow operation."
);

const E84_ISSUES = [
  issue(
    "xDrive transfer case and actuator",
    "Transfer case actuator failure causes 4x4/drivetrain warnings; transfer case wear and whine are also known.",
    "major"
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "Suspension bushes",
    "Front arm bushes and rear bushes wear and knock."
  ),
  issue(
    "Water ingress",
    "Rear light seals and boot drains can leak."
  ),
];

const F48_ISSUES = [
  issue(
    "Transfer case and front driveshaft",
    "Whine or judder from the transfer case and wear in the front driveshaft."
  ),
  issue(
    "Brake judder",
    "Front discs can warp and cause judder."
  ),
  issue(
    "iDrive and head unit",
    "EntryNav/iDrive units can reboot or fail."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "Engine mounts",
    "Active engine mounts can fail and cause vibration."
  ),
];

const U11_ISSUES = [
  issue(
    "Software and iDrive glitches",
    "iDrive 8 glitches and control-unit software faults on new cars."
  ),
  issue(
    "Mild-hybrid and electrical warnings",
    "48V mild-hybrid systems can log electrical warnings; check for software updates."
  ),
  issue(
    "Brake judder",
    "Front discs can warp or corrode."
  ),
  issue(
    "Tyre wear",
    "Run-flat tyres wear quickly and unevenly."
  ),
];

const F39_ISSUES = [
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; fluid service helps."
  ),
  issue(
    "Brake judder",
    "Front discs can warp and cause judder."
  ),
  issue(
    "iDrive and software",
    "iDrive units can reboot or glitch."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
];

const U10_ISSUES = [
  issue(
    "Software and iDrive glitches",
    "iDrive 8/9 glitches and control-unit software faults on new cars."
  ),
  issue(
    "Brake judder",
    "Front discs can warp or corrode."
  ),
  issue(
    "Tyre wear",
    "Run-flat tyres wear quickly and unevenly."
  ),
];

const F25_ISSUES = [
  issue(
    "Transfer case actuator",
    "xDrive actuator motor failure causes 4x4/drivetrain warnings; transfer case wear and whine are also known.",
    "major"
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "Suspension bushes and control arms",
    "Front and rear arm bushes wear and knock."
  ),
  issue(
    "Tailgate struts",
    "Tailgate struts and motors can fail."
  ),
  issue(
    "Water ingress",
    "Rear light seals and boot drains can leak."
  ),
];

const G01_ISSUES = [
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "Brake judder",
    "Front discs can warp and cause judder."
  ),
  issue(
    "iDrive and software",
    "iDrive 6/7 units can reboot or glitch."
  ),
];

const G45_ISSUES = [
  issue(
    "Software and iDrive glitches",
    "iDrive 9 glitches and control-unit software faults on new cars."
  ),
  issue(
    "Brake judder",
    "Front discs can warp or corrode."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
];

const F97_ISSUES = [
  ...G01_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const F26_ISSUES = [
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "Tailgate struts",
    "Tailgate struts and motors can fail."
  ),
  issue(
    "Suspension bushes",
    "Front and rear arm bushes wear and knock."
  ),
];

const G02_ISSUES = [
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "iDrive and software",
    "iDrive 6/7 units can reboot or glitch."
  ),
  issue(
    "Brake judder",
    "Front discs can warp and cause judder."
  ),
];

const F98_ISSUES = [
  ...G02_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const F15_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors leak or fail; the rear can sag when parked.",
    "major"
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; fluid service helps."
  ),
  issue(
    "Tailgate struts",
    "Tailgate struts and motors can fail."
  ),
  issue(
    "Battery drain",
    "High standby draw drains the battery; regular use or a trickle charger helps."
  ),
];

const F85_ISSUES = [
  ...F15_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const G05_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors can leak or fail, especially on air-sprung and PHEV models."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 units can reboot or glitch."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
  issue(
    "Tailgate",
    "Tailgate motors and struts can fail."
  ),
];

const F95_ISSUES = [
  ...G05_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const F16_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors can leak or fail."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; fluid service helps."
  ),
  issue(
    "iDrive and software",
    "iDrive 6/7 units can reboot or glitch."
  ),
];

const F86_ISSUES = [
  ...F16_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const G06_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors can leak or fail."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 units can reboot or glitch."
  ),
  issue(
    "xDrive transfer case",
    "Whine or judder from the transfer case; check fluid service."
  ),
];

const F96_ISSUES = [
  ...G06_ISSUES,
  issue(
    "M suspension and drivetrain wear",
    "Suspension bushes, differential mounts and brakes wear faster on M cars."
  ),
];

const G07_ISSUES = [
  issue(
    "Rear air suspension",
    "Air springs and compressors can leak or fail."
  ),
  issue(
    "Panoramic roof drains",
    "Blocked drains leak water into the cabin and boot."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 units can reboot or glitch."
  ),
  issue(
    "Tailgate",
    "Tailgate motors and struts can fail."
  ),
];

const E89_ISSUES = [
  issue(
    "Retractable hardtop",
    "Roof motors, seals and drains are the main weak point; leaks into the boot are common.",
    "major"
  ),
  issue(
    "Run-flat tyres and suspension",
    "Run-flat tyres wear unevenly and suspension bushes wear."
  ),
  issue(
    "iDrive and head unit",
    "CCC/CIC head units can reboot or fail."
  ),
  issue(
    "Water ingress",
    "Door and roof seals can leak into the cabin and boot."
  ),
];

const G29_ISSUES = [
  issue(
    "Soft-top seals and drains",
    "Water can leak into the cabin and boot if seals or drains are blocked."
  ),
  issue(
    "Rear light water ingress",
    "Rear light seals can let water in."
  ),
  issue(
    "iDrive and software",
    "iDrive 7 units can reboot or glitch."
  ),
  issue(
    "Run-flat tyres and suspension",
    "Run-flat tyres wear unevenly and suspension bushes wear."
  ),
];

const I01_ISSUES = [
  issue(
    "Charging port and charge faults",
    "Charging port locks and charge faults can prevent charging; check both AC and DC charging."
  ),
  issue(
    "Range extender service",
    "On REx cars the small petrol engine needs regular oil changes despite low mileage; neglected units can fail."
  ),
  issue(
    "Tyre wear and alignment",
    "Narrow tyres wear unevenly and are expensive; check alignment."
  ),
  issue(
    "Aircon and heat pump",
    "HVAC compressor and heat pump faults are expensive to repair."
  ),
];

const G26_ISSUES = [
  issue(
    "Frameless windows and seals",
    "Wind noise and water leaks around frameless glass; regulators can fail."
  ),
  issue(
    "iDrive and software",
    "iDrive 7/8 units can reboot or glitch."
  ),
  issue(
    "Water ingress",
    "Tail-light seals and boot drains can leak into the boot."
  ),
  issue(
    "Steering rack knock",
    "Some cars report steering knock or play; check for software updates."
  ),
];

export const BMW_CHASSIS = {
  F20: { code: "F20", series: "1 Series", bodyStyle: "5-door Hatchback", productionYears: "2011-2019", commonIssues: F20_ISSUES },
  F21: { code: "F21", series: "1 Series", bodyStyle: "3-door Hatchback", productionYears: "2011-2019", commonIssues: F20_ISSUES },
  F40: { code: "F40", series: "1 Series", bodyStyle: "Hatchback", productionYears: "2019-present", commonIssues: F40_ISSUES },
  F22: { code: "F22", series: "2 Series", bodyStyle: "Coupe", productionYears: "2014-2021", commonIssues: F22_ISSUES },
  F23: { code: "F23", series: "2 Series", bodyStyle: "Convertible", productionYears: "2014-2021", commonIssues: [...F22_ISSUES, F23_ROOF] },
  F44: { code: "F44", series: "2 Series", bodyStyle: "Gran Coupe", productionYears: "2020-present", commonIssues: F40_ISSUES },
  F30: { code: "F30", series: "3 Series", bodyStyle: "Saloon", productionYears: "2012-2019", commonIssues: F3X_ISSUES },
  F31: { code: "F31", series: "3 Series", bodyStyle: "Touring", productionYears: "2012-2019", commonIssues: F3X_ISSUES },
  F34: { code: "F34", series: "3 Series", bodyStyle: "Gran Turismo", productionYears: "2013-2019", commonIssues: F3X_ISSUES },
  F80: { code: "F80", series: "M3", bodyStyle: "Saloon", productionYears: "2014-2018", commonIssues: F8X_M_ISSUES },
  G20: { code: "G20", series: "3 Series", bodyStyle: "Saloon", productionYears: "2019-present", commonIssues: G20_ISSUES },
  G21: { code: "G21", series: "3 Series", bodyStyle: "Touring", productionYears: "2019-present", commonIssues: G20_ISSUES },
  G80: { code: "G80", series: "M3", bodyStyle: "Saloon", productionYears: "2021-present", commonIssues: F8X_M_ISSUES },
  G81: { code: "G81", series: "M3", bodyStyle: "Touring", productionYears: "2022-present", commonIssues: F8X_M_ISSUES },
  F32: { code: "F32", series: "4 Series", bodyStyle: "Coupe", productionYears: "2013-2020", commonIssues: F32_ISSUES },
  F33: { code: "F33", series: "4 Series", bodyStyle: "Convertible", productionYears: "2013-2020", commonIssues: [...F32_ISSUES, F33_ROOF] },
  F36: { code: "F36", series: "4 Series", bodyStyle: "Gran Coupe", productionYears: "2014-2020", commonIssues: F32_ISSUES },
  F82: { code: "F82", series: "M4", bodyStyle: "Coupe", productionYears: "2014-2020", commonIssues: F8X_M_ISSUES },
  F83: { code: "F83", series: "M4", bodyStyle: "Convertible", productionYears: "2014-2020", commonIssues: [...F8X_M_ISSUES, F33_ROOF] },
  F87: { code: "F87", series: "M2", bodyStyle: "Coupe", productionYears: "2016-2021", commonIssues: F8X_M_ISSUES },
  G22: { code: "G22", series: "4 Series", bodyStyle: "Coupe", productionYears: "2020-present", commonIssues: G22_ISSUES },
  G23: { code: "G23", series: "4 Series", bodyStyle: "Convertible", productionYears: "2020-present", commonIssues: [...G22_ISSUES, G23_ROOF] },
  G26: { code: "G26", series: "4 Series", bodyStyle: "Gran Coupe", productionYears: "2021-present", commonIssues: G26_ISSUES },
  G82: { code: "G82", series: "M4", bodyStyle: "Coupe", productionYears: "2021-present", commonIssues: F8X_M_ISSUES },
  G83: { code: "G83", series: "M4", bodyStyle: "Convertible", productionYears: "2021-present", commonIssues: [...F8X_M_ISSUES, G23_ROOF] },
  F10: { code: "F10", series: "5 Series", bodyStyle: "Saloon", productionYears: "2010-2017", commonIssues: F10_ISSUES },
  F11: { code: "F11", series: "5 Series", bodyStyle: "Touring", productionYears: "2010-2017", commonIssues: [...F10_ISSUES, ...F11_EXTRA] },
  F90: { code: "F90", series: "M5", bodyStyle: "Saloon", productionYears: "2018-2023", commonIssues: F8X_M_ISSUES },
  G30: { code: "G30", series: "5 Series", bodyStyle: "Saloon", productionYears: "2017-2023", commonIssues: G30_ISSUES },
  G31: { code: "G31", series: "5 Series", bodyStyle: "Touring", productionYears: "2017-2023", commonIssues: [...G30_ISSUES, ...G31_EXTRA] },
  G60: { code: "G60", series: "5 Series", bodyStyle: "Saloon", productionYears: "2023-present", commonIssues: G60_ISSUES },
  G61: { code: "G61", series: "5 Series", bodyStyle: "Touring", productionYears: "2024-present", commonIssues: G60_ISSUES },
  F06: { code: "F06", series: "6 Series", bodyStyle: "Gran Coupe", productionYears: "2012-2018", commonIssues: F06_ISSUES },
  F12: { code: "F12", series: "6 Series", bodyStyle: "Coupe", productionYears: "2011-2018", commonIssues: F06_ISSUES },
  F13: { code: "F13", series: "6 Series", bodyStyle: "Convertible", productionYears: "2011-2018", commonIssues: [...F06_ISSUES, F13_ROOF] },
  G32: { code: "G32", series: "6 Series", bodyStyle: "Gran Turismo", productionYears: "2017-2023", commonIssues: G32_ISSUES },
  F01: { code: "F01", series: "7 Series", bodyStyle: "Saloon", productionYears: "2008-2015", commonIssues: F01_ISSUES },
  F02: { code: "F02", series: "7 Series", bodyStyle: "Long-wheelbase Saloon", productionYears: "2009-2015", commonIssues: F01_ISSUES },
  G11: { code: "G11", series: "7 Series", bodyStyle: "Saloon", productionYears: "2015-2022", commonIssues: G11_ISSUES },
  G12: { code: "G12", series: "7 Series", bodyStyle: "Long-wheelbase Saloon", productionYears: "2015-2022", commonIssues: G11_ISSUES },
  G70: { code: "G70", series: "7 Series", bodyStyle: "Saloon", productionYears: "2022-present", commonIssues: G70_ISSUES },
  G14: { code: "G14", series: "8 Series", bodyStyle: "Convertible", productionYears: "2018-present", commonIssues: [...G14_ISSUES, G14_ROOF] },
  G15: { code: "G15", series: "8 Series", bodyStyle: "Coupe", productionYears: "2018-present", commonIssues: G14_ISSUES },
  G16: { code: "G16", series: "8 Series", bodyStyle: "Gran Coupe", productionYears: "2019-present", commonIssues: G14_ISSUES },
  E84: { code: "E84", series: "X1", bodyStyle: "SUV", productionYears: "2009-2015", commonIssues: E84_ISSUES },
  F48: { code: "F48", series: "X1", bodyStyle: "SUV", productionYears: "2015-2022", commonIssues: F48_ISSUES },
  U11: { code: "U11", series: "X1", bodyStyle: "SUV", productionYears: "2022-present", commonIssues: U11_ISSUES },
  F39: { code: "F39", series: "X2", bodyStyle: "SUV", productionYears: "2017-2023", commonIssues: F39_ISSUES },
  U10: { code: "U10", series: "X2", bodyStyle: "SUV", productionYears: "2023-present", commonIssues: U10_ISSUES },
  F25: { code: "F25", series: "X3", bodyStyle: "SUV", productionYears: "2010-2017", commonIssues: F25_ISSUES },
  G01: { code: "G01", series: "X3", bodyStyle: "SUV", productionYears: "2017-2024", commonIssues: G01_ISSUES },
  F97: { code: "F97", series: "X3 M", bodyStyle: "SUV", productionYears: "2019-2024", commonIssues: F97_ISSUES },
  G45: { code: "G45", series: "X3", bodyStyle: "SUV", productionYears: "2024-present", commonIssues: G45_ISSUES },
  F26: { code: "F26", series: "X4", bodyStyle: "SUV", productionYears: "2014-2018", commonIssues: F26_ISSUES },
  G02: { code: "G02", series: "X4", bodyStyle: "SUV", productionYears: "2018-present", commonIssues: G02_ISSUES },
  F98: { code: "F98", series: "X4 M", bodyStyle: "SUV", productionYears: "2019-present", commonIssues: F98_ISSUES },
  F15: { code: "F15", series: "X5", bodyStyle: "SUV", productionYears: "2013-2018", commonIssues: F15_ISSUES },
  F85: { code: "F85", series: "X5 M", bodyStyle: "SUV", productionYears: "2015-2018", commonIssues: F85_ISSUES },
  G05: { code: "G05", series: "X5", bodyStyle: "SUV", productionYears: "2018-present", commonIssues: G05_ISSUES },
  F95: { code: "F95", series: "X5 M", bodyStyle: "SUV", productionYears: "2020-present", commonIssues: F95_ISSUES },
  F16: { code: "F16", series: "X6", bodyStyle: "SUV", productionYears: "2014-2019", commonIssues: F16_ISSUES },
  F86: { code: "F86", series: "X6 M", bodyStyle: "SUV", productionYears: "2015-2019", commonIssues: F86_ISSUES },
  G06: { code: "G06", series: "X6", bodyStyle: "SUV", productionYears: "2019-present", commonIssues: G06_ISSUES },
  F96: { code: "F96", series: "X6 M", bodyStyle: "SUV", productionYears: "2020-present", commonIssues: F96_ISSUES },
  G07: { code: "G07", series: "X7", bodyStyle: "SUV", productionYears: "2019-present", commonIssues: G07_ISSUES },
  E89: { code: "E89", series: "Z4", bodyStyle: "Roadster", productionYears: "2009-2016", commonIssues: E89_ISSUES },
  G29: { code: "G29", series: "Z4", bodyStyle: "Roadster", productionYears: "2018-present", commonIssues: G29_ISSUES },
  I01: { code: "I01", series: "i3", bodyStyle: "Hatchback", productionYears: "2013-2022", commonIssues: I01_ISSUES },
};

// ---------------------------------------------------------------------------
// UK model variants
// ---------------------------------------------------------------------------
// `toYear: null` means the model is still in production. Overlapping windows
// are intentional around facelifts/engine changeovers.
//
// `fuel` is the DVLA-style primary fuel ("Petrol" / "Diesel" / "Electric").
// Plug-in hybrids keep their combustion fuel and set `electrified: true`.

const model = (
  series,
  badge,
  chassis,
  fromYear,
  toYear,
  fuel,
  engine,
  options = {}
) => ({
  series,
  badge,
  chassis,
  fromYear,
  toYear,
  fuel,
  engine,
  capacityCc: BMW_ENGINES[engine]?.capacityCc ?? null,
  ...options,
});

export const BMW_MODELS = [
  // 1 Series - F20 / F21 (2011-2019)
  model("1 Series", "116i", ["F20", "F21"], 2011, 2015, "Petrol", "N13B16"),
  model("1 Series", "116i", ["F20", "F21"], 2015, 2019, "Petrol", "B38B15"),
  model("1 Series", "118i", ["F20", "F21"], 2011, 2015, "Petrol", "N13B16"),
  model("1 Series", "118i", ["F20", "F21"], 2015, 2019, "Petrol", "B38B15"),
  model("1 Series", "120i", ["F20", "F21"], 2011, 2015, "Petrol", "N13B16"),
  model("1 Series", "120i", ["F20", "F21"], 2015, 2019, "Petrol", "B48B20"),
  model("1 Series", "125i", ["F20", "F21"], 2012, 2015, "Petrol", "N20B20"),
  model("1 Series", "125i", ["F20", "F21"], 2015, 2019, "Petrol", "B48B20"),
  model("1 Series", "116d", ["F20", "F21"], 2011, 2015, "Diesel", "N47D16"),
  model("1 Series", "116d", ["F20", "F21"], 2015, 2019, "Diesel", "B37D15"),
  model("1 Series", "118d", ["F20", "F21"], 2011, 2015, "Diesel", "N47D20"),
  model("1 Series", "118d", ["F20", "F21"], 2015, 2019, "Diesel", "B47D20"),
  model("1 Series", "120d", ["F20", "F21"], 2011, 2015, "Diesel", "N47D20"),
  model("1 Series", "120d", ["F20", "F21"], 2015, 2019, "Diesel", "B47D20"),
  model("1 Series", "125d", ["F20", "F21"], 2012, 2015, "Diesel", "N47D20"),
  model("1 Series", "125d", ["F20", "F21"], 2015, 2019, "Diesel", "B47D20"),
  model("1 Series", "M135i", ["F20", "F21"], 2012, 2016, "Petrol", "N55B30"),
  model("1 Series", "M140i", ["F20", "F21"], 2016, 2019, "Petrol", "B58B30"),

  // 1 Series - F40 (2019-present)
  model("1 Series", "118i", ["F40"], 2019, null, "Petrol", "B38A15"),
  model("1 Series", "128ti", ["F40"], 2020, null, "Petrol", "B48A20"),
  model("1 Series", "M135i", ["F40"], 2019, null, "Petrol", "B48A20"),
  model("1 Series", "116d", ["F40"], 2019, null, "Diesel", "B37D15"),
  model("1 Series", "118d", ["F40"], 2019, null, "Diesel", "B47C20"),
  model("1 Series", "120d", ["F40"], 2019, null, "Diesel", "B47C20"),

  // 2 Series - F22 / F23 Coupe and Convertible (2014-2021)
  model("2 Series", "218i", ["F22", "F23"], 2015, 2021, "Petrol", "B38B15"),
  model("2 Series", "220i", ["F22", "F23"], 2014, 2016, "Petrol", "N20B20"),
  model("2 Series", "230i", ["F22", "F23"], 2016, 2021, "Petrol", "B48B20"),
  model("2 Series", "218d", ["F22", "F23"], 2014, 2015, "Diesel", "N47D20"),
  model("2 Series", "218d", ["F22", "F23"], 2015, 2021, "Diesel", "B47D20"),
  model("2 Series", "220d", ["F22", "F23"], 2014, 2015, "Diesel", "N47D20"),
  model("2 Series", "220d", ["F22", "F23"], 2015, 2021, "Diesel", "B47D20"),
  model("2 Series", "225d", ["F22", "F23"], 2014, 2015, "Diesel", "N47D20"),
  model("2 Series", "225d", ["F22", "F23"], 2015, 2021, "Diesel", "B47D20"),
  model("2 Series", "M235i", ["F22", "F23"], 2014, 2016, "Petrol", "N55B30"),
  model("2 Series", "M240i", ["F22", "F23"], 2016, 2021, "Petrol", "B58B30"),
  model("M2", "M2", ["F87"], 2016, 2018, "Petrol", "N55B30"),
  model("M2", "M2 Competition", ["F87"], 2018, 2021, "Petrol", "S55B30"),

  // 2 Series - F44 Gran Coupe (2020-present)
  model("2 Series", "218i", ["F44"], 2020, null, "Petrol", "B38A15"),
  model("2 Series", "220d", ["F44"], 2020, null, "Diesel", "B47C20"),
  model("2 Series", "M235i", ["F44"], 2020, null, "Petrol", "B48A20"),

  // 3 Series - F30 / F31 / F34 (2012-2019)
  model("3 Series", "316i", ["F30", "F31"], 2012, 2015, "Petrol", "N13B16", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31" },
  }),
  model("3 Series", "318i", ["F30", "F31"], 2015, 2019, "Petrol", "B38B15", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31" },
  }),
  model("3 Series", "320i", ["F30", "F31", "F34"], 2012, 2016, "Petrol", "N20B20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "320i", ["F30", "F31", "F34"], 2016, 2019, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "328i", ["F30", "F31", "F34"], 2012, 2016, "Petrol", "N20B20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "330i", ["F30", "F31", "F34"], 2016, 2019, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "330e", ["F30"], 2016, 2019, "Petrol", "B48B20", {
    electrified: true,
    bodyStyleChassis: { Saloon: "F30" },
  }),
  model("3 Series", "335i", ["F30", "F31", "F34"], 2012, 2015, "Petrol", "N55B30", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "340i", ["F30", "F31", "F34"], 2015, 2019, "Petrol", "B58B30", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "318d", ["F30", "F31", "F34"], 2012, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "318d", ["F30", "F31", "F34"], 2015, 2019, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "320d", ["F30", "F31", "F34"], 2012, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "320d", ["F30", "F31", "F34"], 2015, 2019, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "325d", ["F30", "F31", "F34"], 2012, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "325d", ["F30", "F31", "F34"], 2015, 2019, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "330d", ["F30", "F31", "F34"], 2012, 2019, "Diesel", "N57D30", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("3 Series", "335d", ["F30", "F31", "F34"], 2013, 2019, "Diesel", "N57D30", {
    bodyStyleChassis: { Saloon: "F30", Touring: "F31", "Gran Turismo": "F34" },
  }),
  model("M3", "M3", ["F80"], 2014, 2018, "Petrol", "S55B30", {
    bodyStyleChassis: { Saloon: "F80" },
  }),

  // 3 Series - G20 / G21 (2019-present)
  model("3 Series", "318i", ["G20", "G21"], 2020, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "320i", ["G20", "G21"], 2019, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "330i", ["G20", "G21"], 2019, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "330e", ["G20", "G21"], 2019, null, "Petrol", "B48B20", {
    electrified: true,
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "M340i", ["G20", "G21"], 2019, null, "Petrol", "B58B30", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "318d", ["G20", "G21"], 2019, null, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "320d", ["G20", "G21"], 2019, null, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "330d", ["G20", "G21"], 2019, null, "Diesel", "B57D30", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("3 Series", "M340d", ["G20", "G21"], 2020, null, "Diesel", "B57D30", {
    bodyStyleChassis: { Saloon: "G20", Touring: "G21" },
  }),
  model("M3", "M3", ["G80", "G81"], 2021, null, "Petrol", "S58B30", {
    bodyStyleChassis: { Saloon: "G80", Touring: "G81" },
  }),

  // 4 Series - F32 / F33 / F36 (2013-2020)
  model("4 Series", "420i", ["F32", "F33", "F36"], 2013, 2016, "Petrol", "N20B20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "420i", ["F32", "F33", "F36"], 2016, 2020, "Petrol", "B48B20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "428i", ["F32", "F33", "F36"], 2013, 2016, "Petrol", "N20B20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "430i", ["F32", "F33", "F36"], 2016, 2020, "Petrol", "B48B20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "435i", ["F32", "F33", "F36"], 2013, 2016, "Petrol", "N55B30", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "440i", ["F32", "F33", "F36"], 2016, 2020, "Petrol", "B58B30", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "418d", ["F36"], 2014, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { "Gran Coupe": "F36" },
  }),
  model("4 Series", "418d", ["F36"], 2015, 2020, "Diesel", "B47D20", {
    bodyStyleChassis: { "Gran Coupe": "F36" },
  }),
  model("4 Series", "420d", ["F32", "F33", "F36"], 2013, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "420d", ["F32", "F33", "F36"], 2015, 2020, "Diesel", "B47D20", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "430d", ["F32", "F33", "F36"], 2013, 2020, "Diesel", "N57D30", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("4 Series", "435d", ["F32", "F33", "F36"], 2014, 2020, "Diesel", "N57D30", {
    bodyStyleChassis: { Coupe: "F32", Convertible: "F33", "Gran Coupe": "F36" },
  }),
  model("M4", "M4", ["F82", "F83"], 2014, 2020, "Petrol", "S55B30", {
    bodyStyleChassis: { Coupe: "F82", Convertible: "F83" },
  }),

  // 4 Series - G22 / G23 / G26 (2020-present)
  model("4 Series", "420i", ["G22", "G23", "G26"], 2020, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Coupe: "G22", Convertible: "G23", "Gran Coupe": "G26" },
  }),
  model("4 Series", "430i", ["G22", "G23", "G26"], 2020, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Coupe: "G22", Convertible: "G23", "Gran Coupe": "G26" },
  }),
  model("4 Series", "M440i", ["G22", "G23", "G26"], 2020, null, "Petrol", "B58B30", {
    bodyStyleChassis: { Coupe: "G22", Convertible: "G23", "Gran Coupe": "G26" },
  }),
  model("4 Series", "420d", ["G22", "G23", "G26"], 2020, null, "Diesel", "B47D20", {
    bodyStyleChassis: { Coupe: "G22", Convertible: "G23", "Gran Coupe": "G26" },
  }),
  model("4 Series", "430d", ["G22", "G23", "G26"], 2021, null, "Diesel", "B57D30", {
    bodyStyleChassis: { Coupe: "G22", Convertible: "G23", "Gran Coupe": "G26" },
  }),
  model("M4", "M4", ["G82", "G83"], 2021, null, "Petrol", "S58B30", {
    bodyStyleChassis: { Coupe: "G82", Convertible: "G83" },
  }),

  // 5 Series - F10 / F11 (2010-2017)
  model("5 Series", "520i", ["F10", "F11"], 2011, 2017, "Petrol", "N20B20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "528i", ["F10", "F11"], 2011, 2017, "Petrol", "N20B20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "535i", ["F10", "F11"], 2010, 2017, "Petrol", "N55B30", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "518d", ["F10", "F11"], 2013, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "518d", ["F10", "F11"], 2014, 2017, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "520d", ["F10", "F11"], 2010, 2015, "Diesel", "N47D20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "520d", ["F10", "F11"], 2014, 2017, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "530d", ["F10", "F11"], 2010, 2017, "Diesel", "N57D30", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("5 Series", "535d", ["F10", "F11"], 2010, 2017, "Diesel", "N57D30", {
    bodyStyleChassis: { Saloon: "F10", Touring: "F11" },
  }),
  model("M5", "M5", ["F10"], 2011, 2016, "Petrol", "S63B44", {
    bodyStyleChassis: { Saloon: "F10" },
  }),

  // 5 Series - G30 / G31 (2017-2023)
  model("5 Series", "520i", ["G30", "G31"], 2017, 2023, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "530i", ["G30", "G31"], 2017, 2023, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "530e", ["G30", "G31"], 2017, 2023, "Petrol", "B48B20", {
    electrified: true,
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "540i", ["G30", "G31"], 2017, 2023, "Petrol", "B58B30", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "520d", ["G30", "G31"], 2017, 2023, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "530d", ["G30", "G31"], 2017, 2023, "Diesel", "B57D30", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("5 Series", "540d", ["G30", "G31"], 2017, 2023, "Diesel", "B57D30", {
    bodyStyleChassis: { Saloon: "G30", Touring: "G31" },
  }),
  model("M5", "M5", ["F90"], 2018, 2023, "Petrol", "S63B44", {
    bodyStyleChassis: { Saloon: "F90" },
  }),

  // 5 Series - G60 / G61 (2023-present)
  model("5 Series", "520i", ["G60", "G61"], 2023, null, "Petrol", "B48B20", {
    bodyStyleChassis: { Saloon: "G60", Touring: "G61" },
  }),
  model("5 Series", "530e", ["G60", "G61"], 2023, null, "Petrol", "B48B20", {
    electrified: true,
    bodyStyleChassis: { Saloon: "G60", Touring: "G61" },
  }),
  model("5 Series", "550e", ["G60"], 2023, null, "Petrol", "B58B30", {
    electrified: true,
    bodyStyleChassis: { Saloon: "G60" },
  }),
  model("5 Series", "520d", ["G60", "G61"], 2023, null, "Diesel", "B47D20", {
    bodyStyleChassis: { Saloon: "G60", Touring: "G61" },
  }),
  model("5 Series", "540d", ["G60", "G61"], 2023, null, "Diesel", "B57D30", {
    bodyStyleChassis: { Saloon: "G60", Touring: "G61" },
  }),

  // 6 Series - F06 / F12 / F13 (2011-2018)
  model("6 Series", "640i", ["F06", "F12", "F13"], 2011, 2018, "Petrol", "N55B30", {
    bodyStyleChassis: { "Gran Coupe": "F06", Coupe: "F12", Convertible: "F13" },
  }),
  model("6 Series", "640d", ["F06", "F12", "F13"], 2011, 2018, "Diesel", "N57D30", {
    bodyStyleChassis: { "Gran Coupe": "F06", Coupe: "F12", Convertible: "F13" },
  }),
  model("6 Series", "650i", ["F06", "F12", "F13"], 2011, 2018, "Petrol", "N63B44", {
    bodyStyleChassis: { "Gran Coupe": "F06", Coupe: "F12", Convertible: "F13" },
  }),
  model("M6", "M6", ["F06", "F12", "F13"], 2012, 2018, "Petrol", "S63B44", {
    bodyStyleChassis: { "Gran Coupe": "F06", Coupe: "F12", Convertible: "F13" },
  }),

  // 6 Series - G32 Gran Turismo (2017-2023)
  model("6 Series", "620d", ["G32"], 2017, 2023, "Diesel", "B47D20"),
  model("6 Series", "630i", ["G32"], 2017, 2023, "Petrol", "B48B20"),
  model("6 Series", "640i", ["G32"], 2017, 2023, "Petrol", "B58B30"),
  model("6 Series", "630d", ["G32"], 2017, 2023, "Diesel", "B57D30"),
  model("6 Series", "640d", ["G32"], 2017, 2023, "Diesel", "B57D30"),

  // 7 Series - F01 / F02 (2008-2015)
  model("7 Series", "730d", ["F01", "F02"], 2008, 2015, "Diesel", "N57D30"),
  model("7 Series", "740d", ["F01", "F02"], 2010, 2015, "Diesel", "N57D30"),
  model("7 Series", "740i", ["F01", "F02"], 2008, 2012, "Petrol", "N54B30"),
  model("7 Series", "740i", ["F01", "F02"], 2012, 2015, "Petrol", "N55B30"),
  model("7 Series", "750i", ["F01", "F02"], 2008, 2015, "Petrol", "N63B44"),

  // 7 Series - G11 / G12 (2015-2022)
  model("7 Series", "730d", ["G11", "G12"], 2015, 2022, "Diesel", "B57D30"),
  model("7 Series", "740d", ["G11", "G12"], 2015, 2022, "Diesel", "B57D30"),
  model("7 Series", "740i", ["G11", "G12"], 2015, 2022, "Petrol", "B58B30"),
  model("7 Series", "740e", ["G11", "G12"], 2016, 2018, "Petrol", "B48B20", {
    electrified: true,
  }),
  model("7 Series", "745e", ["G11", "G12"], 2019, 2022, "Petrol", "B58B30", {
    electrified: true,
  }),
  model("7 Series", "750i", ["G11", "G12"], 2015, 2022, "Petrol", "N63B44"),

  // 7 Series - G70 (2022-present)
  model("7 Series", "740d", ["G70"], 2022, null, "Diesel", "B57D30"),
  model("7 Series", "750e", ["G70"], 2022, null, "Petrol", "B58B30", {
    electrified: true,
  }),

  // 8 Series - G14 / G15 / G16 (2018-present)
  model("8 Series", "840i", ["G14", "G15", "G16"], 2018, null, "Petrol", "B58B30", {
    bodyStyleChassis: { Convertible: "G14", Coupe: "G15", "Gran Coupe": "G16" },
  }),
  model("8 Series", "840d", ["G14", "G15", "G16"], 2018, null, "Diesel", "B57D30", {
    bodyStyleChassis: { Convertible: "G14", Coupe: "G15", "Gran Coupe": "G16" },
  }),
  model("8 Series", "M850i", ["G14", "G15", "G16"], 2018, null, "Petrol", "N63B44", {
    bodyStyleChassis: { Convertible: "G14", Coupe: "G15", "Gran Coupe": "G16" },
  }),
  model("M8", "M8", ["G14", "G15", "G16"], 2019, null, "Petrol", "S63B44", {
    bodyStyleChassis: { Convertible: "G14", Coupe: "G15", "Gran Coupe": "G16" },
  }),

  // X1
  model("X1", "18d", ["E84"], 2009, 2015, "Diesel", "N47D20"),
  model("X1", "20d", ["E84"], 2009, 2015, "Diesel", "N47D20"),
  model("X1", "23d", ["E84"], 2009, 2015, "Diesel", "N47D20"),
  model("X1", "25i", ["E84"], 2009, 2011, "Petrol", "N52B30"),
  model("X1", "28i", ["E84"], 2011, 2015, "Petrol", "N20B20"),
  model("X1", "18i", ["F48"], 2015, 2022, "Petrol", "B38A15"),
  model("X1", "20i", ["F48"], 2015, 2022, "Petrol", "B48A20"),
  model("X1", "18d", ["F48"], 2015, 2022, "Diesel", "B47C20"),
  model("X1", "20d", ["F48"], 2015, 2022, "Diesel", "B47C20"),
  model("X1", "25d", ["F48"], 2015, 2022, "Diesel", "B47C20"),
  model("X1", "18i", ["U11"], 2022, null, "Petrol", "B38A15"),
  model("X1", "20i", ["U11"], 2022, null, "Petrol", "B48A20"),
  model("X1", "18d", ["U11"], 2022, null, "Diesel", "B47C20"),
  model("X1", "20d", ["U11"], 2022, null, "Diesel", "B47C20"),
  model("X1", "23d", ["U11"], 2022, null, "Diesel", "B47C20"),

  // X2
  model("X2", "18i", ["F39"], 2017, 2023, "Petrol", "B38A15"),
  model("X2", "20i", ["F39"], 2017, 2023, "Petrol", "B48A20"),
  model("X2", "M35i", ["F39"], 2018, 2023, "Petrol", "B48A20"),
  model("X2", "18d", ["F39"], 2017, 2023, "Diesel", "B47C20"),
  model("X2", "20d", ["F39"], 2017, 2023, "Diesel", "B47C20"),
  model("X2", "25d", ["F39"], 2017, 2023, "Diesel", "B47C20"),
  model("X2", "20i", ["U10"], 2023, null, "Petrol", "B48A20"),
  model("X2", "M35i", ["U10"], 2023, null, "Petrol", "B48A20"),

  // X3
  model("X3", "20i", ["F25"], 2012, 2017, "Petrol", "N20B20"),
  model("X3", "28i", ["F25"], 2012, 2017, "Petrol", "N20B20"),
  model("X3", "35i", ["F25"], 2010, 2017, "Petrol", "N55B30"),
  model("X3", "20d", ["F25"], 2010, 2014, "Diesel", "N47D20"),
  model("X3", "20d", ["F25"], 2014, 2017, "Diesel", "B47D20"),
  model("X3", "30d", ["F25"], 2010, 2017, "Diesel", "N57D30"),
  model("X3", "35d", ["F25"], 2010, 2017, "Diesel", "N57D30"),
  model("X3", "20i", ["G01"], 2017, 2024, "Petrol", "B48B20"),
  model("X3", "30i", ["G01"], 2017, 2024, "Petrol", "B48B20"),
  model("X3", "M40i", ["G01"], 2018, 2024, "Petrol", "B58B30"),
  model("X3", "20d", ["G01"], 2017, 2024, "Diesel", "B47D20"),
  model("X3", "30d", ["G01"], 2017, 2024, "Diesel", "B57D30"),
  model("X3", "M40d", ["G01"], 2018, 2024, "Diesel", "B57D30"),
  model("X3 M", "X3 M", ["F97"], 2019, 2024, "Petrol", "S58B30"),
  model("X3", "20i", ["G45"], 2024, null, "Petrol", "B48B20"),
  model("X3", "30e", ["G45"], 2024, null, "Petrol", "B48B20", {
    electrified: true,
  }),
  model("X3", "20d", ["G45"], 2024, null, "Diesel", "B47D20"),
  model("X3", "30d", ["G45"], 2024, null, "Diesel", "B57D30"),

  // X4
  model("X4", "20i", ["F26"], 2014, 2018, "Petrol", "N20B20"),
  model("X4", "28i", ["F26"], 2014, 2018, "Petrol", "N20B20"),
  model("X4", "35i", ["F26"], 2014, 2018, "Petrol", "N55B30"),
  model("X4", "20d", ["F26"], 2014, 2015, "Diesel", "N47D20"),
  model("X4", "20d", ["F26"], 2015, 2018, "Diesel", "B47D20"),
  model("X4", "30d", ["F26"], 2014, 2018, "Diesel", "N57D30"),
  model("X4", "35d", ["F26"], 2014, 2018, "Diesel", "N57D30"),
  model("X4", "20i", ["G02"], 2018, null, "Petrol", "B48B20"),
  model("X4", "30i", ["G02"], 2018, null, "Petrol", "B48B20"),
  model("X4", "M40i", ["G02"], 2018, null, "Petrol", "B58B30"),
  model("X4", "20d", ["G02"], 2018, null, "Diesel", "B47D20"),
  model("X4", "30d", ["G02"], 2018, null, "Diesel", "B57D30"),
  model("X4", "M40d", ["G02"], 2018, null, "Diesel", "B57D30"),
  model("X4 M", "X4 M", ["F98"], 2019, null, "Petrol", "S58B30"),

  // X5
  model("X5", "25d", ["F15"], 2013, 2018, "Diesel", "B47D20"),
  model("X5", "30d", ["F15"], 2013, 2018, "Diesel", "N57D30"),
  model("X5", "40d", ["F15"], 2013, 2018, "Diesel", "N57D30"),
  model("X5", "35i", ["F15"], 2013, 2018, "Petrol", "N55B30"),
  model("X5", "50i", ["F15"], 2013, 2018, "Petrol", "N63B44"),
  model("X5", "M50d", ["F15"], 2013, 2018, "Diesel", "N57D30"),
  model("X5 M", "X5 M", ["F85"], 2015, 2018, "Petrol", "S63B44"),
  model("X5", "30d", ["G05"], 2018, null, "Diesel", "B57D30"),
  model("X5", "40i", ["G05"], 2018, null, "Petrol", "B58B30"),
  model("X5", "45e", ["G05"], 2019, 2023, "Petrol", "B58B30", {
    electrified: true,
  }),
  model("X5", "50e", ["G05"], 2023, null, "Petrol", "B58B30", {
    electrified: true,
  }),
  model("X5", "M50d", ["G05"], 2019, 2020, "Diesel", "B57D30"),
  model("X5 M", "X5 M", ["F95"], 2020, null, "Petrol", "S63B44"),

  // X6
  model("X6", "30d", ["F16"], 2014, 2019, "Diesel", "N57D30"),
  model("X6", "40d", ["F16"], 2014, 2019, "Diesel", "N57D30"),
  model("X6", "35i", ["F16"], 2014, 2019, "Petrol", "N55B30"),
  model("X6", "50i", ["F16"], 2014, 2019, "Petrol", "N63B44"),
  model("X6", "M50d", ["F16"], 2014, 2019, "Diesel", "N57D30"),
  model("X6 M", "X6 M", ["F86"], 2015, 2019, "Petrol", "S63B44"),
  model("X6", "30d", ["G06"], 2019, null, "Diesel", "B57D30"),
  model("X6", "40d", ["G06"], 2019, null, "Diesel", "B57D30"),
  model("X6", "40i", ["G06"], 2019, null, "Petrol", "B58B30"),
  model("X6", "M50d", ["G06"], 2019, 2020, "Diesel", "B57D30"),
  model("X6 M", "X6 M", ["F96"], 2020, null, "Petrol", "S63B44"),

  // X7
  model("X7", "30d", ["G07"], 2019, null, "Diesel", "B57D30"),
  model("X7", "M50d", ["G07"], 2019, 2020, "Diesel", "B57D30"),

  // Z4
  model("Z4", "sDrive20i", ["E89"], 2011, 2016, "Petrol", "N20B20"),
  model("Z4", "sDrive28i", ["E89"], 2011, 2016, "Petrol", "N20B20"),
  model("Z4", "sDrive30i", ["E89"], 2009, 2011, "Petrol", "N52B30"),
  model("Z4", "sDrive35i", ["E89"], 2009, 2016, "Petrol", "N54B30"),
  model("Z4", "sDrive35is", ["E89"], 2010, 2016, "Petrol", "N54B30"),
  model("Z4", "sDrive20i", ["G29"], 2018, null, "Petrol", "B48B20"),
  model("Z4", "sDrive30i", ["G29"], 2018, null, "Petrol", "B48B20"),
  model("Z4", "M40i", ["G29"], 2018, null, "Petrol", "B58B30"),

  // Electric
  model("i3", "i3", ["I01"], 2013, 2022, "Electric", "Electric"),
  model("i4", "i4", ["G26"], 2021, null, "Electric", "Electric"),
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Collect the deduplicated list of engine + chassis common issues for a model.
 * `chassis` may be a single code or an array of candidate codes.
 */
export function getBmwModelIssues({ engine, chassis = [] } = {}) {
  const codes = Array.isArray(chassis) ? chassis : [chassis];
  const seen = new Set();
  const issues = [];

  const add = (list, source, code) => {
    for (const item of list ?? []) {
      const key = `${item.title}`;
      if (seen.has(key)) continue;
      seen.add(key);
      issues.push({ ...item, source, code });
    }
  };

  if (engine && BMW_ENGINES[engine]) {
    add(BMW_ENGINES[engine].commonIssues, "engine", engine);
  }

  for (const code of codes) {
    if (BMW_CHASSIS[code]) {
      add(BMW_CHASSIS[code].commonIssues, "chassis", code);
    }
  }

  return issues;
}
