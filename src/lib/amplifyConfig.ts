// Amplify v6 config
// Cognitoをセットアップ後、以下の値をAWSコンソールかsamのoutputsから取得して埋める
const amplifyConfig = {
  Auth: {
    Cognito: {
      userPoolId: 'ap-northeast-1_XXXXXXXXX',
      userPoolClientId: 'XXXXXXXXXXXXXXXXXXXXXXXXXX',
      region: 'ap-northeast-1',
    },
  },
  API: {
    REST: {
      CashflowAPI: {
        endpoint: 'https://XXXXXXXXXX.execute-api.ap-northeast-1.amazonaws.com/prod',
        region: 'ap-northeast-1',
      },
    },
  },
};

export default amplifyConfig;
