import { tools, runTool } from './mpc.ts'

console.log('Found ' + tools.length + ' tools:')
for (const tool of tools) console.log('- ' + tool.name)

console.log(await runTool('get_vacations', {}))
process.exit()