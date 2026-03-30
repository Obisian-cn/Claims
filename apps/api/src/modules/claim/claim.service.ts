import { Claim } from './claim.model';
import { ClaimDocument } from './claimDocument.model';
import { ClaimValidation } from './claimValidation.model';
import { ClaimTimeline } from './claimTimeline.model';
import { User } from '../user/user.model';
import { ClaimStatus, Role } from 'types';
import { generateClaimId } from 'utils';

export const createClaim = async (
  vendorId: number,
  data: Partial<Claim>,
  files?: { category: string; file: Express.Multer.File }[]
) => {
  const claimId = generateClaimId();
  const claim = await Claim.create({
    ...data,
    id: claimId,
    vendorId,
    status: ClaimStatus.REGISTERED,
  });

  if (files && files.length > 0) {
    for (const item of files) {
      await ClaimDocument.create({
        claimId,
        fileUrl: item.file.path,
        fileType: item.file.mimetype,
        documentCategory: item.category,
      });
    }
  }

  await ClaimTimeline.create({
    claimId,
    action: 'Claim Registered',
    performedBy: vendorId,
  });

  return claim;
};

export const getClaims = async (user?: { id: number; role: Role }) => {
  const whereClause = user?.role === Role.VENDOR ? { vendorId: user.id } : {};
  return Claim.findAll({
    where: whereClause,
    include: [
      { model: User, as: 'vendor', attributes: ['id', 'name', 'email'] },
    ],
    order: [['createdAt', 'DESC']],
  });
};

export const getClaimById = async (id: string, user?: { id: number; role: Role }) => {
  const claim = await Claim.findByPk(id, {
    include: [
      { model: User, as: 'vendor', attributes: ['id', 'name', 'email'] },
      { model: ClaimDocument, as: 'documents' },
      { model: ClaimValidation, as: 'validation' },
      { model: ClaimTimeline, as: 'timeline', include: [{ model: User, as: 'performer', attributes: ['name', 'role'] }] },
    ],
  });

  if (claim && user?.role === Role.VENDOR && claim.vendorId !== user.id) {
    throw new Error('Forbidden');
  }

  return claim;
};

export const validateClaim = async (
  id: string,
  validatorId: number,
  validationData: { supportingDocs: boolean; policyCoverage: boolean; compliance: boolean }
) => {
  const claim = await Claim.findByPk(id);
  if (!claim) throw new Error('Claim not found');
  if (claim.status !== ClaimStatus.REGISTERED) throw new Error('Claim must be in REGISTERED state to validate');

  await ClaimValidation.create({
    claimId: id,
    validatedBy: validatorId,
    ...validationData,
  });

  claim.status = ClaimStatus.VALIDATED;
  await claim.save();

  await ClaimTimeline.create({
    claimId: id,
    action: 'Claim Validated',
    performedBy: validatorId,
  });

  return claim;
};

export const approveClaim = async (id: string, managerId: number, approvedAmount?: number) => {
  const claim = await Claim.findByPk(id);
  if (!claim) throw new Error('Claim not found');
  if (claim.status !== ClaimStatus.VALIDATED) throw new Error('Claim must be in VALIDATED state to approve');

  claim.status = ClaimStatus.APPROVED;
  if (approvedAmount) {
    claim.approvedAmount = approvedAmount;
  }
  await claim.save();

  await ClaimTimeline.create({
    claimId: id,
    action: 'Claim Approved',
    performedBy: managerId,
  });

  return claim;
};

export const sendToFinance = async (id: string, managerId: number) => {
  const claim = await Claim.findByPk(id);
  if (!claim) throw new Error('Claim not found');
  if (claim.status !== ClaimStatus.APPROVED) throw new Error('Claim must be in APPROVED state to send to finance');

  // simulate external API call
  claim.status = ClaimStatus.PROCESSING;
  await claim.save();

  await ClaimTimeline.create({
    claimId: id,
    action: 'Sent to Finance',
    performedBy: managerId,
  });

  return claim;
};

export const markAsSettled = async (id: string) => {
  const claim = await Claim.findByPk(id);
  if (!claim) throw new Error('Claim not found');
  
  claim.status = ClaimStatus.SETTLED;
  await claim.save();

  // Webhook action usually automated, using vendorId or system user as performer? 
  // Let's use vendorId just for the log or dummy system
  await ClaimTimeline.create({
    claimId: id,
    action: 'Claim Settled (Webhook)',
    performedBy: claim.vendorId, // dummy
  });

  return claim;
};

export const closeClaim = async (id: string, managerId: number) => {
  const claim = await Claim.findByPk(id);
  if (!claim) throw new Error('Claim not found');
  if (claim.status !== ClaimStatus.SETTLED) throw new Error('Claim must be in SETTLED state to close');

  claim.status = ClaimStatus.CLOSED;
  await claim.save();

  await ClaimTimeline.create({
    claimId: id,
    action: 'Claim Closed',
    performedBy: managerId,
  });

  return claim;
};
