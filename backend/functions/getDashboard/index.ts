import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { getUserId, ok, serverErr, AWSLambdaEvent } from '/opt/nodejs/utils';

const client = DynamoDBDocumentClient.from(new DynamoDBClient({}));

const TABLES = {
  fixedCosts:   process.env.FIXED_COSTS_TABLE!,
  creditCards:  process.env.CREDIT_CARDS_TABLE!,
  creditUsage:  process.env.CREDIT_USAGE_TABLE!,
  balance:      process.env.BALANCE_TABLE!,
};

async function queryAll(table: string, userId: string, extraParams: object = {}) {
  const result = await client.send(new QueryCommand({
    TableName: table,
    KeyConditionExpression: 'userId = :uid',
    ExpressionAttributeValues: { ':uid': userId },
    ...extraParams,
  }));
  return result.Items ?? [];
}

export async function handler(event: AWSLambdaEvent) {
  try {
    const userId    = getUserId(event);
    const yearMonth = (event.queryStringParameters?.yearMonth as string) ??
                      new Date().toISOString().slice(0, 7);

    const [fixedCosts, creditCards, allUsages, balanceHistory] = await Promise.all([
      queryAll(TABLES.fixedCosts,  userId),
      queryAll(TABLES.creditCards, userId),
      queryAll(TABLES.creditUsage, userId),
      queryAll(TABLES.balance,     userId, {
        ScanIndexForward: false,  // newest first
        Limit: 5,
      }),
    ]);

    const creditUsageThisMonth = allUsages.filter((u) => u.yearMonth === yearMonth);

    // Latest balance record
    const latestBalance = (balanceHistory[0]?.balance as number) ?? 0;

    // Build debit items from fixed costs
    const bankDebits = fixedCosts
      .filter((fc) => fc.paymentMethod === 'bank')
      .map((fc) => ({
        id:       fc.id,
        label:    fc.name,
        amount:   fc.amount,
        debitDay: fc.debitDay,
        category: fc.category,
        type:     'fixed' as const,
      }));

    // Build debit items from credit card payment days
    const cardDebits = creditCards
      .map((cc) => {
        const usage = creditUsageThisMonth.find((u) => u.cardId === cc.id);
        if (!usage) return null;
        return {
          id:       `cc-${cc.id}`,
          label:    cc.name,
          amount:   usage.amount,
          debitDay: cc.debitDay === 99 ? 31 : cc.debitDay,
          category: 'credit' as const,
          type:     'credit' as const,
        };
      })
      .filter(Boolean);

    const debitItems = [...bankDebits, ...cardDebits];
    const totalDebits = debitItems.reduce((sum, d) => sum + (d?.amount ?? 0), 0);

    return ok({
      yearMonth,
      latestBalance,
      totalDebits,
      availableMoney: latestBalance - totalDebits,
      debitItems,
      fixedCosts,
      creditCards,
      creditUsageThisMonth,
    });
  } catch (err) {
    return serverErr(err);
  }
}
