import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { GoogleGenAI } from '@google/genai'
import { tools, runTool } from './mpc.ts'

const MODEL = 'gemini-3.5-flash-lite'
const RULES = `You are helping a vacation store. Before adding or changing: say what you will do, and wait for approval.`

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

function askAI(input: string | any[], lastId?: string) {
  return ai.interactions.create({
    model: MODEL,
    system_instruction: RULES,
    tools,
    input,
    previous_interaction_id: lastId
  })
}

async function runCalls(calls: any[], used: string[]) {
  const results: any[] = []
  for (const call of calls) {
    const text = await runTool(call.name, call.arguments)
    console.log(call.name, call.arguments)
    used.push(call.name)
    results.push({
      type: 'function_result',
      name: call.name,
      call_id: call.id,
      result: [{ type: 'text', text }]
    })
  }
  return results
}

const app = express()
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }))
app.use(express.json())

app.post('/chat', async (req: express.Request, res: express.Response) => {
  const { question, lastId } = req.body as { question: string; lastId: string }
  if (!question) {
    return res.status(400).json({ error: 'Question is required' })
  }

  const used: string[] = []
  let reply: any = await askAI(question, lastId || undefined)

  for (let i = 0; i < 5; i++) {
    const calls = reply.steps.filter((s: any) => s.type === 'function_call')
    if (calls.length === 0) break
    const results = await runCalls(calls, used)
    reply = await askAI(results, reply.id)
  }

  const answer = reply.output_text || 'I couldn\'t answer. Please ask something else'
  res.status(200).json({ answer, used, lastId: reply.id })
})


app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.message)
  if (err.status === 429) {
    return res.status(429).json({ error: 'Too many questions. Please wait a minute' } as any)
  }
  res.status(500).json({ error: 'Something went wrong. The chat terminal says: ' + err.message } as any)
})

const chatPort = Number(process.env.CHAT_PORT) || 4000
app.listen(chatPort, () => console.log(`Chat is running: http://localhost:${chatPort}`))