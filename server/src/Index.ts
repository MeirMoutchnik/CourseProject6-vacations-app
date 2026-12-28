import { McpServer } from '@modelcontextprotocol/server'
import { serveStdio } from '@modelcontextprotocol/server/stdio'
import { z } from 'zod'

const API = process.env.API_URL || 'http://localhost:3000'

function answer(text: string) {
  return { content: [{ type: 'text' as const, text: text }] }
}

function fail(text: string) {
  return { isError: true as const, content: [{ type: 'text' as const, text: text }] }
}

function send(method: string, path: string, data: any) {
  const options: RequestInit = {
    method: method,
    headers: { 'Content-Type': 'application/json' }
  }
  if (method !== 'GET' && method !== 'HEAD') {
    options.body = JSON.stringify(data)
  }
  return fetch(API + path, options)
}

function createServer() {
    const server = new McpServer({ name: 'vacations', version: '1.0.0' })

    server.registerTool(
        'get_vacations',
        { description: 'Returns the list of all vacations' },
        async () => {
            const res = await send('GET', '/vacations', {})
            if (!res.ok) return fail('Failed to find vacations')
            const vacations = await res.json()
            return answer(JSON.stringify(vacations))
        }
    )
    
    server.registerTool(
        'get_vacation',
        { description: 'Returns one vacation by id', inputSchema: z.object({ id: z.number() }) },
        async ({ id }: { id: number }) => {
            const res = await send('GET', '/vacations/' + id, {})
            if (!res.ok) return fail('Failed to find vacation')
            const vacation = await res.json()
            return answer(JSON.stringify(vacation))
        }
    )

    server.registerTool(
        'add_vacation',
        { description: 'Adds a new vacation', inputSchema: z.object({ name: z.string(), description: z.string(), price: z.number() }) },
        async ({ name, description, price }: { name: string, description: string, price: number }) => {
            const res = await send('POST', '/vacations', { name, description, price })
            if (!res.ok) return fail('Failed to add vacation')
            const vacation = await res.json()
            return answer(JSON.stringify(vacation))
        }
    )

    server.registerTool(
        'update_vacation',
        { description: 'Updates a vacation by id', inputSchema: z.object({ id: z.number(), name: z.string(), description: z.string(), price: z.number() }) },
        async ({ id, name, description, price }: { id: number, name: string, description: string, price: number }) => {
            const res = await send('PUT', '/vacations/' + id, { name, description, price })
            if (!res.ok) return fail('Failed to update vacation')
            const vacation = await res.json()
            return answer(JSON.stringify(vacation))
        }
    )

    server.registerTool(
        'delete_vacation',
        { description: 'Deletes a vacation by id', inputSchema: z.object({ id: z.number() }) },
        async ({ id }: { id: number }) => {
            const res = await send('DELETE', '/vacations/' + id, {})
            return answer(res.ok ? 'Vacation deleted successfully' : 'Failed to delete vacation')
        }
    )

    return server
}

serveStdio(createServer)
console.error('MCP server is running')