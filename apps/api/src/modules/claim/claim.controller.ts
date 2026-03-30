import { Request, Response } from 'express';
import { AuthRequest } from '../../middlewares/auth';
import * as claimService from './claim.service';

export const createClaim = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id!;
    const filesRaw = req.files as { [fieldname: string]: Express.Multer.File[] };
    const filesToUpload = [
      filesRaw?.['supportingDocs']?.[0] && { category: 'Supporting Docs', file: filesRaw['supportingDocs'][0] },
      filesRaw?.['policyCoverage']?.[0] && { category: 'Policy Coverage', file: filesRaw['policyCoverage'][0] },
      filesRaw?.['compliance']?.[0] && { category: 'Compliance', file: filesRaw['compliance'][0] }
    ].filter(Boolean) as { category: string; file: Express.Multer.File }[];
    
    const claim = await claimService.createClaim(userId, req.body, filesToUpload);
    res.status(201).json(claim);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getClaims = async (req: AuthRequest, res: Response) => {
  try {
    const claims = await claimService.getClaims(req.user);
    res.json(claims);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const getClaimById = async (req: AuthRequest, res: Response) => {
  try {
    const claim = await claimService.getClaimById(req.params.id, req.user);
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    res.json(claim);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
};

export const validateClaim = async (req: AuthRequest, res: Response) => {
  try {
    const claim = await claimService.validateClaim(req.params.id, req.user?.id!, req.body);
    res.json(claim);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const approveClaim = async (req: AuthRequest, res: Response) => {
  try {
    const claim = await claimService.approveClaim(req.params.id, req.user?.id!, req.body.approvedAmount);
    res.json(claim);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const sendToFinance = async (req: AuthRequest, res: Response) => {
  try {
    const claim = await claimService.sendToFinance(req.params.id, req.user?.id!);
    res.json(claim);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const handleSettlementWebhook = async (req: Request, res: Response) => {
  try {
    const claim = await claimService.markAsSettled(req.params.id);
    res.json(claim);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};

export const closeClaim = async (req: AuthRequest, res: Response) => {
  try {
    const claim = await claimService.closeClaim(req.params.id, req.user?.id!);
    res.json(claim);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
};
