'use strict';
const {Contract} = require("fabric-contract-api");
const crypto = require("crypto");

const requestStates = {
    waitingForDistributerAccept: "ожидание подтверждения дистрибутера",
    waitingForClientAccept: "ожидание подтверждения клиента",
    waitingForPrePayment: "ожидание предоплаты",
    executing: "исполняется",
    waitingForPayment: "ожидает оплаты",
    processingReclamationWork: "производятся рекламационные работы",
    succeded: "завершен",
    canceledByClient: "отклонено клиентом",
    canceledByDistributor: "отклонено дистрибутором"
};

const stages = {
    production: "производство продукции",
    productAtTheBorder: "прибытие продукта на границу",
    customsProcedure: "прохождение таможенной процедуры",
    deliveredToCustomer: "Доставка груза до заказчика",
    hangedToClient: "передача груза покупателю"
};

async function get(ctx, key1, key2){
    const res = await ctx.stub.getState(ctx.stub.createCompositeKey(key1, [key2]));
    if(!res || !res.length){
        return null;
    }
    return JSON.parse( res.toString() );
}

async function put(ctx, key1, key2, data){
    await ctx.stub.putState(ctx.stub.createCompositeKey(key1, [key2]), Buffer.from(JSON.stringify(data)));
    return JSON.stringify(data);
}

async function getRequestIndex(ctx, request){
    const requests = await get(ctx, "request", "requests");
    return [requests.map(elem => elem.id).indexOf(request.id), requests];
}

async function putRequest(ctx, requests, request, index){
    requests[index] = request;
    await put(ctx, "request", "requests", requests); 
}

function getMyRole(ctx){
    return ctx.clientIdentity.getAttributeValue("role");
}

function mustBeTrue(cond, message){
    if(!cond){
        throw new Error(message);
    }
}

function getMyLogin(ctx){
    return ctx.clientIdentity.getID().match(/CN=\w+/)[0].substring(3);
}

function getHash(data){
    return crypto.createHash("sha256").update(JSON.stringify(data)).digest("hex");
}

function iMustHaveThisRole(ctx, ...role){
    const role_ = getMyRole(ctx);
    mustBeTrue( role.includes(role_), `user must have ${role} role, current role: ${role_}, user is: ${getMyLogin(ctx)}`);
}

function strToArr(str){
    try{
        str = JSON.parse(str);
    } catch(e){
        str = [str];
    };
    return str;
}

class MyContract extends Contract {

    async InitLedger(ctx){
        await put(ctx, "user", "ivan",  { 
            login: "ivan",  role: "admin", orgName: "operators1", desc: "first operator", regions: [], contacts: "8 800 555 35 35", blocked: false, products: []
        });
        await put(ctx, "user", "igor",  { 
            login: "igor",  role: "operator", orgName: "operators1", desc: "another operator", regions: [], contacts: "bebrazxc@mail.com", blocked: false, products: []
        });
        await put(ctx, "user", "petr",  { 
            login: "petr",  role: "producer", orgName: "producers1", desc: "best producer", regions: ["mars", "asd"], contacts: "9348 1496 5792 2854 12/29 968", blocked: false, products: []
        });
        await put(ctx, "user", "alex",  { 
            login: "alex",  role: "distributor", orgName: "distributors1", desc: "scammer", regions: ["amerika", "kanada"], contacts: "no", blocked: false, products: []
        });
        await put(ctx, "user", "anton", { 
            login: "anton", role: "client", orgName: "clients1", desc: "have 2BTC since 2010", regions: ["GGDJBEJAFQFPOU"], contacts: "J.O.H.N.", blocked: false, products: []
        });

        await put(ctx, "org", "operators1",    { orgName: "operators1",    type: "operators",    users: ["ivan", "igor"], blocked: false });
        await put(ctx, "org", "producers1",    { orgName: "producers1",    type: "producers",    users: ["petr"],         blocked: false });
        await put(ctx, "org", "distributors1", { orgName: "distributors1", type: "distributors", users: ["alex"],         blocked: false });
        await put(ctx, "org", "clients1",      { orgName: "clients1",      type: "clients",      users: ["anton"],        blocked: false });

        await put(ctx, "product", "products", []);
        await put(ctx, "request", "requests", []);
    }

    /* создание пользователей/организаций, редактирование/блокировка аккаунтов */

    async addUser(ctx, login, role, orgName, type, desc, regions, contacts){
        iMustHaveThisRole(ctx, "admin");
        mustBeTrue( (await get(ctx, "user", login)) === null, `user ${login} already exists` );
        let org = await get(ctx, "org", orgName) || { orgName, type, users, blocked: false };
        org.users.push(login);
        await put(ctx, "org", orgName, org);
        regions = strToArr(regions);
        return await put(ctx, "user", login, { login, role, orgName, desc, regions, contacts, blocked: false, products: [] });
    }

    async addOrg(ctx, orgName, type, users = []){
        iMustHaveThisRole(ctx, "admin");
        mustBeTrue( (await get(ctx, "org", orgName)) === null, `org ${orgName} already exists` );
        return await put(ctx, "org", orgName, { orgName, type, users, blocked: false });
    }

    async blockUser(ctx, login, isBlocked){
        iMustHaveThisRole(ctx, "admin");
        const user = await get(ctx, "user", login);
        mustBeTrue( user !== null, `user ${login} is not found` );
        user.blocked = isBlocked;
        return await put(ctx, "user", login, user);
    }

    async blockOrg(ctx, orgName, isBlocked){
        iMustHaveThisRole(ctx, "admin");
        const org = await get(ctx, "org", orgName);
        mustBeTrue( org !== null, `org ${orgName} is not found` );
        org.blocked = isBlocked;
        return await put(ctx, "org", orgName, org);
    }

    async editUser(ctx, login, desc, regions, contacts){
        iMustHaveThisRole(ctx, "admin");
        const user = await get(ctx, "user", login);
        regions = strToArr(regions);
        Object.assign(user, {desc, regions, contacts});
        return await put(ctx, "user", login, user);
    }

    /* продукция */

    async addProduct(ctx, name, image, desc, availableRegions){
        iMustHaveThisRole(ctx, "producer");
        const id = ctx.stub.getTxID();
        availableRegions = strToArr(availableRegions);
        const product = {
            name, 
            image, 
            desc, 
            availableRegions, 
            id, 
            producer: await getMyLogin(ctx)
        };
        const products = await get(ctx, "product", "products");
        products.push(product);
        await put(ctx, "product", "products", products);
        return await put(ctx, "product", id, product);
    }

    async acceptProduct(ctx, id, name, image, desc, availableRegions, minVolume, maxVolume, distributors){
        iMustHaveThisRole(ctx, "admin", "operator");
        const product = await get(ctx, "product", id);
        mustBeTrue( product !== null, `product ${id} doesnt exist`);
        const products = await get(ctx, "product", "products");
        // const index = products.indexOf(product);
        const index = products.map(elem => elem.id).indexOf(product.id);
        availableRegions = strToArr(availableRegions);
        distributors = strToArr(distributors);
        Object.assign(product, {name, image, desc, availableRegions, minVolume, maxVolume, distributors});
        for(const distributor of distributors){
            const user = await get(ctx, "user", distributor);
            mustBeTrue(user !== null, `distributor ${distributor} doesnt exist`);
            mustBeTrue(user.role === "distributor", `user ${user} has role ${user.role}, but it must be 'distributor'`)
            user.products.push(id);
            await put(ctx, "user", distributor, user);
        }
        products[index] = product;
        await put(ctx, "product", id, product);
        return await put(ctx, "product", "products", products);
    }

    /* заявка клиента */

    async addRequest(ctx, distributer, name, volume, deliveryDate, technicalRequirements, deliveryRequirements, deliveryAddress, needPrepayment){
        iMustHaveThisRole(ctx, "client");
        const id = ctx.stub.getTxID();
        const request = {
            producer,
            name, 
            volume, 
            deliveryDate, 
            technicalRequirements, 
            deliveryRequirements, 
            deliveryAddress, 
            needPrepayment, 
            id, 
            client: getMyLogin(ctx),
            hash: getHash([producer, name, volume, deliveryDate, technicalRequirements, deliveryRequirements, deliveryAddress, needPrepayment, id, this.client]),
            state: requestStates.waitingForDistributerAccept
        };
        const requests = await get(ctx, "request", "requests");
        requests.push(request);
        await put(ctx, "request", "requests", requests);
        return await put(ctx, "request", id, request);
    }

    async upgradeRequest(ctx, id, totalCost, actualDeliveryDate, actualDeliveryRequirements, actualNeedPrepayment){
        iMustHaveThisRole(ctx, "distributor");
        const request = await get(ctx, "request", id);
        mustBeTrue( request , `client request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.waitingForDistributerAccept, `request ${id} already accepted by distributor or canceled`);
        const [index, requests] = await getRequestIndex(ctx, request);
        Object.assign(request, {
            totalCost,
            deliveryDate: actualDeliveryDate, 
            deliveryRequirements: actualDeliveryRequirements, 
            needPrepayment: actualNeedPrepayment, 
            state: requestStates.waitingForClientAccept,
            hash: getHash([this.name, this.volume, this.deliveryDate, this.technicalRequirements, this.deliveryRequirements, this.deliveryAddress, this.needPrepayment, this.id, this.client, this.totalCost])
        });
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async acceptRequest(ctx, id){
        iMustHaveThisRole(ctx, "client");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `client request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.waitingForClientAccept, `request ${id} NOT accepted by distributor or already accepted by client or canceled`);
        const [index, requests] = await getRequestIndex(ctx, request);
        request.needPrepayment ? 
            Object.assign(request, { state: requestStates.waitingForPrePayment })
            :
            Object.assign(request, { state: requestStates.executing, history:[], stage: stages.production});
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async rejectRequest(ctx, id){
        iMustHaveThisRole(ctx, "client", "distributor");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `client request ${id} doesnt exist`);
        mustBeTrue(
            request.state !== requestStates.canceledByClient && request.state !== requestStates.canceledByDistributor, 
            `request ${id} already canceled`
        );
        const [index, requests] = await getRequestIndex(ctx, request);
        Object.assign(request, {
            state: getMyRole(ctx) === "client" ? 
                requestStates.canceledByClient :
                requestStates.canceledByDistributor
        });
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async payPrepayment(ctx, id){
        iMustHaveThisRole(ctx, "operator", "admin");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `client request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.waitingForPrePayment, `request ${id} already prepayed or havent accepted by client`);
        const [index, requests] = await getRequestIndex(ctx, request);
        Object.assign(request, {
            state: requestStates.executing,
            history: [],
            stage: stages.production
        });
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async incrementStage(ctx, id, date){
        iMustHaveThisRole(ctx, "producer");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.executing, `request ${id} is currently NOT executing`);
        const [index, requests] = await getRequestIndex(ctx, request);
        switch (request.stage) {
            case stages.production : {
                request.history.push(stages.production + ": " + date);
                request.stage = stages.productAtTheBorder;
                break;
            }
            case stages.productAtTheBorder : {
                request.history.push(stages.productAtTheBorder + ": " + date);
                request.stage = stages.customsProcedure;
                break;
            }
            case stages.deliveredToCustomer : {
                request.history.push(stages.deliveredToCustomer + ": " + date);
                request.stage = stages.hangedToClient;
                break;
            }
            case stages.hangedToClient : {
                request.history.push(stages.hangedToClient + ": " + date);
                request.state = requestStates.waitingForPayment;
                request.stage = "";
                break;
            }
        }
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async completeRequest(ctx, id){
        iMustHaveThisRole(ctx, "operator");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.waitingForPayment, `request ${id} canceled or payment already has been made or it havent completed all stages`);
        const [index, requests] = await getRequestIndex(ctx, request);
        request.state = requestStates.succeded;
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async startReclamationWork(ctx, id, date){
        iMustHaveThisRole(ctx, "operator");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.waitingForPayment, `request ${id} canceled or payment already has been made or it havent completed all stages`);
        const [index, requests] = await getRequestIndex(ctx, request);
        request.state = requestStates.processingReclamationWork;
        request.history.push(requestStates.processingReclamationWork + ": " + date);
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    async endReclamationWork(ctx, id, date){
        iMustHaveThisRole(ctx, "operator");
        const request = await get(ctx, "request", id);
        mustBeTrue(request !== null, `request ${id} doesnt exist`);
        mustBeTrue(request.state === requestStates.processingReclamationWork, `request ${id} havent started reclamation work`);
        const [index, requests] = await getRequestIndex(ctx, request);
        request.state = requestStates.succeded;
        request.history.push(requestStates.succeded + ": " + date);
        await putRequest(ctx, requests, request, index);
        return await put(ctx, "request", id, request);
    }

    /* get  методы */

    async getMe(ctx){
        return await get(ctx, "user", await getMyLogin(ctx));
    }

    async getRequests(ctx){
        return await get(ctx, "request", "requests");
    }

    async getProducts(ctx){
        return await get(ctx, "product", "products");
    }

    async getRequest(ctx, id){
        return await get(ctx, "request", id);
    }

    async getProduct(ctx, id){
        return await get(ctx, "product", id);
    }

}

module.exports.contracts = [MyContract];