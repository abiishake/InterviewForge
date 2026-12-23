import type {Course} from './course';
export function cloud({lesson,tickets}:Course) {
  lesson('Share the delivery contract','cloud/quote.cjs','Build two serverless adapters around one dependency-free Node function. Choose AWS SAM or Azure Functions Core Tools for the optional emulator run. Use Node 22 for the cloud runtimes. No cloud account is required for contract tests.',
`exports.quote = raw => {¦Export a pure CommonJS function so either runtime can call it without framework dependencies.
  if (!/^[1-9][0-9]?$/.test(String(raw))) return null;¦Reject signs, decimals, empty strings and other malformed path values before conversion.
  const units = Number(raw);¦Normalize the HTTP path value to a number after checking the shape.
  return units <= 50 ? 200 + 25 * units : null;¦Match the extracted delivery service and use null to identify invalid requests.
};¦End the shared calculation.`,
'Compare two units with the original endpoint. Both must return 250.','Create the cloud folder next to frontend and use the .cjs extension.');
  lesson('Adapt AWS Lambda','cloud/lambda.cjs','Translate an API Gateway event into the original delivery response. Use the same GET route as the local service.',
`const { quote } = require('./quote.cjs');¦Load the common pricing rule once per execution environment.
exports.handler = async event => {¦Expose the handler referenced by the SAM template.
  const price = quote(event.pathParameters?.units);¦Read only the documented route variable. Missing values fail validation.
  return {¦Build the API Gateway proxy response.
    statusCode: price === null ? 400 : 200,¦Map validation errors to the existing status contract.
    headers: { 'content-type': 'application/json' },¦Tell the .NET client to decode a JSON number.
    body: JSON.stringify(price)¦Serialize the wire value because the gateway expects a string body.
  };¦Close the HTTP response.
};¦End the asynchronous Lambda entry point.`,
'Check that the file and exported function match lambda.handler.','Do not JSON-encode the entire gateway response.');
  lesson('Describe the AWS resources','cloud/template.yaml','Use AWS SAM to describe the function and a development HTTP API. Keep this template local unless you have a reviewed sandbox and cost controls.',
`Transform: AWS::Serverless-2016-10-31¦Select the SAM transform for the serverless resource types.
Resources:¦Begin the declarative resource collection.
  Delivery:¦Give the pricing function a logical name.
    Type: AWS::Serverless::Function¦Ask SAM to package the handler and create the execution role.
    Properties:¦Set the build inputs and runtime behavior.
      CodeUri: ./¦Package the cloud directory relative to this template. Keep secrets and local settings outside it.
      Runtime: nodejs22.x¦Use a Node runtime that understands CommonJS and optional chaining.
      Handler: lambda.handler¦Invoke the exported handler in lambda.cjs.
      Timeout: 3¦Bound a single invocation to three seconds.
      Events:¦Define the incoming HTTP integration.
        Quote:¦Name the quote trigger.
          Type: HttpApi¦Connect API Gateway HTTP API to this function.
          Properties:¦Declare the HTTP request shape.
            Method: GET¦Keep pricing read-only and retryable.
            Path: /v1/quote/{units}¦Preserve the exact route used by Quote.cs.`,
'For the AWS path run sam validate --lint --template-file cloud/template.yaml, then sam local start-api --template cloud/template.yaml --port 5092. Use the local URL only.','The default route has no cloud authorizer. Add authentication, access limits, logging and budgets before any hosted deployment.');
  lesson('Configure Azure Functions','cloud/host.json','Use the Azure runtime with the same unprefixed path. These settings apply only to the function host.',
`{¦Start the Azure Functions host configuration.
  "version": "2.0",¦Use the Functions configuration schema for the modern runtime.
  "extensions": { "http": { "routePrefix": "" } }¦Remove the default api prefix so the same client can use either adapter.
}¦End the host configuration.`,
'The route prefix is an empty string.','Do not edit the Angular proxy to point directly at a function.');
  lesson('Pin the Azure entry point','cloud/package.json','Declare the JavaScript application metadata used by Azure Functions.',
`{¦Start a separate Node package outside the Angular workspace.
  "name": "orderflow-delivery",¦Use a valid lowercase package name.
  "private": true,¦Prevent accidental package publication.
  "main": "azure.cjs",¦Tell the worker which file registers HTTP functions.
  "dependencies": { "@azure/functions": "4.7.2" }¦Pin the programming model dependency for reproducible installs.
}¦End package metadata.`,
'Run npm.cmd install --prefix cloud. Commit the lockfile and exclude node_modules.','Use npm on non-Windows systems. The Azure runtime requires a compatible local Node version.');
  lesson('Adapt Azure Functions','cloud/azure.cjs','Create the Azure trigger. Anonymous access is appropriate only for this loopback lab.',
`const { app } = require('@azure/functions');¦Load the function registration API.
const { quote } = require('./quote.cjs');¦Use the same calculation as the Lambda adapter.
app.http('delivery', {¦Register one HTTP-triggered function.
  methods: ['GET'],¦Restrict the trigger to reads.
  authLevel: 'anonymous',¦Let the local client call without a function key. Restrict access before deployment.
  route: 'v1/quote/{units}',¦Bind the same units segment as API Gateway.
  handler: async request => {¦Translate the incoming Azure request to a quote.
    const price = quote(request.params.units);¦Validate and calculate through the shared core.
    return { status: price === null ? 400 : 200, jsonBody: price };¦Allow the Azure worker to serialize the numeric response.
  }¦Close the function handler.
});¦Complete trigger registration.`,
'For the Azure path run func start --script-root cloud --port 5092 using Core Tools v4 with a compatible Node runtime.','Use only one emulator on port 5092. Keep any development storage settings in the terminal environment.');
  lesson('Verify and switch providers','cloud/check.cjs','Exercise the common pricing rule and the Lambda adapter without a paid account.',
`const assert = require('node:assert/strict');¦Use the built-in assertion library for a dependency-free test.
const { quote } = require('./quote.cjs');¦Test the same rule that both handlers import.
const { handler } = require('./lambda.cjs');¦Invoke the gateway adapter without sending a cloud request.
assert.equal(quote('2'), 250);¦Verify a representative total.
assert.equal(quote('50'), 1450);¦Include the highest valid value.
for (const raw of ['0','-1','51','2.5','',undefined]) assert.equal(quote(raw), null);¦Verify boundary and malformed values are rejected.
handler({pathParameters:{units:'2'}}).then(r => {¦Simulate a real gateway path parameter.
  assert.equal(r.statusCode, 200);¦Check transport success independently from the price.
  assert.equal(JSON.parse(r.body), 250);¦Decode the exact value consumed by HttpClient.
  console.log('PASS: quote contract');¦Print success only after the assertions pass.
});¦Finish the asynchronous contract test.`,
'Run node cloud/check.cjs. If using an emulator, GET http://127.0.0.1:5092/v1/quote/2 and expect 250. Set DeliveryUrl to that origin and restart A. Keep PaymentUrl on C. Then restore the previous URL, stop the emulator and commit.','For real deployments use one private authenticated service endpoint, managed credentials and a cleanup plan. The local exercise creates no billable resources.');
  return tickets;
}
