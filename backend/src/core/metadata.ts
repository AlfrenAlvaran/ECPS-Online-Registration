import type { Request, Response } from "express";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Constructor<T = any> = new (...args: any[]) => T;
export type HttpMethod = "get" | "post" | "put" | "patch" | "delete";
export type ParamType = "body" | "param" | "query" | "req" | "res" | "user";

export interface RouteDef {
  method: HttpMethod;
  path: string;
  handler: string | symbol;
}

export interface ParamDef {
  index: number;
  type: ParamType;
  key?: string | undefined;
  dto?: Constructor | undefined;
}

export interface ModuleOptions {
  imports?: Constructor[];
  controllers?: Constructor[];
  providers?: Constructor[];
}

export interface CanActivate {
  canActivate(req: Request, res: Response): boolean | Promise<boolean>;
}

export const controllerPrefixes = new Map<Constructor, string>();
export const routes = new Map<Constructor, RouteDef[]>();
export const routeParams = new Map<Constructor, Map<string | symbol, ParamDef[]>>();
export const injections = new Map<Constructor, Map<number, Constructor>>();
export const moduleMeta = new Map<Constructor, ModuleOptions>();
export const classGuards = new Map<Constructor, Constructor[]>();
export const methodGuards = new Map<Constructor, Map<string | symbol, Constructor[]>>();
export const httpCodes = new Map<Constructor, Map<string | symbol, number>>();