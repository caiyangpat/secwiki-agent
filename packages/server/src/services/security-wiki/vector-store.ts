/**
 * Vector Store Service
 * Handles vector storage and semantic search
 * 
 * Note: This is a simplified implementation without ChromaDB
 * For production, you would integrate with a proper vector database
 */

export interface ChunkMetadata {
  document_id: string
  chunk_index: number
  category?: string
  source_type?: string
  created_at: number
}

export interface SearchResult {
  id: string
  content: string
  metadata: ChunkMetadata
  distance: number
}

export class VectorStore {
  private chunks: Map<string, { content: string; metadata: ChunkMetadata }> = new Map()
  private isInitialized = true

  async addChunks(
    chunks: Array<{
      id: string
      content: string
      metadata: ChunkMetadata
    }>
  ): Promise<void> {
    for (const chunk of chunks) {
      this.chunks.set(chunk.id, { content: chunk.content, metadata: chunk.metadata })
    }
    console.log(`[VectorStore] Added ${chunks.length} chunks`)
  }

  async search(
    query: string,
    limit: number = 5,
    filter?: Partial<ChunkMetadata>
  ): Promise<SearchResult[]> {
    const results: SearchResult[] = []
    
    for (const [id, chunk] of this.chunks) {
      if (filter) {
        if (filter.document_id && chunk.metadata.document_id !== filter.document_id) continue
        if (filter.category && chunk.metadata.category !== filter.category) continue
      }

      const distance = this.calculateSimilarity(query, chunk.content)
      results.push({
        id,
        content: chunk.content,
        metadata: chunk.metadata,
        distance,
      })
    }

    results.sort((a, b) => a.distance - b.distance)
    return results.slice(0, limit)
  }

  private calculateSimilarity(query: string, content: string): number {
    const queryWords = query.toLowerCase().split(/\s+/)
    const contentWords = content.toLowerCase().split(/\s+/)
    
    let matches = 0
    for (const word of queryWords) {
      if (contentWords.includes(word)) {
        matches++
      }
    }
    
    return 1 - (matches / Math.max(queryWords.length, 1))
  }

  async deleteByDocumentId(documentId: string): Promise<void> {
    for (const [id, chunk] of this.chunks) {
      if (chunk.metadata.document_id === documentId) {
        this.chunks.delete(id)
      }
    }
    console.log(`[VectorStore] Deleted chunks for document ${documentId}`)
  }

  isAvailable(): boolean {
    return this.isInitialized
  }
}

let vectorStoreInstance: VectorStore | null = null

export function getVectorStore(): VectorStore {
  if (!vectorStoreInstance) {
    vectorStoreInstance = new VectorStore()
  }
  return vectorStoreInstance
}