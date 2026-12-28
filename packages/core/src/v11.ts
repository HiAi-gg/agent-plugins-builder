// Unmodified Apache-2.0 schemas from agentplugins/agent-plugins-spec
// 3d00b03add3144cf21697ece5b233cb2af41d886. See packages/npm/SCHEMA-LICENSE.txt.
import Ajv2020 from 'ajv/dist/2020';
import plugin from './schemas/v11/plugin.schema.json';
import mcp from './schemas/v11/mcp.schema.json';
import hooks from './schemas/v11/hooks.schema.json';

export const schemas11 = { plugin, mcp, hooks };
const ajv = new Ajv2020({ allErrors: true, strict: false });
export function validator11(kind: keyof typeof schemas11) {
  return ajv.compile(schemas11[kind]);
}
