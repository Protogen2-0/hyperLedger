ошибка в api - вызов getMe

попытка вызвать getMe в контракте (через фронт) выдает ошибку 
GatewayError: 9 FAILED_PRECONDITION: evaluate call to endorser returned error: error validating proposal: access denied: channel [mychannel] creator org [Org1MSP]
    at newGatewayError (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@hyperledger/fabric-gateway/dist/gatewayerror.js:54:12)
    at Object.callback (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@hyperledger/fabric-gateway/dist/client.js:102:60)
    at Object.onReceiveStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client.js:193:36)
    at Object.onReceiveStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client-interceptors.js:367:141)
    ... 2 lines matching cause stack trace ...
    at process.processTicksAndRejections (node:internal/process/task_queues:84:11) {
  code: 9,
  details: [
    {
      address: 'peer0.org1.example.com:7051',
      message: 'error validating proposal: access denied: channel [mychannel] creator org [Org1MSP]',
      mspId: 'Org1MSP'
    }
  ],
  cause: Error: 9 FAILED_PRECONDITION: evaluate call to endorser returned error: error validating proposal: access denied: channel [mychannel] creator org [Org1MSP]
      at callErrorFromStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/call.js:32:19)
      at Object.onReceiveStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client.js:193:76)
      at Object.onReceiveStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client-interceptors.js:367:141)
      at Object.onReceiveStatus (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client-interceptors.js:327:181)
      at /home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/resolving-call.js:155:78
      at process.processTicksAndRejections (node:internal/process/task_queues:84:11)
  for call at
      at Client.makeUnaryRequest (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@grpc/grpc-js/build/src/client.js:161:32)
      at /home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@hyperledger/fabric-gateway/dist/client.js:34:62
      at new Promise (<anonymous>)
      at GatewayClientImpl.evaluate (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@hyperledger/fabric-gateway/dist/client.js:34:16)
      at ProposalImpl.evaluate (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/node_modules/@hyperledger/fabric-gateway/dist/proposal.js:37:53)
      at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
      at async callContract (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/api.js:115:13)
      at async /home/user1/projects/proto-project/hyperLedger/moduleB/backend/api.js:166:18 {
    code: 9,
    details: 'evaluate call to endorser returned error: error validating proposal: access denied: channel [mychannel] creator org [Org1MSP]',
    metadata: Metadata { internalRepr: [Map], options: {} }
  }
}
[
  {
    address: 'peer0.org1.example.com:7051',
    message: 'error validating proposal: access denied: channel [mychannel] creator org [Org1MSP]',
    mspId: 'Org1MSP'
  }
]

при попытке вызвать метод через терминал ошибки нет( monitordocker.sh )


ошибка фронта - вызов резистрации пользователя

register________1________
Context.jsx:27 ______request______POST, /register
Context.jsx:29 r_____1______
Context.jsx:30  POST http://localhost:8091/register 400 (Bad Request)
Context.jsx:35 r_____2______
Context.jsx:36 {"org":"org2","name":"igor3","password":"123","producingRegions":["qwe","asd"],"availableRegions":["qqqqqq"],"currentRegion":"mars","desc":"JOHN"}
Context.jsx:45 r_____3______
Context.jsx:46 {error: 'EndorseError: 10 ABORTED: failed to endorse transaction, see attached details for more info'}
Context.jsx:47 EndorseError: 10 ABORTED: failed to endorse transaction, see attached details for more info
Context.jsx:92 req________6________
Context.jsx:93 Error: EndorseError: 10 ABORTED: failed to endorse transaction, see attached details for more info
    at request (Context.jsx:48:19)
    at async register (Context.jsx:81:25)
Context.jsx:94 Uncaught (in promise) Error: Error: EndorseError: 10 ABORTED: failed to endorse transaction, see attached details for more info
    at register (Context.jsx:94:19)