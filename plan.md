I need you to thoroughly analyze and debug the semantic retrieval pipeline of my KuralMind AI project.

Problem:

The application successfully generates modern reflections, but it frequently retrieves an unrelated Thirukkural for the user's query.

Example 1

User Query:
"My manager asked me to manipulate project progress reports before presenting them to the client. If I refuse, I may lose my promotion. If I agree, I feel dishonest."

Expected concepts:
- honesty
- truthfulness
- integrity
- justice
- workplace ethics

Retrieved Kural:
"செய்யாமல் செய்த உதவிக்கு..."

This Kural belongs to gratitude and is semantically incorrect.

--------------------------------------------------

Example 2

User Query:
"I keep comparing myself with my friends. They already have internships while I'm still struggling. I feel jealous and anxious."

Expected concepts:
- envy
- comparison
- confidence
- perseverance
- self growth

Retrieved Kural:
"உதவி வரைத்தன்று உதவி..."

Again, this belongs to gratitude rather than self-development.

--------------------------------------------------

Example 3

User Query:
"I'm building an AI application that can generate fake videos. It may earn money but can also spread misinformation."

Retrieved Kural:
"பிறர்க்கு இன்னா செய்யாமை..."

This retrieval is correct.

--------------------------------------------------

I want you to investigate the ENTIRE retrieval pipeline.

Please inspect:

1. How embeddings are generated.
2. Which embedding model is being used.
3. What exact text is embedded.
4. Whether only the Tamil verse is embedded.
5. Whether only the English meaning is embedded.
6. Whether explanation is embedded.
7. Whether chapter names are embedded.
8. Whether themes/tags are embedded.
9. Whether metadata is ignored during embedding.

Then inspect the vector search.

Check:

- similarity scores
- top 10 retrieved Kurals
- cosine similarities
- whether the correct Kural exists in Top 10
- whether the reranker changes ranking
- whether filters remove good candidates

If reranking is missing,
recommend and implement a reranking stage.

Also verify:

- embedding dimension
- vector normalization
- chunk construction
- duplicate vectors
- missing metadata
- incorrect indexing
- stale vector database
- accidental embedding truncation
- incorrect tokenizer usage

I also want you to inspect whether the retrieval relies too heavily on literal keywords instead of semantic meaning.

For each failed query, print:

Top 10 retrieved Kurals

Similarity score

Chapter

Reason why each was retrieved

Expected Kural(s)

Reason expected Kural should rank higher

Finally propose concrete improvements.

Possible improvements to evaluate:

✓ richer embedding text

✓ adding semantic themes

✓ chapter metadata

✓ virtue/category labels

✓ modern examples in embedding

✓ hybrid BM25 + vector search

✓ reranking

✓ query expansion

✓ multi-vector retrieval

✓ metadata filtering

✓ top-k tuning

✓ similarity threshold tuning

Do not make assumptions.

Inspect the actual implementation and explain every weakness with evidence before modifying the code.