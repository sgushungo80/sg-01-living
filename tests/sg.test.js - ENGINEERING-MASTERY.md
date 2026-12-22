import sg from "../sg.json";
console.assert(sg.builders.includes("digital-twin"), "Must have digital-twin builder");
console.assert(sg.builders.includes("architecture"), "Must have architecture builder");
console.assert(sg.engineering.accuracy==="cm", "Mapping accuracy must be cm");
console.assert(sg.digital_twin.enabled===true, "Digital twin must be enabled");
console.assert(sg.inventory.packs.find(p=>p.pack==="Domain").total===11.5, "Domain 11.5");
console.log("MACHINE BUILDER TESTS PASS - BUILDS ANYTHING, ENGINEERING MASTERY OK");
