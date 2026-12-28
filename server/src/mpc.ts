import { Client } from '@modelcontextprotocol/client'
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio'

const client = new Client({ name: 'vacations', version: '1.0.0' })
const transport = new StdioClientTransport({
  command: 'node',
  args: ['src/Index.ts']
})
await client.connect(transport)

const list = await client.listTools()
export const tools = list.tools.map(tool => ({
  type: 'function' as const,
  name: tool.name,
  description: tool.description,
  parameters: tool.inputSchema
}))

export async function runTool(name: string, args: any) {
  const result = await client.callTool({ name, arguments: args })
  const first = result.content[0]
  return first?.type === 'text' ? first.text : ''
}