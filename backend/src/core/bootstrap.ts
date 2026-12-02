import { Router, type Express, type Request, type Response } from "express";
import { resolve } from "./container.js";
import {
  controllerPrefixes,
  moduleMeta,
  routeParams,
  routes,
  type Constructor,
  type ParamDef,
} from "./metadata.js";

const registered = new Set<Constructor>();

const normalize = (p: string) => (p.startsWith("/") ? p : `/${p}`);

function extract(p: ParamDef, req: Request, res: Response): unknown {
  switch (p.type) {
    case "body":
      return p.key ? req.body?.[p.key] : req.body;
    case "param":
      return p.key ? req.params[p.key] : req.params;
    case "query":
      return p.key ? req.query[p.key] : req.query;
    case "req":
      return req;
    case "res":
      return res;
  }
}

function registerController(app: Express, ctor: Constructor): void {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const instance = resolve(ctor) as any;
  const prefix = normalize(controllerPrefixes.get(ctor) ?? "");
  const router = Router();

  for (const route of routes.get(ctor) ?? []) {
    const paramDefs = routeParams.get(ctor)?.get(route.handler) ?? [];

    router[route.method](normalize(route.path), async (req, res, next) => {
      try {
        const args: unknown[] = [];
        for (const p of paramDefs) args[p.index] = extract(p, req, res);

        const result = await instance[route.handler](...args);

        if (!res.headersSent) {
          res.status(route.method === "post" ? 201 : 200);
          if (result === undefined) res.end();
          else res.json(result);
        }
      } catch (err) {
        next(err);
      }
    });
  }

  app.use(prefix, router);
}

export function registerModule(app: Express, mod: Constructor): void {
  if (registered.has(mod)) return;
  registered.add(mod);

  const meta = moduleMeta.get(mod);
  if (!meta) throw new Error(`${mod.name} is missing @Module()`);

  meta.imports?.forEach((m) => registerModule(app, m));
  meta.providers?.forEach((p) => resolve(p));
  meta.controllers?.forEach((c) => registerController(app, c));
}
