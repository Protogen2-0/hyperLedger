'use strict';
const {Contract} = require("fabric-contract-api")

function createPerson(org, role, name, producingRegions, availableRegions, currentRegion, desc, isAdmin){
    return {
        org: org,
        role: role,
        name: name,
        producingRegions: producingRegions,
        availableRegions: availableRegions,
        currentRegion: currentRegion,
        desc: desc,
        productList: [],
        isBlocked: false,
        isAdmin: isAdmin
    }
}

function createProduct(name, image, desc, availableRegions, id){
    return{
        name: name,
        image: image,
        desc: desc,
        availableRegions: availableRegions,
        // оператор при подтверждении может указать эти параметры
        acceptedByOperator: null,
        minVolume: null,
        minVolume: null,
        availableDistributors: [],
        id: id,
        hash: SubtleCrypto.digest("SHA-256", name, image, desc, availableRegions, id)
    }
}


function createRequest(productName, volume, deliveryDate, technicalRequirements, deliveryRequirements, deliveryAddress, needPrepayment, client, id){
    return {
        productName: productName,
        volume: volume,
        deliveryDate: deliveryDate,
        technicalRequirements: technicalRequirements,
        deliveryRequirements: deliveryRequirements,
        deliveryAddress: deliveryAddress,
        needPrepayment: needPrepayment,
        client: client,
        currentState: requestStates[0],
        id: id,
        // distributor может подтверждать заявку
        acceptedByDistributor: null,
        // производитель может указать актуальные сведенья
        totalCost: null,
        actualDeliveryDate: null,
        actualDeliveryRequirements: null,
        actualNeedPayment: null,
        // клиент может отказаться от закаказа (случайное создание, предложенные произвоителем параметры не удовлетворяют и тп)
        acceptedByClient: null,
        // этапы поставки, указываются их даты
        productionAt: null,
        productAtTheBorderAt: null,
        customsProcedureAt: null,
        deliveredToCustomerAt: null,
        hangedToClientAt: null,
        // оператор может провести ре-кла-ма-ци-онные работы 
        reclamationStartdate: null,
        reclamationEndDate: null,
        reclamationComment: null
    }
}

async function getState(ctx, key){
    const res = await ctx.stub.getState(key);
    if(res.length === 0 || !res)
        return null
    return JSON.parse( res.toString() ); 
}

async function putState(ctx, key, value){
    try{
        await ctx.stub.putState(key, Buffer.from(JSON.stringify(value)));
    }
    catch(e){
        throw new Error("error in putState:" + e.message)
    }
}

// gets user's role, "operator", "client" etc
function getMyRole(ctx){
    return ctx.clientIdentity.getAttributeValue("role");
}

// returns current user's login in format "operator:login", "producer:ivan" etc
function getMyLogin(ctx){
    return getMyRole(ctx) + ":" + ctx.clientIdentity.getID().match(/CN=\w+/)[0].substring(3);
}

async function isAdmin(ctx){ // key = "role:name"
    return ( (await getState(ctx, getMyLogin(ctx))) .isAdmin ); 
}

// current user must have role "role"
function iMustHaveThisRole(ctx, role){
    if( !ctx.clientIdentity.assertAttributeValue('role', role) )
        throw new Error("you must have role : " + role)
}

// current user must be admin (possible when user is from org1)
async function iMustBeAdmin(ctx){
    if( !(await isAdmin(ctx)) ) 
        throw new Error("user is not admin")
}

// checks whether user is blocked (either directly or his role as a whole)
async function amIBlocked(ctx){
    if( ( await getState(ctx, "blockedRoles") ).includes(getMyRole(ctx)) && ( await getState(ctx, getMyLogin(ctx)) ).isBlocked ) 
        return true;
    return false;
}

// current user must not be blocked (also counting role block)
async function iMustBeNotBlocked(ctx){
    if( amIBlocked(ctx) )
        throw new Error("you're blocked")
}

const requestStates = [
    "Ожидание подтверждение производителем",
    "Ожидание подтверждение клиента",
    "Ожидание предоплаты",
    "Исполнение",
    "Ожидает оплаты",
    "Завершен", 
    "Отменен"
]

class ProductContract extends Contract {                                                                                       
    async InitLedger(ctx){                                                                                                 
        await putState(ctx, "operator:ivan",    createPerson("org1", "operator",    "ivan",  [], [], "moskow",     "operator admin",       true));
        await putState(ctx, "operator:igor",    createPerson("org1", "operator",    "igor",  [], [], "chernobil",  "operator employee",    false)); 
        await putState(ctx, "producer:petr",    createPerson("org2", "producer",    "petr",  [], [], "mars",       "producer employee",    false));
        await putState(ctx, "distributor:alex", createPerson("org2", "distributor", "alex",  [], [], "black hole", "distributor employee", false));
        await putState(ctx, "client:anton",     createPerson("org2", "client",      "anton", [], [], "atom",       "OMG CLIENT",           false));
        await putState(ctx, "blockedRoles", []); 
    }

    async addUser(ctx, org, role, name, producingRegions, availableRegions, currentRegion, desc){
        // await iMustBeAdmin(ctx);
        const person = createPerson(org, role, name, JSON.parse(producingRegions), JSON.parse(availableRegions), currentRegion, desc, false)
        await putState(ctx, role + ":" + name, person);
        return JSON.stringify(person);
    }

    async blockUser(ctx, role, name){
        await iMustBeAdmin(ctx);
        const user = await getState(ctx, role + ":" + name);
        if(user.isAdmin)
            throw new Error("cant block admins")
        user.isBlocked = true;
        await putState(ctx, role + ":" + name, user);
        return JSON.stringify(user);
    }

    async blockRole(ctx, role){
        await iMustBeAdmin(ctx);
        const blockedRoles = await getState(ctx, "blockedRoles");
        if( !blockedRoles.includes(role))
            blockedRoles.push(role)
        await putState(ctx, "blockedRoles", blockedRoles);
        return JSON.stringify(blockedRoles)
    }

    async unblockUser(ctx, role, name){
        await iMustBeAdmin(ctx);
        const user = await getState(ctx, role + ":" + name);
        if(user.isAdmin)
            throw new Error("cant unblock admins")
        user.isBlocked = false;
        await putState(ctx, role + ":" + name, user);
        return JSON.stringify(user)
    }

    async unblockRole(ctx, role){
        await iMustBeAdmin(ctx);
        const blockedRoles = await getState(ctx, "blockedRoles");
        if( blockedRoles.includes(role))
            blockedRoles = blockedRoles.filter( ROLE => ROLE != role )
        await putState(ctx, "blockedRoles", blockedRoles);
        return JSON.stringify(blockedRoles)
    }

    async addProductCard(ctx, name, image, desc, availableRegions){
        iMustHaveThisRole(ctx, "producer");
        iMustBeNotBlocked(ctx);
        const id = ctx.stub.getTxID();
        const product = createProduct(name, image, desc, availableRegions, id)
        await putState(ctx, "product:" + id, product);
        return JSON.stringify(product)
    }

    // note: "availableDistributors" should be array with "role:login" elements !
    async acceptProduct(ctx, productId, name, image, desc, availableRegions, minVolume, maxVolume, availableDistributors){
        iMustHaveThisRole(ctx, "operator");
        iMustBeNotBlocked(ctx);
        const product = await getState(ctx, "product:" + productId);
        if(product.acceptedByOperator)
            throw new Error("already accepted by operator")
        product.name = name;
        product.image = image;
        product.desc = desc;
        product.availableRegions = availableRegions;
        product.minVolume = minVolume;
        product.maxVolume = maxVolume;
        product.availableDistributors = availableDistributors;
        product.acceptedByOperator = true;
        await putState(ctx, "product:" + productId, product);
        try{
            availableDistributors = JSON.parse(availableDistributors)
        }
        catch(e){}
        finally{
            if(Array.isArray(availableDistributors)){
                for(i = 0; i < availableDistributors.length; i++){
                    const user = await getState(ctx, availableDistributors[i]);
                    if( !user.productList.includes(productId) ) {
                        user.productList.push(productId)
                        await putState(ctx, availableDistributors[i], user)
                    }
                }
            } else {
                const user = await getState(ctx, availableDistributors);
                if( !user.productList.includes(productId) ){
                    user.productList.push(productId)
                    await putState(ctx, availableDistributors, user)
                }
            }
            return JSON.stringify(product)
        }
    }

    async addRequest(ctx, productName, volume, deliveryDate, technicalRequirements, deliveryRequirements, deliveryAddress, needPrepayment){
        iMustHaveThisRole(ctx, "client");
        iMustBeNotBlocked(ctx);
        const id = ctx.stub.getTxID();
        const request = createRequest(productName, volume, deliveryDate, technicalRequirements, deliveryRequirements, deliveryAddress, needPrepayment, getMyLogin(ctx), id)
        await putState(ctx, "request:" + id, request);
        return JSON.stringify(request)
    }

    async acceptRequestByDistributor(ctx, requestId, totalCost, actualDeliveryDate, actualDeliveryRequirements, actualNeedPayment){
        iMustHaveThisRole(ctx, "distributor");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(request.acceptedByDistributor) 
            throw new Error("already accepter by distributor")
        request.totalCost = totalCost;
        request.actualDeliveryDate = actualDeliveryDate;
        request.actualDeliveryRequirements = actualDeliveryRequirements;
        request.actualNeedPayment = actualNeedPayment;
        request.acceptedByDistributor = true;
        request.currentState = requestStates[1];
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async acceptRequestByClient(ctx, requestId){
        iMustHaveThisRole(ctx, "client");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if( !request.acceptedByDistributor )
            throw new Error("request must be accepted by producer")
        if(request.acceptedByClient)
            throw new Error("already accepted by client")
        if(request.acceptedByClient === false)
            throw new Error("already rejected by client")
        if(request.client != getMyLogin(ctx))
            throw new Error("you're not client that created request")
        request.acceptedByClient = true;
        request.currentState = request.needPrepayment ? requestStates[2] : requestStates[3];
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async payPrepayment(ctx, requestId){
        iMustHaveThisRole(ctx, "operator");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(requestStates.indexOf(request.currentState) !== 2)
            throw new Error("current state not 2, cant accept prepayment")
        request.currentState = requestStates[3];
        return JSON.stringify(request)
    }

    async rejectRequestByClient(ctx, requestId){
        iMustHaveThisRole(ctx, "client");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(request.acceptedByClient)
            throw new Error("already accepted by client")
        if(request.acceptedByClient === false)
            throw new Error("already rejected by client")
        if(request.client != getMyLogin(ctx))
            throw new Error("you're not client that created request")
        request.acceptedByClient = false;
        request.currentState = requestStates[6]
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async incrementRequestStage(ctx, requestId, date){
        iMustHaveThisRole(ctx, "producer");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(requestStates.indexOf(request.currentState) !== 3)
            throw new Error("current state not 3, cant progress request stages")
        if(!request.productionAt){
            request.productionAt = date;
        }
        else if(!request.productAtTheBorderAt){
            request.productAtTheBorderAt = date;
        }
        else if(!request.customsProcedureAt){
            request.customsProcedureAt = date;
        }
        else if(!request.deliveredToCustomerAt){
            request.deliveredToCustomerAt = date;
        }
        else if(!request.hangedToClientAt){
            request.hangedToClientAt = date;
            request.currentState = requestStates[4];
        }
        else{
            throw new Error("all stages already completed")
        }
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async acceptRequestByOperator(ctx, requestId){
        iMustHaveThisRole(ctx, "operator");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(requestStates.indexOf(request.currentState) !== 4)
            throw new Error("current state not 4, cant accept request")
        request.currentState = requestStates[5];
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async startReclamation(ctx, requestId, startDate){
        iMustHaveThisRole(ctx, "operator");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(requestStates.indexOf(request.currentState) !== 4)
            throw new Error("current state not 4, cant start reclamation work")
        request.reclamationStartdate = startDate;
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async endReclamation(ctx, requestId, endDate, comment){
        iMustHaveThisRole(ctx, "operator");
        iMustBeNotBlocked(ctx);
        const request = await getState(ctx, "request:" + requestId);
        if(requestStates.indexOf(request.currentState) !== 4)
            throw new Error("current state not 4, cant end reclamation work")
        if(!request.reclamationStartdate)
            throw new Error("reclamation work haven't started")
        request.reclamationEndDate = endDate;
        request.reclamationComment = comment;
        request.currentState = requestStates[5];
        await putState(ctx, "request:" + requestId, request);
        return JSON.stringify(request)
    }

    async getMe(ctx){
        const user = await getState(ctx, getMyLogin(ctx));
        user.isBlocked = await amIBlocked(ctx);
        return JSON.stringify(user);
    }
    
}

module.exports.contracts = [ProductContract];

