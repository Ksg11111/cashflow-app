import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { getUserId, ok, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const TABLE  = process.env.CREDIT_CARDS_TABLE!;

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);

    const result = await client.send(new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: 'userId = :uid',
      ExpressionAttributeValues: { ':uid': userId },
    }));

    return ok(result.Items ?? []);
  } catch (err) {
    return serverErr(err);
  }
}
