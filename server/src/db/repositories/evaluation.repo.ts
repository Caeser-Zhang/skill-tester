import { getDb } from '../index.js';
import { Evaluation } from '../../types/index.js';
import { v4 as uuid } from 'uuid';

export class EvaluationRepo {
  create(evaluation: Omit<Evaluation, 'id' | 'createdAt'>): Evaluation {
    const db = getDb();
    const id = uuid();
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO evaluations (id, test_id, self_score, discriminator_score, final_score, dimensions, key_point_results, suggestions, self_evaluation, discriminator_evaluation, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      evaluation.testId,
      evaluation.selfEvaluation.overallScore,
      evaluation.discriminatorEvaluation.overallScore,
      evaluation.finalScore,
      JSON.stringify(evaluation.selfEvaluation.dimensions),
      JSON.stringify(evaluation.selfEvaluation.keyPointResults),
      JSON.stringify(evaluation.suggestions),
      JSON.stringify(evaluation.selfEvaluation),
      JSON.stringify(evaluation.discriminatorEvaluation),
      now
    );
    return { ...evaluation, id, createdAt: now };
  }

  findByTestId(testId: string): Evaluation | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM evaluations WHERE test_id = ?').get(testId) as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  findById(id: string): Evaluation | undefined {
    const db = getDb();
    const r = db.prepare('SELECT * FROM evaluations WHERE id = ?').get(id) as any;
    if (!r) return undefined;
    return this.mapRow(r);
  }

  private mapRow(r: any): Evaluation {
    const selfEval = JSON.parse(r.self_evaluation || '{}');
    const discEval = JSON.parse(r.discriminator_evaluation || '{}');
    return {
      id: r.id,
      testId: r.test_id,
      selfEvaluation: selfEval,
      discriminatorEvaluation: discEval,
      finalScore: r.final_score,
      suggestions: JSON.parse(r.suggestions || '[]'),
      createdAt: r.created_at,
    };
  }
}
