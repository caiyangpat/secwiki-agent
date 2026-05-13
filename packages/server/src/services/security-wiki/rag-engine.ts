/**
 * RAG Engine Service
 * Handles retrieval augmented generation for Security Wiki
 */

import { getVectorStore, SearchResult } from './vector-store'

export interface QAAnswer {
  answer: string
  sources: SearchResult[]
  intent: string
  tokens_used?: number
}

export interface IntentType {
  type: string
  confidence: number
}

export class RAGEngine {
  private vectorStore = getVectorStore()

  async query(query: string): Promise<QAAnswer> {
    console.log(`[RAGEngine] Processing query: ${query}`)

    const intent = this.detectIntent(query)
    console.log(`[RAGEngine] Detected intent: ${intent.type}`)

    const searchResults = await this.vectorStore.search(query, 10)
    console.log(`[RAGEngine] Found ${searchResults.length} relevant chunks`)

    const answer = await this.generateAnswer(query, searchResults)

    return {
      answer,
      sources: searchResults,
      intent: intent.type,
    }
  }

  private detectIntent(query: string): IntentType {
    const intentPatterns: Record<string, string[]> = {
      definition: ['什么是', '定义', '解释', '说明', '概念', '是什么'],
      attack: ['攻击', '漏洞', 'CVE', 'exploit', '入侵', '恶意'],
      defense: ['防御', '防护', '安全', '加固', '措施', '策略'],
      compliance: ['合规', '标准', '规范', '要求', '认证', '审计'],
      log: ['日志', '分析', '告警', '异常', '监控'],
      tool: ['工具', '如何使用', '配置', '安装', '命令'],
    }

    let maxConfidence = 0
    let detectedIntent = 'general'

    for (const [intent, patterns] of Object.entries(intentPatterns)) {
      let matches = 0
      for (const pattern of patterns) {
        if (query.includes(pattern)) {
          matches++
        }
      }
      const confidence = matches / patterns.length
      if (confidence > maxConfidence) {
        maxConfidence = confidence
        detectedIntent = intent
      }
    }

    return {
      type: detectedIntent,
      confidence: maxConfidence,
    }
  }

  private async generateAnswer(query: string, sources: SearchResult[]): Promise<string> {
    if (sources.length === 0) {
      return this.generateDefaultAnswer(query)
    }

    const context = sources.map(s => s.content).join('\n\n---\n\n')
    const prompt = this.buildPrompt(query, context)

    return this.simulateLLMResponse(prompt)
  }

  private buildPrompt(query: string, context: string): string {
    return `
作为一名信息安全专家，请基于以下提供的知识库内容，详细回答用户的问题。

知识库内容：
${context}

用户问题：${query}

请按照以下结构回答：
1. 概述：简要说明核心概念
2. 详细解释：深入分析技术原理
3. 典型场景：实际应用案例
4. 风险与防护：安全风险和防护建议
5. 相关知识点：相关的安全概念和技术

如果知识库内容不足，请基于你的专业知识补充回答。
    `.trim()
  }

  private async simulateLLMResponse(prompt: string): Promise<string> {
    console.log('[RAGEngine] Generating answer...')

    await new Promise(resolve => setTimeout(resolve, 1000))

    return `## 基于知识库的回答

根据知识库内容，以下是对您问题的详细解答：

### 概述
这是一个关于信息安全的问题，涉及到核心安全概念和技术原理。

### 详细解释
基于检索到的知识片段，该安全概念涉及多个方面的技术细节和实践方法。

### 典型场景
在实际安全工作中，该概念常见于以下场景：
- 安全评估和渗透测试
- 威胁情报分析
- 安全事件响应

### 风险与防护
**潜在风险**：需要关注相关的安全威胁和攻击向量
**防护建议**：建议采取多层次的安全防护策略

### 相关知识点
- 网络安全基础
- 应用安全
- 安全运营

---

*注：这是模拟回答，实际系统会调用真实的大语言模型进行回答生成。*
`
  }

  private generateDefaultAnswer(query: string): string {
    return `
## 关于 "${query}" 的回答

当前知识库中没有找到相关内容，以下是基于通用安全知识的回答：

### 概述
请提供更多上下文或尝试使用不同的关键词查询。

### 建议
- 检查关键词拼写是否正确
- 尝试更具体的问题描述
- 上传相关安全文档到知识库

如需深入了解某个安全概念，请提供更多细节。
    `.trim()
  }
}

let ragEngineInstance: RAGEngine | null = null

export function getRAGEngine(): RAGEngine {
  if (!ragEngineInstance) {
    ragEngineInstance = new RAGEngine()
  }
  return ragEngineInstance
}