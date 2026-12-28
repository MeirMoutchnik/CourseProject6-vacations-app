import fs from 'node:fs'
import path from 'node:path'

const file = path.resolve('src/Index.ts')

const server = { command: 'node', args: [file] }

function save(name: string, settings: any) {
  const config = { mcpServers: { vacations: settings } }
  fs.writeFileSync(name, JSON.stringify(config, null, 2))
  console.log('File created: ' + name) 
}

fs.mkdirSync('.cursor', { recursive: true })
save('.cursor/mcp.json', server)
save('.mcp.json', { type: 'stdio', ...server, tools: ['*'] })