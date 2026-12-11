'use strict';

const cors = require("cors");
const express = require("express");
const grpc = require( "@grpc/grpc-js");
const fabric = require("@hyperledger/fabric-gateway");
const childProcess = require("child_process");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const FABRIC_SAMPLES_PATH = path.resolve(__dirname, "../../fabric-samples");
const ORGANIZATIONS_PATH = FABRIC_SAMPLES_PATH + "/test-network/organizations";

const ORGS = {
    org1: { msp: "Org1MSP"  , peer: "localhost:7051"  ,    caPort: 7054    }, // операторы
    org2: { msp: "Org2MSP"  , peer: "localhost:9051"  ,    caPort: 8054    }, // производители
    // org3: { msp: "org3MSP"  , peer: "localhost:11051" , /* caPort: 9054  */}, // дистрибуторы
    // org4: { msp: "org4MSP"/*, peer: "localhost:13051" ,    caPort: 10054 */}  // клиенты
}

const sessions = new Map();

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

function register(org, role, name, password){
    runCommand(
        org,
        ["register", "--id.name", name, "--id.secret", password, "--id.type", "client", '--id.attrs', `role=${role}:ecert`]
    );
    const USERMSP_PATH = ORGANIZATIONS_PATH + "/peerOrganizations/" + org  + ".example.com/users/" + name + "@" + org + ".example.com/msp";
    const url = "https://" + encodeURIComponent(name) + ":" + encodeURIComponent(password) + "@localhost:" + ORGS[org].caPort;
    runCommand(
        org,
        ["enroll", "-u", url, "-M", USERMSP_PATH]
    );
}

function login(org, name, password){
    const USERMSP_PATH = ORGANIZATIONS_PATH + "/peerOrganizations/" + org  + ".example.com/users/" + name + "@" + org + ".example.com/msp"
    const keyFile = fs.readdirSync(USERMSP_PATH + "/keystore")[0];
    const token = crypto.randomUUID();
    sessions.set( 
        token,
        {
            org: org,
            certificate: fs.readFileSync(USERMSP_PATH + "/signcerts/cert.pem"),
            privateKey: crypto.createPrivateKey(fs.readFileSync(USERMSP_PATH + "/keystore/" + keyFile), {passphrase: password})
        }
    );
    return token;
}

const clients = {};
function grpcClient(org){
    const tlsCert = fs.readFileSync(ORGANIZATIONS_PATH + "/peerOrganizations/" + org + ".example.com/tlsca/tlsca." + org + ".example.com-cert.pem");
    if(!clients[org] || !clients[org].tlsCert.equals(tlsCert)){
        if(clients[org]) 
            clients[org].client.close()
        clients[org] = {
            tlsCert: tlsCert,
            client: new grpc.Client(ORGS[org].peer, grpc.credentials.createSsl(tlsCert), {
                "grpc.ssl_target_name_override": "peer0." + org + ".example.com"
            })
        };
    }
    return clients[org].client;
}

async function callContract(type, token, method, args){
    const user = sessions.get(token);
    console.log(user)
    if(!user){
        throw new Error("требуется вход")
    }
    const gateway = fabric.connect({
        client: grpcClient(user.org),
        identity: { mspId: ORGS[user.org].msp, credentials: user.certificate},
        signer: fabric.signers.newPrivateKeySigner(user.privateKey),
        hash: fabric.hash.sha256
    })
    try{
        const contract = gateway.getNetwork("mychannel").getContract("basic");
        const result = type === "submit" ? 
            await contract.submit  (method, {arguments: args}) :
            await contract.evaluate(method, {arguments: args})
        return JSON.parse(Buffer.from(result).toString());
    }
    catch(e){
        if(e.details){
            console.log(e.details)
            throw new Error(e.details[0].message);
        }
        throw new Error(e)
    }
    finally{
        gateway.close();
    }
}

const app = express();

app.use(cors());
app.use(express.json());

app.post("/register", async (req, res) => {
    try{



        const user = await callContract("submit", req.headers.authorization, "addUser", 
            [req.body.login, req.body.role, req.body.orgName, req.body.type, req.body.desc, req.body.regions, req.body.contacts] )
        register(req.body.org, req.body.role, req.body.login, req.body.password);
        res.json({user})
        


        // register(req.body.org, req.body.role, req.body.login, req.body.password);
        // // const token = login(req.body.org, req.body.login, req.body.password);
        // const user = await callContract("submit", req.headers.authorization, "addUser", 
        //     [req.body.login, req.body.role, req.body.orgName, req.body.type, req.body.desc, req.body.regions, req.body.contacts] )
        // res.json({user})
        // return;



    }
    catch(e){
        res.status(400).json({error: e.message})
    }
})

app.post("/login", (req, res) => {
    try {
        res.json({ token: login(req.body.org, req.body.name, req.body.password) });
        return;
    } catch (e) {
        res.status(400).json({ error: e.message });
    }
})

app.get("/contract/:method", async (req, res) => {
    try{
        const args = [].concat(req.query.args || []);
        res.json(await callContract("evaluate", req.headers.authorization, req.params.method, args))
    }
    catch(e){
        res.status(400).json({error: e.message})
    }
})

app.post("/contract/:method", async (req, res) => {
    try{
        const args = req.body.args || [];
        res.json(await callContract("submit", req.headers.authorization, req.params.method, args))
    }
    catch(e){
        res.status(400).json({error: e.message})
    }
})

app.listen(8091, () => { console.log("API: http://localhost:8091") })
