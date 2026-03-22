/**
 * Common Layer — shared utilities for all Lambda functions.
 * Bundled at: backend/layers/common/nodejs/
 */

/** Extract userId from Cognito JWT claims in the API Gateway event */
export function getUserId(event: AWSLambdaEvent): string {
  const claims = event.requestContext?.authorizer?.claims;
  const userId  = claims?.sub ?? claims?.['cognito:username'];
  if (!userId) throw new Error('Unauthorized: no userId in token');
  return userId;
}

/** Standard JSON response builder */
export function respond(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
    body: JSON.stringify(body),
  };
}

/** Short-hand error responses */
export const ok        = (body: unknown)  => respond(200, body);
export const created   = (body: unknown)  => respond(201, body);
export const noContent = ()               => respond(204, {});
export const badReq    = (msg: string)    => respond(400, { message: msg });
export const unauth    = ()               => respond(401, { message: 'Unauthorized' });
export const notFound  = (msg = 'Not found') => respond(404, { message: msg });
export const serverErr = (err: unknown)   => {
  console.error('[Lambda error]', err);
  return respond(500, { message: 'Internal server error' });
};

/** Minimal type for API GW event used across functions */
export interface AWSLambdaEvent {
  body?: string | null;
  pathParameters?: Record<string, string> | null;
  queryStringParameters?: Record<string, string> | null;
  requestContext: {
    authorizer?: {
      claims?: Record<string, string>;
    };
  };
}
