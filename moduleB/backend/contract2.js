'use strict'
const {Contract} = require("fabric-contract-api");
const crypto = require("crypto");

async function get(ctx, key1, key2){
    const res = await ctx.stub.getState(ctx.stub.createCompositeKey(key1, [key2]))
    if(!res || !res.length)
        return null
    return JSON.parse( res.toString() )
}

async function put(ctx, key1, key2, data){
    await ctx.stub.putState( ctx.stub.createCompositeKey(key1, [key2]), Buffer.from(JSON.stringify(data)) );
    return JSON.stringify(data);
}

function getMyRole(ctx){
    return ctx.clientIdentity.getAttributeValue("role");
}

function errorWhenFalse(cond, message){
    if(!cond)
        throw new Error(message)
}

function getMyLogin(ctx){
    return ctx.clientIdentity.getID().match(/CN=\w+/)[0].substring(3);
}

function getHash(data){
    return crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

function iMustBeAdmin(ctx){
    errorWhenFalse( getMyRole(ctx) == "admin", "user must have admin role")
}


class MyContract extends Contract {
    async InitLedger(ctx){
        
    }

    async addUser(ctx, login, orgName, type, desc, regions, contacts){
        if( get(ctx, "org", orgName) === null )
            await this.addOrg( ctx, orgName, type, [ login ])
        return await put(ctx, "user", { login, role: getMyRole(ctx), orgName, desc, regions, contacts })
    }

    async addOrg(ctx, orgName, type, users = []){
        return await put(ctx, "org", orgName, { orgName, type, users, regions, blocked: false })
    }
}