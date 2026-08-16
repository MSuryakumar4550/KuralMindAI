package com.kuralmindai.service.evaluation;

import com.kuralmindai.service.model.WisdomContext;

public interface ResponseEvaluationService {

    EvaluationResult evaluate(String generatedResponse, WisdomContext context);

}
