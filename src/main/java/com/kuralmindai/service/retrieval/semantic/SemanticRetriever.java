package com.kuralmindai.service.retrieval.semantic;

import com.kuralmindai.service.retrieval.RetrievalResult;

public interface SemanticRetriever {

    RetrievalResult retrieve(String query);

}