import { Request, Response, NextFunction } from "express";

export const catchAsync =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (fn: (req: Request<any>, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
