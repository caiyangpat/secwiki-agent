/**
 * Security Wiki Routes
 */

import Router from '@koa/router'
import { getRAGEngine } from '../../services/security-wiki/rag-engine'

export const securityWikiRouter = new Router({
  prefix: '/api/security-wiki',
})

securityWikiRouter.get('/health', (ctx) => {
  ctx.body = {
    status: 'ok',
    message: 'Security Wiki API is running',
    timestamp: Date.now(),
  }
})

securityWikiRouter.get('/test', (ctx) => {
  ctx.body = {
    message: 'Security Wiki module loaded successfully',
    features: ['wiki', 'qa', 'documents', 'graph'],
  }
})

securityWikiRouter.post('/qa/ask', async (ctx) => {
  try {
    const { question } = ctx.request.body as { question: string }
    
    if (!question) {
      ctx.status = 400
      ctx.body = { error: 'Question is required' }
      return
    }

    const ragEngine = getRAGEngine()
    const answer = await ragEngine.query(question)

    ctx.body = {
      success: true,
      data: answer,
    }
  } catch (error) {
    console.error('[SecurityWiki] QA endpoint error:', error)
    ctx.status = 500
    ctx.body = {
      success: false,
      error: 'Internal server error',
    }
  }
})

securityWikiRouter.get('/wiki/search', async (ctx) => {
  try {
    const q = ctx.query.q as string

    if (!q) {
      ctx.status = 400
      ctx.body = { error: 'Search query is required' }
      return
    }

    ctx.body = {
      success: true,
      data: {
        entries: [],
        total: 0,
      },
    }
  } catch (error) {
    console.error('[SecurityWiki] Wiki search error:', error)
    ctx.status = 500
    ctx.body = {
      success: false,
      error: 'Internal server error',
    }
  }
})

securityWikiRouter.post('/documents/upload', async (ctx) => {
  try {
    ctx.body = {
      success: true,
      data: {
        id: 'doc_' + Date.now(),
        status: 'processing',
      },
    }
  } catch (error) {
    console.error('[SecurityWiki] Document upload error:', error)
    ctx.status = 500
    ctx.body = {
      success: false,
      error: 'Internal server error',
    }
  }
})

securityWikiRouter.get('/documents', async (ctx) => {
  ctx.body = {
    success: true,
    data: {
      items: [],
      total: 0,
    },
  }
})