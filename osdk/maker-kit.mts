// Small helpers over @osdk/maker so each app's ontology.mts reads as a list of object types,
// link types and create / modify / delete action types. Shared by the Awai standard apps.
import {
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineDeleteObjectAction,
  defineLink,
  defineModifyObjectAction,
  defineObject,
  importOntologyEntity,
} from "@osdk/maker";

/** What defineObject returns: `ObjectType` (maker 0.95) or `ObjectTypeDefinition` (maker 0.99). */
type AnyObject = ObjectType | ReturnType<typeof defineObject>;

type PropType = "string" | "integer" | "double" | "boolean" | "timestamp";
export const str = { type: "string" } as const;
export const int = { type: "integer" } as const;
export const dbl = { type: "double" } as const;
export const bool = { type: "boolean" } as const;
export const ts = { type: "timestamp" } as const;

export interface ObjectDef {
  apiName: string;
  displayName: string;
  pluralDisplayName: string;
  description: string;
  primaryKey: string;
  title: string;
  properties: Record<string, { type: PropType }>;
  implementsInterfaces?: unknown;
}

export function object(def: ObjectDef): ObjectType {
  return defineObject({
    apiName: def.apiName,
    displayName: def.displayName,
    pluralDisplayName: def.pluralDisplayName,
    description: def.description,
    primaryKeyPropertyApiName: def.primaryKey,
    titlePropertyApiName: def.title,
    properties: Object.fromEntries(Object.entries(def.properties).map(([k, v]) => [k, { type: v.type }])),
    ...(def.implementsInterfaces ? { implementsInterfaces: def.implementsInterfaces as never } : {}),
  } as never) as unknown as ObjectType;
}

/** A cross-app object type, referenced by api name and primary key only (never copied). */
export function foreignObject(apiName: string, displayName: string, pluralDisplayName: string, primaryKey: string): ObjectType {
  const entity = {
    __type: OntologyEntityTypeEnum.OBJECT_TYPE,
    apiName,
    displayName,
    pluralDisplayName,
    primaryKeyPropertyApiName: primaryKey,
    titlePropertyApiName: primaryKey,
    properties: [{ apiName: primaryKey, type: "string", displayName: primaryKey }],
  };
  importOntologyEntity(entity as unknown as Parameters<typeof importOntologyEntity>[0]);
  return entity as unknown as ObjectType;
}

/** one-to-many link; `fk` is the property on the many side holding the one side's primary key. */
export function link(apiName: string, one: AnyObject, oneSideName: string, many: AnyObject, manySideName: string, fk: string) {
  const meta = (n: string) => ({ apiName: n, displayName: n, pluralDisplayName: n, visibility: "NORMAL" as const });
  return defineLink({ apiName, one: { object: one, metadata: meta(manySideName) }, toMany: { object: many, metadata: meta(oneSideName) }, manyForeignKeyProperty: fk } as never);
}

type Param =
  | PropType
  | { type: PropType; required?: boolean; oneOf?: readonly string[]; maxLength?: number; minLength?: number; regex?: string; min?: number; max?: number };

const labelled = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({ label: value, value: { type: "string" as const, string: value } })),
});

function paramConfig(params: Record<string, Param>, defaultRequired: boolean) {
  return Object.fromEntries(
    Object.entries(params).map(([k, p]) => {
      const d = typeof p === "string" ? { type: p } : p;
      const cfg: Record<string, unknown> = { customParameterType: d.type, required: d.required ?? defaultRequired };
      if ("oneOf" in d && d.oneOf) cfg.allowedValues = labelled(d.oneOf);
      else if ("maxLength" in d || "minLength" in d || "regex" in d)
        cfg.allowedValues = { type: "text", ...(d.minLength !== undefined && { minLength: d.minLength }), ...(d.maxLength !== undefined && { maxLength: d.maxLength }), ...(d.regex !== undefined && { regex: d.regex }) };
      else if ("min" in d || "max" in d)
        cfg.allowedValues = { type: "range", ...(d.min !== undefined && { min: { type: "integer", integer: d.min } }), ...(d.max !== undefined && { max: { type: "integer", integer: d.max } }) };
      return [k, cfg];
    }),
  );
}

const propKeys = (o: AnyObject) => Object.keys((o as unknown as { properties: Record<string, unknown> }).properties);
const pkOf = (o: AnyObject) => (o as unknown as { primaryKeyPropertyApiName: string }).primaryKeyPropertyApiName;

/** Create action: every listed parameter maps to the property of the same name (required by default). */
export function createAction(objectType: AnyObject, apiName: string, displayName: string, description: string, params: Record<string, Param>) {
  const excluded = propKeys(objectType).filter((k) => !(k in params) && k !== pkOf(objectType));
  return defineCreateObjectAction({
    objectType,
    apiName,
    displayName,
    description,
    primaryKeyOption: "userInput",
    ...(excluded.length ? { excludedProperties: excluded } : {}),
    parameterConfiguration: paramConfig(params, true),
  } as never);
}

/** Modify action: only the listed properties can change; unlisted ones are excluded. */
export function modifyAction(objectType: AnyObject, apiName: string, displayName: string, description: string, params: Record<string, Param>) {
  const excluded = propKeys(objectType).filter((k) => !(k in params) && k !== pkOf(objectType));
  return defineModifyObjectAction({
    objectType,
    apiName,
    displayName,
    description,
    ...(excluded.length ? { excludedProperties: excluded } : {}),
    parameterConfiguration: paramConfig(params, true),
  } as never);
}

export function deleteAction(objectType: AnyObject, apiName: string, displayName: string, description: string) {
  return defineDeleteObjectAction({ objectType, apiName, displayName, description } as never);
}
