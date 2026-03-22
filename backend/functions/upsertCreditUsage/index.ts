import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import { getUserId, ok, badReq, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE  = process.env.CREDIT_USAGE_TABLE!;

interface UpsertUsageBody {
  cardId:  string;
  yearMonth: string; // "2025-01"
  amount: number;
}

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);
    if (!event.body) return badReq('Request body is required');

    const body = JSON.parse(event.body) as UpsertUsageBody;
    if (!body.cardId || !body.yearMonth || body.amount == null) {
      return badReq('cardId, yearMonth, amount are required');
    }
    if (!/^\d{4}-\d{2}$/.test(body.yearMonth)) {
      return badReq('yearMonth must be in YYYY-MM format');
    }
    if (typeof body.amount !== 'number' || body.amount < 0) {
      return badReq('amount must be a non-negative number');
    }

    // Deterministic id for upsert: one usage record per user+card+month
    const id = `${body.cardId}#${body.yearMonth}`;

    const item = {
      userId,
      id,
      cardId:    body.cardId,
      yearMonth: body.yearMonth,
      amount:    Math.round(body.amount),
      updatedAt: new Date().toISOString(),
    };

    await client.send(new PutCommand({ TableName: TABLE, Item: item }));
    return ok(item);
  } catch (err) {
    return serverErr(err);
  }
}
