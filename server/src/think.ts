import 'dotenv/config'
import { GoogleGenAI } from '@google/genai'
import { tools } from './mpc.ts'

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

const reply = await ai.interactions.create({
  model: 'gemini-3.5-flash-lite',
  input: 'What are my vacations?',
  tools
})

for (const step of reply.steps) {
  if (step.type === 'function_call') {
    console.log('The AI asks: ' + step.name)
    console.log(step.arguments)
  }
}
process.exit()