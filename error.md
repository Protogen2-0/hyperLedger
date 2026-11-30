api TERMINAL: 
_____1______
2026/11/30 15:49:30 [INFO] Configuration file location: /home/user1/projects/proto-project/hyperLedger/fabric-samples/test-network/organizations/peerOrganizations/org2.example.com/fabric-ca-client-config.yaml
2026/11/30 15:49:30 [INFO] TLS Enabled
2026/11/30 15:49:30 [INFO] TLS Enabled
_____2______
login ________1__________
_____2______
_____3______
2026/11/30 15:49:31 [INFO] TLS Enabled
2026/11/30 15:49:31 [INFO] generating key: &{A:ecdsa S:256}
2026/11/30 15:49:31 [INFO] encoded CSR
2026/11/30 15:49:31 [INFO] Stored client certificate at /home/user1/projects/proto-project/hyperLedger/fabric-samples/test-network/organizations/peerOrganizations/org2.example.com/users/igor2@org2.example.com/msp/signcerts/cert.pem
2026/11/30 15:49:31 [INFO] Stored root CA certificate at /home/user1/projects/proto-project/hyperLedger/fabric-samples/test-network/organizations/peerOrganizations/org2.example.com/users/igor2@org2.example.com/msp/cacerts/localhost-8054-ca-org2.pem
2026/11/30 15:49:31 [INFO] Stored Issuer public key at /home/user1/projects/proto-project/hyperLedger/fabric-samples/test-network/organizations/peerOrganizations/org2.example.com/users/igor2@org2.example.com/msp/IssuerPublicKey
2026/11/30 15:49:31 [INFO] Stored Issuer revocation public key at /home/user1/projects/proto-project/hyperLedger/fabric-samples/test-network/organizations/peerOrganizations/org2.example.com/users/igor2@org2.example.com/msp/IssuerRevocationPublicKey
_____4______
_____5______ a8e285293b6253c32d195c3b4c0c49af1e14bb14e57f3ca32d321e94aca268fe_sk
_____6______
end login_____7______ <Buffer 2d 2d 2d 2d 2d 42 45 47 49 4e 20 50 52 49 56 41 54 45 20 4b 45 59 2d 2d 2d 2d 2d 0a 4d 49 47 48 41 67 45 41 4d 42 4d 47 42 79 71 47 53 4d 34 39 41 67 ... 191 more bytes>
_____3______
contract ______1______
______2______
______4______
grpc _____1_____
_____2_____
______5______
______6______
______7______ method addUser, args:org2,igor2,["qwe","asd"],["aaaaa"],sssss,JOHN
______8______ Uint8Array(0) []
contract error______9______ SyntaxError: Unexpected end of JSON input
    at JSON.parse (<anonymous>)
    at callContract (/home/user1/projects/proto-project/hyperLedger/moduleB/backend/api.js:116:21)
    at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
    at async /home/user1/projects/proto-project/hyperLedger/moduleB/backend/api.js:143:9
end contract______10______

front:
register________1________
Context.jsx:27 ______request______POST, /register
Context.jsx:29 r_____1______
Context.jsx:30  POST http://localhost:8091/register 400 (Bad Request)
Context.jsx:35 r_____2______
Context.jsx:36 {"org":"org2","name":"igor2","password":"123","producingRegions":["qwe","asd"],"availableRegions":["aaaaa"],"currentRegion":"sssss","desc":"JOHN"}
Context.jsx:45 r_____3______
Context.jsx:46 {error: 'SyntaxError: Unexpected end of JSON input'}
Context.jsx:47 SyntaxError: Unexpected end of JSON input
Context.jsx:92 req________6________
Context.jsx:93 Error: SyntaxError: Unexpected end of JSON input
    at request (Context.jsx:48:19)
    at async register (Context.jsx:81:25)
Context.jsx:94 Uncaught (in promise) Error: Error: SyntaxError: Unexpected end of JSON input
    at register (Context.jsx:94:19)

constract:

    async InitLedger(ctx){
        await putState(ctx, "Org1:ivan", createPerson("admin",    "ivan", [], [], "", "", false)); // org1 = Operator
        await putState(ctx, "Org2:igor", createPerson("employee", "igor", [], [], "", "first producer", false)); // org2 = Producer
        // await putState(ctx, "Org3:petr", createPerson("employee", "petr", [], [], "", "", false)); // org3 = Distributor
        // await putState(ctx, "Org4:alex", createPerson("employee", "alex", [], [], "", "", false)); // org4 = Client
    }

    async addUser(ctx, org, name, producingRegions, availableRegions, currentRegion, desc){
        // await iMustBeAdmin(ctx);
        await putState(ctx, org + ":" + name, createPerson("employee", name, producingRegions, availableRegions, currentRegion, desc, false));
    }

api.js:

app.post("/register", async (req, res) => {
    try{
        console.log("_____1______")
        register(req.body.org, req.body.name, req.body.password);
        console.log("_____2______")
        const token = login(req.body.org, req.body.name, req.body.password);
        console.log("_____3______")
        await callContract("submit", token, "addUser", [req.body.org, req.body.name, JSON.stringify(req.body.producingRegions), JSON.stringify(req.body.availableRegions), req.body.currentRegion, req.body.desc] )
        console.log("_____4______")
        res.json({token: token})
        return;
    }
    catch(e){
        res.status(400).json({error: e.message})
    }
})

function runCommand(org, args){
    const env = Object.assign({}, process.env, {
        FABRIC_CA_CLIENT_HOME: ORGANIZATIONS_PATH + "/peerOrganizations/" + org + ".example.com"
    });
    const commandArgs = ["--caname", "ca-" + org, "--tls.certfiles", ORGANIZATIONS_PATH + "/fabric-ca/" + org + "/ca-cert.pem"];
    try{
        childProcess.execFileSync(FABRIC_SAMPLES_PATH + "/bin/fabric-ca-client", args.concat(commandArgs), {env:env});
    }
    catch(e){
        throw new Error(e.message)
    }
}

function register(org, name, password){
    runCommand(
        org,
        ["register", "--id.name", name, "--id.secret", password, "--id.type", "client"]
    )
}
