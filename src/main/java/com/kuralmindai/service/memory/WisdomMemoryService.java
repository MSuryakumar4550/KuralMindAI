package com.kuralmindai.service.memory;

import com.kuralmindai.entity.Kural;
import com.kuralmindai.service.model.QueryAnalysis;
import com.kuralmindai.service.model.WisdomMemory;

public interface WisdomMemoryService {

    WisdomMemory buildWisdomMemory(String conversationHistory, QueryAnalysis analysis);

    void updateMemory(WisdomMemory memory, Kural selectedKural, String aiResponse, QueryAnalysis analysis);

}
