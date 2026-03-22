import { Request, Response, NextFunction } from 'express';
export interface AuthRequest extends Request {
    specialistId?: string;
}
export declare function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<Response<any, Record<string, any>> | undefined>;
