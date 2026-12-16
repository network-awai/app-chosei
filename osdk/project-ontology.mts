// Project the canonical ontology/chosei.oac.kotoba into generated OSDK sources:
//   osdk/ontology.mts      @osdk/maker ObjectTypes, LinkTypes and ActionTypes
//   osdk/oac-contract.mts  constants the runtime rules read (allowed values, invokes, consent rule)
// Usage: node project-ontology.mts [--check]   (--check fails on drift; generated files are never hand-edited)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { clauses, items, kw, readForms, str, type Form } from "./kotoba-reader.mts";

const osdkDir = import.meta.dirname;
export const KOTOBA_PATH = join(osdkDir, "..", "ontology", "chosei.oac.kotoba");

const camel = (s: string) => s.replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
const local = (id: string) => id.split("/").pop()!;
const lowerFirst = (s: string) => s[0].toLowerCase() + s.slice(1);
const RANGE: Record<string, { prop: string; param: string; ts: string }> = {
  "kotoba/String": { prop: "string", param: "string", ts: "string" },
  "kotoba/I64": { prop: "integer", param: "integer", ts: "number" },
  "kotoba/Timestamp": { prop: "timestamp", param: "timestamp", ts: "string" },
  "kotoba/Bool": { prop: "boolean", param: "boolean", ts: "boolean" },
};

interface Prop { id: string; apiName: string; domain: string; range: string; allowed: string[] | null; meaning: string }
interface Klass { id: string; apiName: string; varName: string; displayName: string; plural: string; pk: string; title: string; meaning: string; props: Prop[] }
interface Relation { id: string; domain: string; range: string; fk: string; oneName?: string; manyName?: string; crossOntology?: string; rangePrimaryKey?: string; rangePlural?: string; meaning: string }
interface Action { id: string; apiName: string; kind: "create" | "modify" | "delete"; object: string; displayName: string; params: string[] | null; optional: string[]; restrict: Map<string, string[]>; invokes?: string; consentRule?: string; meaning: string }

export function loadOntology(src = readFileSync(KOTOBA_PATH, "utf8")) {
  const [root, ...extra] = readForms(src);
  if (!root || root.t !== "list" || root.items[0]?.t !== "sym" || root.items[0].v !== "ontology" || extra.length)
    throw new Error("expected exactly one (ontology ...) form");
  const name = root.items[1]?.t === "sym" ? root.items[1].v : "";
  const header = clauses(root.items.slice(2));
  if (str(header.get("schema-version")) !== "kotoba/oac/v1") throw new Error("schema-version must be kotoba/oac/v1");
  const decls = root.items.slice(2).filter((f): f is Extract<Form, { t: "list" }> => f.t === "list" && f.items[0]?.t === "sym");
  const byHead = (h: string) => decls.filter((d) => (d.items[0] as { v: string }).v === h);

  const osdkDecl = byHead("osdk");
  if (osdkDecl.length !== 1) throw new Error("expected one (osdk ...) form");
  const o = clauses(osdkDecl[0].items.slice(1));
  const osdk = {
    ontologyRid: str(o.get("ontology-rid"))!,
    ontologyApiName: str(o.get("ontology-api-name"))!,
    sdkPackage: str(o.get("sdk-package"))!,
  };

  const props: Prop[] = byHead("property").map((d) => {
    const id = kw(d.items[1])!;
    const c = clauses(d.items.slice(2));
    const range = kw(c.get("range"))!;
    if (!RANGE[range]) throw new Error(`${id}: unsupported range ${range}`);
    const allowed = c.has("allowed-values") ? items(c.get("allowed-values")).map((x) => str(x)!) : null;
    return { id, apiName: camel(local(id)), domain: kw(c.get("domain"))!, range, allowed, meaning: str(c.get("meaning")) ?? "" };
  });
  const klasses: Klass[] = byHead("class").map((d) => {
    const id = kw(d.items[1])!;
    const c = clauses(d.items.slice(2));
    const own = props.filter((p) => p.domain === id);
    const pk = kw(c.get("primary-key"))!;
    const title = kw(c.get("title"))!;
    for (const k of [pk, title]) if (!own.some((p) => p.id === k)) throw new Error(`${id}: ${k} is not a property of the class`);
    return {
      id, apiName: local(id), varName: lowerFirst(local(id)),
      displayName: str(c.get("display-name"))!, plural: str(c.get("plural"))!,
      pk: camel(local(pk)), title: camel(local(title)), meaning: str(c.get("meaning")) ?? "", props: own,
    };
  });
  for (const p of props) if (!klasses.some((k) => k.id === p.domain)) throw new Error(`${p.id}: unknown domain ${p.domain}`);
  const relations: Relation[] = byHead("relation").map((d) => {
    const c = clauses(d.items.slice(2));
    return {
      id: kw(d.items[1])!, domain: kw(c.get("domain"))!, range: kw(c.get("range"))!, fk: kw(c.get("foreign-key"))!,
      oneName: str(c.get("one-name")), manyName: str(c.get("many-name")), crossOntology: str(c.get("cross-ontology")),
      rangePrimaryKey: str(c.get("range-primary-key")), rangePlural: str(c.get("range-plural")),
      meaning: str(c.get("meaning")) ?? "",
    };
  });
  for (const r of relations) {
    if (r.crossOntology && (!r.rangePrimaryKey || !r.rangePlural || !r.oneName || !r.manyName))
      throw new Error(`${r.id}: a cross-ontology relation needs :range-primary-key, :range-plural, :one-name and :many-name`);
  }
  const actions: Action[] = byHead("action").map((d) => {
    const id = kw(d.items[1])!;
    const c = clauses(d.items.slice(2));
    const kind = kw(c.get("osdk-kind"));
    if (kind !== "create" && kind !== "modify" && kind !== "delete") throw new Error(`${id}: osdk-kind must be :create, :modify or :delete`);
    const restrictForm = c.get("restrict");
    const restrict = new Map<string, string[]>();
    if (restrictForm?.t === "map") for (const [k, v] of restrictForm.entries) restrict.set(kw(k)!, items(v).map((x) => str(x)!));
    const object = kw(c.get("object"))!;
    const own = props.filter((p) => p.domain === object);
    for (const [k, vals] of restrict) {
      const p = own.find((x) => x.id === k);
      if (!p) throw new Error(`${id}: restrict names ${k}, not a property of ${object}`);
      if (p.allowed && vals.some((v) => !p.allowed!.includes(v))) throw new Error(`${id}: restrict ${k} outside its allowed values`);
    }
    const params = c.has("params") ? items(c.get("params")).map((x) => kw(x)!) : null;
    const optional = c.has("optional") ? items(c.get("optional")).map((x) => kw(x)!) : [];
    for (const k of [...(params ?? []), ...optional]) if (!own.some((x) => x.id === k)) throw new Error(`${id}: ${k} is not a property of ${object}`);
    if (optional.some((k) => params && !params.includes(k))) throw new Error(`${id}: :optional names a parameter missing from :params`);
    if (kind === "delete" && (params || optional.length || restrict.size)) throw new Error(`${id}: a delete action takes only the object`);
    return {
      id, apiName: local(id), kind, object, displayName: str(c.get("display-name"))!,
      params, optional, restrict,
      invokes: str(c.get("invokes")), consentRule: str(c.get("consent-rule")), meaning: str(c.get("meaning")) ?? "",
    };
  });
  return { name, header, osdk, klasses, props, relations, actions };
}

export type LoadedOntology = ReturnType<typeof loadOntology>;

const q = (s: string) => JSON.stringify(s);
const HEADER = "// GENERATED from ontology/chosei.oac.kotoba by osdk/project-ontology.mts. Do not edit by hand.\n";

export function renderOntologyMts(o: LoadedOntology): string {
  const L: string[] = [
    HEADER,
    'import { defineCreateObjectAction, defineDeleteObjectAction, defineLink, defineModifyObjectAction, defineObject } from "@osdk/maker";',
    'import { foreignObject } from "./maker-kit.mts";',
    "",
  ];
  L.push("const oneOf = (values: readonly string[]) => ({", '  type: "oneOf" as const,', "  oneOf: values.map((value) => ({ label: value, value: { type: \"string\" as const, string: value } })),", "});", "");
  for (const k of o.klasses) {
    L.push(`// ${k.meaning}`, `export const ${k.varName} = defineObject({`, `  apiName: ${q(k.apiName)},`, `  displayName: ${q(k.displayName)},`,
      `  pluralDisplayName: ${q(k.plural)},`, `  primaryKeyPropertyApiName: ${q(k.pk)},`, `  titlePropertyApiName: ${q(k.title)},`, "  properties: {");
    for (const p of k.props) L.push(`    ${p.apiName}: { type: ${q(RANGE[p.range].prop)} },`);
    L.push("  },", "});", "");
  }
  const kOf = (id: string) => o.klasses.find((k) => k.id === id);
  const spaced = (s: string) => s.replace(/([a-z])([A-Z])/g, "$1 $2");
  const refs = new Map<string, string>();
  for (const r of o.relations.filter((x) => x.crossOntology)) {
    const api = local(r.range);
    if (refs.has(api)) continue;
    const v = `${lowerFirst(api)}Ref`;
    refs.set(api, v);
    L.push(`// ${api} lives in ${r.crossOntology}: imported by api name and primary key, never copied.`,
      `export const ${v} = foreignObject(${q(api)}, ${q(spaced(api))}, ${q(r.rangePlural!)}, ${q(r.rangePrimaryKey!)});`, "");
  }
  for (const r of o.relations) {
    if (r.crossOntology) {
      const many = kOf(r.domain)!;
      L.push(`// ${r.meaning}`, `export const ${camel(local(r.id))}Link = defineLink({`, `  apiName: ${q(`chosei-${local(r.id)}`)},`,
        `  one: { object: ${refs.get(local(r.range))}, metadata: { apiName: ${q(r.manyName!)} } },`,
        `  toMany: { object: ${many.varName}, metadata: { apiName: ${q(r.oneName!)} } },`,
        `  manyForeignKeyProperty: ${q(camel(local(r.fk)))},`, "} as never);", "");
      continue;
    }
    const one = kOf(r.domain)!, many = kOf(r.range)!;
    L.push(`// ${r.meaning}`, `export const ${camel(local(r.id))}Link = defineLink({`, `  apiName: ${q(`chosei-${local(r.id)}`)},`,
      `  one: { object: ${one.varName}, metadata: { apiName: ${q(r.manyName!)} } },`,
      `  toMany: { object: ${many.varName}, metadata: { apiName: ${q(r.oneName!)} } },`,
      `  manyForeignKeyProperty: ${q(camel(local(r.fk)))},`, "});", "");
  }
  for (const a of o.actions) {
    const k = kOf(a.object)!;
    if (a.kind === "delete") {
      L.push(`// ${a.meaning}`, `export const ${camel(a.apiName)} = defineDeleteObjectAction({`, `  objectType: ${k.varName},`,
        `  apiName: ${q(a.apiName)},`, `  displayName: ${q(a.displayName)},`, `  description: ${q(a.meaning)},`, "});", "");
      continue;
    }
    const params = a.params ? k.props.filter((p) => a.params!.includes(p.id)) : k.props;
    const excluded = a.kind === "modify" || a.params ? k.props.filter((p) => !params.includes(p) && p.apiName !== k.pk) : [];
    L.push(`// ${a.meaning}`, `export const ${camel(a.apiName)} = ${a.kind === "create" ? "defineCreateObjectAction" : "defineModifyObjectAction"}({`,
      `  objectType: ${k.varName},`, `  apiName: ${q(a.apiName)},`, `  displayName: ${q(a.displayName)},`, `  description: ${q(a.meaning)},`);
    if (a.kind === "create") L.push('  primaryKeyOption: "userInput",');
    if (excluded.length) L.push(`  excludedProperties: [${excluded.map((p) => q(p.apiName)).join(", ")}],`);
    L.push("  parameterConfiguration: {");
    for (const p of params) {
      const allowed = a.restrict.get(p.id) ?? p.allowed;
      L.push(`    ${p.apiName}: { customParameterType: ${q(RANGE[p.range].param)}, required: ${!a.optional.includes(p.id)}${allowed ? `, allowedValues: oneOf(${JSON.stringify(allowed)})` : ""} },`);
    }
    L.push("  },", "});", "");
  }
  return L.join("\n");
}

export function renderContractMts(o: LoadedOntology): string {
  const objects = Object.fromEntries(o.klasses.map((k) => [k.apiName, {
    primaryKey: k.pk,
    properties: Object.fromEntries(k.props.map((p) => [p.apiName, { type: RANGE[p.range].prop, allowedValues: p.allowed }])),
  }]));
  const actions = Object.fromEntries(o.actions.map((a) => [a.apiName, {
    kind: a.kind,
    objectType: local(a.object),
    allowedValues: Object.fromEntries([...a.restrict].map(([k, v]) => [camel(local(k)), v])),
    optional: a.optional.map((k) => camel(local(k))),
    invokes: a.invokes ?? null,
    consentRule: a.consentRule ?? null,
  }]));
  const cross = o.relations.filter((r) => r.crossOntology).map((r) => ({
    apiName: local(r.id), from: local(r.domain), foreignKey: camel(local(r.fk)), toOntology: r.crossOntology!, toObjectType: local(r.range),
    toPrimaryKey: r.rangePrimaryKey!, linkType: `chosei-${local(r.id)}`,
  }));
  return [
    HEADER,
    `export const ONTOLOGY_NAME = ${q(o.name)} as const;`,
    `export const AUTHORITY = ${q(str(o.header.get("authority"))!)} as const;`,
    `export const ONTOLOGY_RID = ${q(o.osdk.ontologyRid)} as const;`,
    `export const ONTOLOGY_API_NAME = ${q(o.osdk.ontologyApiName)} as const;`,
    `export const SDK_PACKAGE_NAME = ${q(o.osdk.sdkPackage)} as const;`,
    `export const OBJECT_TYPES = ${JSON.stringify(objects, null, 2)} as const;`,
    `export const ACTIONS = ${JSON.stringify(actions, null, 2)} as const;`,
    `export const CROSS_ONTOLOGY_LINKS = ${JSON.stringify(cross, null, 2)} as const;`,
    "",
  ].join("\n");
}

if (import.meta.main) {
  const o = loadOntology();
  const outputs: Array<[string, string]> = [
    [join(osdkDir, "ontology.mts"), renderOntologyMts(o)],
    [join(osdkDir, "oac-contract.mts"), renderContractMts(o)],
  ];
  const check = process.argv.includes("--check");
  for (const [path, text] of outputs) {
    if (check) {
      let current = "";
      try { current = readFileSync(path, "utf8"); } catch { /* missing */ }
      if (current !== text) throw new Error(`${path} differs from ontology/chosei.oac.kotoba; run pnpm run generate`);
    } else writeFileSync(path, text);
  }
  console.log(`${check ? "Verified" : "Wrote"} ontology.mts and oac-contract.mts from ${o.name} (${o.klasses.length} object types, ${o.actions.length} actions)`);
}
