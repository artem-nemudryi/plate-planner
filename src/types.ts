export interface VariableValue {
  id: string;
  label: string;
}

export interface Variable {
  id: string;
  name: string;
  colorIndex: number;
  values: VariableValue[];
}

/** variableId → valueId */
export type WellValues = Record<string, string>;

export interface WellAssignment {
  wellId: string;
  values: WellValues;
}

export interface ProjectMeta {
  projectName: string;
  experimentName: string;
  operator: string;
  description: string;
}

export interface Project {
  meta: ProjectMeta;
  variables: Variable[];
  wells: Record<string, WellAssignment>;
  plateFormat?: number;
}
