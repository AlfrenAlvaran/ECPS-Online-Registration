import {
  classGuards,
  controllerPrefixes,
  httpCodes,
  injections,
  methodGuards,
  moduleMeta,
  routeParams,
  routes,
  type CanActivate,
  type Constructor,
  type HttpMethod,
  type ModuleOptions,
  type ParamDef,
  type ParamType,
} from "@/core/metadata.js";

// ---- Class decorators ----
export function Module(options: ModuleOptions): ClassDecorator {
  return (target) => {
    moduleMeta.set(target as unknown as Constructor, options);
  };
}

export function Controller(prefix = ""): ClassDecorator {
  return (target) => {
    controllerPrefixes.set(target as unknown as Constructor, prefix);
  };
}

export function Injectable(): ClassDecorator {
  return () => {}; // marker only
}

// ---- Constructor injection ----
export function Inject(token: Constructor): ParameterDecorator {
  return (target, _key, index) => {
    const ctor = target as unknown as Constructor;
    const map = injections.get(ctor) ?? new Map<number, Constructor>();
    map.set(index, token);
    injections.set(ctor, map);
  };
}

// ---- Route decorators ----
function createRoute(method: HttpMethod) {
  return (path = ""): MethodDecorator =>
    (target, key) => {
      const ctor = target.constructor as Constructor;
      const list = routes.get(ctor) ?? [];
      list.push({ method, path, handler: key });
      routes.set(ctor, list);
    };
}

export const Get = createRoute("get");
export const Post = createRoute("post");
export const Put = createRoute("put");
export const Patch = createRoute("patch");
export const Delete = createRoute("delete");

// ---- Parameter decorators ----
function addParam(target: object, handler: string | symbol | undefined, def: ParamDef) {
  if (handler === undefined) return;
  const ctor = target.constructor as Constructor;
  const byHandler = routeParams.get(ctor) ?? new Map<string | symbol, ParamDef[]>();
  const list = byHandler.get(handler) ?? [];
  list.push(def);
  byHandler.set(handler, list);
  routeParams.set(ctor, byHandler);
}

function createParam(type: ParamType) {
  return (key?: string): ParameterDecorator =>
    (target, handler, index) => addParam(target, handler, { index, type, key });
}

// @Body() whole body | @Body("email") one field | @Body(RegisterDto) validated DTO
export function Body(arg?: Constructor | string): ParameterDecorator {
  return (target, handler, index) =>
    addParam(
      target,
      handler,
      typeof arg === "function"
        ? { index, type: "body", dto: arg }
        : { index, type: "body", key: arg },
    );
}

export const Param = createParam("param");
export const Query = createParam("query");
export const Req = createParam("req");
export const Res = createParam("res");
export const CurrentUser = createParam("user");

// ---- Guards and status codes ----
export function UseGuards(...guards: Constructor<CanActivate>[]) {
  return (target: object, key?: string | symbol): void => {
    if (key === undefined) {
      const ctor = target as Constructor;
      classGuards.set(ctor, [...(classGuards.get(ctor) ?? []), ...guards]);
      return;
    }
    const ctor = target.constructor as Constructor;
    const byHandler = methodGuards.get(ctor) ?? new Map<string | symbol, Constructor[]>();
    byHandler.set(key, [...(byHandler.get(key) ?? []), ...guards]);
    methodGuards.set(ctor, byHandler);
  };
}

export function HttpCode(status: number): MethodDecorator {
  return (target, key) => {
    const ctor = target.constructor as Constructor;
    const byHandler = httpCodes.get(ctor) ?? new Map<string | symbol, number>();
    byHandler.set(key, status);
    httpCodes.set(ctor, byHandler);
  };
}