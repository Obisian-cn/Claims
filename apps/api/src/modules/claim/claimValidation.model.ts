import { DataTypes, Model } from 'sequelize';
import { sequelize } from '../../config/database';
import { Claim } from './claim.model';
import { User } from '../user/user.model';

export class ClaimValidation extends Model {
  declare public id: number;
  declare public claimId: string;
  declare public supportingDocs: boolean;
  declare public policyCoverage: boolean;
  declare public compliance: boolean;
  declare public validatedBy: number;
}

ClaimValidation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    claimId: {
      type: DataTypes.STRING,
      allowNull: false,
      references: {
        model: Claim,
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    supportingDocs: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    policyCoverage: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    compliance: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    validatedBy: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
  },
  {
    sequelize,
    modelName: 'ClaimValidation',
  }
);

Claim.hasOne(ClaimValidation, { as: 'validation', foreignKey: 'claimId' });
ClaimValidation.belongsTo(Claim, { foreignKey: 'claimId' });
User.hasMany(ClaimValidation, { foreignKey: 'validatedBy' });
ClaimValidation.belongsTo(User, { as: 'validator', foreignKey: 'validatedBy' });
