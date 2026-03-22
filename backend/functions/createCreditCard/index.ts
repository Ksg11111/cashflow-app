import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';
import { getUserId, created, badReq, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE  = process.env.CREDIT_CARDS_TABLE!;

const VALID_COLORS = new Set(['red', 'blue', 'green', 'gold', 'purple', 'gray']);

interface CreateCardBody {
  name: string;
  closingDay: number;
  debitDay: number;
  debitMonthOffset: 0 | 1;
  color: string;
}

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);
    if (!event.body) return badReq('Request body is required');

    const body = JSON.parse(event.body) as CreateCardBody;
    if (!body.name) return badReq('name is required');
    if (!VALID_COLORS.has(body.color)) return badReq('Invalid color');

    const item = {
      userId,
      id:               randomUUID(),
      name:             body.name.trim().slice(0, 100),
      closingDay:       Number(body.closingDay),
      debitDay:         Number(body.debitDay),
      debitMonthOffset: body.debitMonthOffset ?? 1,
      color:            body.color,
      createdAt:        new Date().toISOString(),
    };

    await client.send(new PutCommand({ TableName: TABLE, Item: item }));
    return created(item);
  } catch (err) {
    return serverErr(err);
  }
}
