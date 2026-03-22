import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, DeleteCommand, GetCommand } from '@aws-sdk/lib-dynamodb';
import { getUserId, noContent, notFound, badReq, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE  = process.env.FIXED_COSTS_TABLE!;

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);
    const id     = event.pathParameters?.id;
    if (!id) return badReq('Path parameter id is required');

    // Ownership check — ensure the item belongs to the caller
    const existing = await client.send(new GetCommand({
      TableName: TABLE,
      Key: { userId, id },
    }));
    if (!existing.Item) return notFound('Fixed cost not found');

    await client.send(new DeleteCommand({
      TableName: TABLE,
      Key: { userId, id },
    }));

    return noContent();
  } catch (err) {
    return serverErr(err);
  }
}
