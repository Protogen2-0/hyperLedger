gospodin atlant:
Ошибка в контракте найдена; сейчас смотрю API, фронтенд и contract2.js, чтобы понять, какой файл деплоится и что передаётся в addUser. · summary

  Ran 1 shell command

Ошибку вызывает строка в addUser в контракте ученика, а не фронт или API:

return await put(ctx, "user", { login, role: getMyRole(ctx), orgName, desc, regions, contacts });

Функция put(ctx, key1, key2, data) ожидает в третьем аргументе логин, а сюда передан сам объект пользователя. Из него собирается составной ключ через ctx.stub.createCompositeKey("user", [объект]), а Fabric принимает в ключе только непустые строки. Отсюда и сообщение object type or attribute not a non-zero length string.

В этом же addUser есть ещё три ошибки — они проявятся сразу после первой

1. Роль берётся не та. role: getMyRole(ctx) — это роль того, кто вызывает функцию, то есть администратора. Так каждый новый пользователь записался бы с ролью admin. Роль нужно передавать параметром. Сейчас API отправляет роль только в Fabric CA, а в addUser — нет.
2. Новая организация затрётся значением null. Если организации ещё нет, вызывается this.addOrg(...), а сразу за ним get(ctx, "org", orgName). Fabric не видит в транзакции её же записи, поэтому get вернёт null, и следующий put запишет null вместо организации. Объект организации нужно собирать в памяти.
3. У нового пользователя нет полей blocked и products. Тогда acceptProduct упадёт на user.products.push(id), когда новый дистрибутор попадёт в список распространителей.

Исправленный вариант:

async addUser(ctx, login, role, orgName, type, desc, regions, contacts){
    iMustHaveThisRole(ctx, "admin");
    mustBeTrue( (await get(ctx, "user", login)) === null, user ${login} already exists );
    // организацию собираем в памяти: Fabric не видит в транзакции её же записи
    const org = (await get(ctx, "org", orgName)) || { orgName, type, users: [], blocked: false };
    org.users.push(login);
    await put(ctx, "org", orgName, org);
    return await put(ctx, "user", login, { login, role, orgName, desc, regions, contacts, blocked: false, products: [] });
}

В api.js в вызов addUser нужно добавить роль: [req.body.login, req.body.role, req.body.orgName, ...]. А функцию addOrg лучше убрать. Сейчас это открытая функция контракта без проверки роли, и создать организацию через неё может кто угодно.

Что ещё сломается дальше (я прочитал код, но не запускал)

- Общие списки products и requests не обновляются. products.indexOf(product) и getRequestIndex всегда возвращают -1: объекты после JSON.parse никогда не равны друг другу. Поэтому getProducts и getRequests будут показывать старые данные. Проще убрать ключи-списки и читать всё через ctx.stub.getStateByPartialCompositeKey("product", []), как в нашей версии в getAll.
- incrementStage застрянет на таможне. В switch нет case stages.customsProcedure, и после этапа «прохождение таможенной процедуры» стадия больше не меняется.
- Хэш в addRequest и upgradeRequest считается от пустых значений. Внутри функций контракта this — это сам контракт, поэтому this.client, this.name и остальные равны undefined. Нужно брать поля из request.
- Разблокировать никого не получится. blockUser и blockOrg записывают isBlocked строкой, а строка "false" в JS считается истиной. Нужно isBlocked === "true". Кроме того, ни одна функция не проверяет блокировку, так что и заблокированный пользователь пока может делать всё.

И важное по смыслу: этот контракт реализует логику финала 2026 — подтверждение заявки клиентом, предоплату, этапы с границей и таможней. Под региональную версию из нашего задания он не подходит: там нет заявки дистрибутора поставщику, внесения хэша дистрибутором и рекламации через Оператора.

Если нужно, внесу эти исправления в его код — в копию, репозиторий ученика трогать не буду.

Sautéed for 1m 7s · done 12:55 PM

recap: Мы готовим модуль Б для регионального этапа; сейчас разбираем ошибку в контракте ученика: в addUser функция put получает объект пользователя вместо логина. Следующий шаг: по вашему слову внесу исправления в копию его кода. (turn off recaps in /config)

gospodin atlant:
❯ смотри актуальная версия это просто contract.js

  Ran 1 shell command

Да, я разбирал именно contract.js. Это последний коммит «walking in circles», новых изменений в репозитории нет. В contract2.js я заглянул только чтобы понять, какой файл разворачивается: в package.json указан "main": "contract.js", так что работает он. Всё, что я написал выше, относится к contract.js.

Причина ошибки — последняя строка addUser:

return await put(ctx, "user", { login, role: getMyRole(ctx), orgName, desc, regions, contacts });

Здесь пропущен логин. Объект пользователя попадает на место ключа, и createCompositeKey падает с ошибкой object type or attribute not a non-zero length string. Должно быть так:

return await put(ctx, "user", login, { login, role, orgName, desc, regions, contacts, blocked: false, products: [] });

После этой правки сразу вылезут ещё две ошибки в той же функции:
- Роль. getMyRole(ctx) возвращает роль администратора, который вызывает функцию, а не нового пользователя. Роль нужно передавать параметром addUser и добавить её в вызов в api.js.
- Новая организация. addOrg и сразу за ним get в одной транзакции дают null: Fabric не видит в транзакции её же записи. В итоге в реестр запишется null вместо организации. Объект организации нужно собирать в памяти: (await get(...)) || {orgName, type, users: [], blocked: false}.

Остальные проблемы из прошлого сообщения тоже в contract.js и всплывут на следующих шагах: indexOf всегда возвращает -1 для списков, в incrementStage нет этапа таможни, хэш считается от this.*, а флаг блокировки сохраняется строкой.