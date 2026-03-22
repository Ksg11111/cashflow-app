import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import { getUserId, created, badReq, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE  = process.env.FIXED_COSTS_TABLE!;

interface CreateFixedCostBody {
  name: string;
  amount: number;
  debitDay: number;  // 0 = 末日
  category: string;
  paymentMethod: 'bank' | 'credit';
  creditCardId?: string;
  memo?: string;
}

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);
    if (!event.body) return badReq('Request body is required');

    const body = JSON.parse(event.body) as CreateFixedCostBody;
    if (!body.name || body.amount == null || body.debitDay == null) {
      return badReq('name, amount, debitDay are required');
    }
    if (typeof body.amount !== 'number' || body.amount <= 0) {
      return badReq('amount must be a positive number');
    }

    const item = {
      userId,
      id:            randomUUID(),
      name:          body.name.trim().slice(0, 200),
      amount:        Math.round(body.amount),
      debitDay:      Number(body.debitDay),
      category:      body.category ?? 'other',
      paymentMethod: body.paymentMethod ?? 'bank',
      creditCardId:  body.creditCardId ?? null,
      memo:          body.memo?.slice(0, 500) ?? '',
      createdAt:     new Date().toISOString(),
    };

    await client.send(new PutCommand({ TableName: TABLE, Item: item }));
    return created(item);
  } catch (err) {
    return serverErr(err);
  }
}
