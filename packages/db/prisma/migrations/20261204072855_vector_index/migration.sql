CREATE INDEX "knowledge_snippets_embedding_hnsw_idx" ON "knowledge_snippets" USING hnsw ("embedding" vector_cosine_ops);
