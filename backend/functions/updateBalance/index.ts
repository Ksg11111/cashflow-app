import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { getUserId, ok, badReq, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));
const sns    = new SNSClient({});

const TABLE         = process.env.BALANCE_TABLE!;
const ALERT_TOPIC   = process.env.ALERT_TOPIC_ARN!;
const THRESHOLD     = Number(process.env.ALERT_THRESHOLD ?? 50000);

interface UpdateBalanceBody {
  balance:   number;
  note?:     string;
  date?:     string; // "YYYY-MM-DD"
}

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId = getUserId(event);
    if (!event.body) return badReq('Request body is required');

    const body = JSON.parse(event.body) as UpdateBalanceBody;
    if (body.balance == null || typeof body.balance !== 'number') {
      return badReq('balance is required and must be a number');
    }
    if (body.balance < 0) return badReq('balance must be >= 0');

    const date = body.date ?? new Date().toISOString().slice(0, 10);
    const item = {
      userId,
      date,
      balance:   Math.round(body.balance),
      note:      body.note?.slice(0, 500) ?? '',
      updatedAt: new Date().toISOString(),
    };

    await dynamo.send(new PutCommand({ TableName: TABLE, Item: item }));

    // SNS alert if balance drops below threshold
    if (item.balance < THRESHOLD && ALERT_TOPIC) {
      await sns.send(new PublishCommand({
        TopicArn: ALERT_TOPIC,
        Subject:  '残高アラート',
        Message:  `口座残高が ¥${item.balance.toLocaleString()} になりました（しきい値: ¥${THRESHOLD.toLocaleString()}）`,
      }));
    }

    return ok(item);
  } catch (err) {
    return serverErr(err);
  }
}
