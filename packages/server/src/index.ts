/**
 * Security Wiki Server Entry Point
 */

import Koa from 'koa'
import cors from '@koa/cors'
import bodyParser from 'koa-bodyparser'
import { securityWikiRouter } from './routes/security-wiki'

const app = new Koa()
const PORT = process.env.PORT || 3000

app.use(cors())
app.use(bodyParser())

app.use(securityWikiRouter.routes())
app.use(securityWikiRouter.allowedMethods())

app.listen(PORT, () => {
  console.log(`Security Wiki Server running on http://localhost:${PORT}`)
  console.log(`API endpoints: http://localhost:${PORT}/api/security-wiki`)
})