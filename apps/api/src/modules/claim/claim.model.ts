import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database';
import { ClaimStatus } from 'types';
import { User } from '../user/user.model';

export class Claim extends Model {
  declare public id: string;
  declare public vendorId: number;
  declare public claimantName: string;
  declare public claimType: string;
  declare public claimReason: string;
  declare public amount: number;
  declare public currency: string;
  declare public status: ClaimStatus;
  declare public approvedAmount: number | null;
}

Claim.init(
  {
    id: {
      type: DataTypes.STRING,
      primaryKey: true,
    },
    vendorId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    claimantName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    claimType: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    claimReason: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    currency: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'ZAR',
    },
    status: {
      type: DataTypes.ENUM(...Object.values(ClaimStatus)),
      defaultValue: ClaimStatus.REGISTERED,
      allowNull: false,
    },
    approvedAmount: {
      type: DataTypes.FLOAT,
      allowNull: true,
    },
  },
  {
    sequelize,
    modelName: 'Claim',
  }
);

User.hasMany(Claim, { foreignKey: 'vendorId' });
Claim.belongsTo(User, { as: 'vendor', foreignKey: 'vendorId' });
